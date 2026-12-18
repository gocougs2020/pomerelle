import Image from "next/image";
import Link from "next/link";
import type { PostSummary } from "@/lib/posts";
import { formatDateWithYear } from "@/lib/time";

/** News posts as a readable list: date, headline, and the opening line. */
export function PostList({ posts }: { posts: PostSummary[] }) {
  return (
    <ul className="divide-y divide-line border-y border-line">
      {posts.map((p) => (
        <li key={p.id} className="group relative grid gap-4 py-7 sm:grid-cols-[9rem_minmax(0,1fr)] sm:gap-8 lg:grid-cols-[9rem_minmax(0,1fr)_14rem]">
          <p className="type-label pt-1 text-slate">
            <time dateTime={p.publishAt.toISOString()}>{formatDateWithYear(p.publishAt)}</time>
          </p>
          <div>
            <h2 className="type-headline text-2xl text-night sm:text-3xl">
              <Link href={`/news/${p.slug}`} className="no-underline after:absolute after:inset-0 group-hover:underline">
                {p.title}
              </Link>
            </h2>
            <p className="measure mt-2 text-lg text-ink">{p.excerpt}</p>
          </div>
          {p.imageUrl ? (
            <div className="relative hidden aspect-[4/3] overflow-hidden rounded-sign bg-frost lg:block">
              <Image src={p.imageUrl} alt={p.imageAlt ?? ""} fill sizes="14rem" className="object-cover" />
            </div>
          ) : null}
        </li>
      ))}
    </ul>
  );
}

/** Older and newer pages of the news list. */
export function PostPager({ page, hasMore }: { page: number; hasMore: boolean }) {
  if (page === 1 && !hasMore) return null;
  const href = (n: number) => (n === 1 ? "/news" : `/news/page/${n}`);
  return (
    <nav aria-label="News pages" className="mt-10 flex flex-wrap items-center justify-between gap-4">
      {page > 1 ? (
        <Link href={href(page - 1)} rel="prev" className="btn btn-ghost">
          Newer posts
        </Link>
      ) : (
        <span />
      )}
      <p className="text-slate">Page {page}</p>
      {hasMore ? (
        <Link href={href(page + 1)} rel="next" className="btn btn-night">
          Older posts
        </Link>
      ) : (
        <span />
      )}
    </nav>
  );
}
