import "server-only";
import { randomUUID } from "node:crypto";
import { mkdir, writeFile } from "node:fs/promises";
import path from "node:path";
import { put } from "@vercel/blob";
import sharp from "sharp";
import { logActivity } from "./activity";
import { requirePermission } from "./session";

export const MAX_UPLOAD_BYTES = 10 * 1024 * 1024;
const MAX_EDGE = 2400;

export type UploadResult =
  | { ok: true; url: string; width: number; height: number }
  | { ok: false; message: string };

/** Checks the file's first bytes, not its name or the type the browser claims. */
function sniff(bytes: Uint8Array): "jpeg" | "png" | "webp" | null {
  if (bytes[0] === 0xff && bytes[1] === 0xd8 && bytes[2] === 0xff) return "jpeg";
  if (bytes[0] === 0x89 && bytes[1] === 0x50 && bytes[2] === 0x4e && bytes[3] === 0x47) return "png";
  if (String.fromCharCode(...bytes.slice(0, 4)) === "RIFF" && String.fromCharCode(...bytes.slice(8, 12)) === "WEBP") return "webp";
  return null;
}

/**
 * Photo upload for events and news. Re-encodes every image, which strips
 * location data and other metadata from phone photos and caps the size.
 * Stored in Vercel Blob when BLOB_READ_WRITE_TOKEN is set; otherwise (local
 * development only) in public/uploads.
 */
export async function uploadImage(file: File): Promise<UploadResult> {
  const staff = await requirePermission("uploads:create");
  if (!(file instanceof File) || file.size === 0) return { ok: false, message: "Choose a photo to upload." };
  if (file.size > MAX_UPLOAD_BYTES) return { ok: false, message: "That photo is over 10 MB. Export a smaller copy and try again." };

  const input = new Uint8Array(await file.arrayBuffer());
  if (!sniff(input)) return { ok: false, message: "That file isn't a JPEG, PNG, or WebP photo." };

  let output: Buffer;
  let info: { width: number; height: number };
  try {
    ({ data: output, info } = await sharp(input, { limitInputPixels: 60_000_000 })
      .rotate() // apply the phone's orientation before the metadata is dropped
      .resize({ width: MAX_EDGE, height: MAX_EDGE, fit: "inside", withoutEnlargement: true })
      .webp({ quality: 82 })
      .toBuffer({ resolveWithObject: true }));
  } catch {
    return { ok: false, message: "That photo couldn't be read. It may be damaged; try exporting it again." };
  }

  const name = `${new Date().toISOString().slice(0, 7)}/${randomUUID()}.webp`;
  let url: string;
  if (process.env.BLOB_READ_WRITE_TOKEN) {
    const blob = await put(`uploads/${name}`, output, { access: "public", contentType: "image/webp", addRandomSuffix: false });
    url = blob.url;
  } else {
    if (process.env.VERCEL) return { ok: false, message: "Photo storage isn't set up yet (BLOB_READ_WRITE_TOKEN is missing)." };
    const dest = path.join(process.cwd(), "public", "uploads", name);
    await mkdir(path.dirname(dest), { recursive: true });
    await writeFile(dest, output);
    url = `/uploads/${name}`;
  }
  await logActivity(staff, "upload.create", `Uploaded a photo (${info.width}×${info.height})`);
  return { ok: true, url, width: info.width, height: info.height };
}
