import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { notFound } from "next/navigation";
import { Suspense } from "react";
import { JsonLd } from "@/components/site/page-parts";
import { getLatestPosts, getPostBySlug, getPostSitemapEntries } from "@/lib/posts";
import { getBusiness } from "@/lib/settings";
import { formatDateWithYear } from "@/lib/time";

/** A slug that never exists, so the build has a sample even before any post is published. */
const NO_POSTS = "no-posts-yet";

export async function generateStaticParams() {
  const entries = await getPostSitemapEntries();
  return entries.length ? entries.map((e) => ({ slug: e.slug })) : [{ slug: NO_POSTS }];
}

export async function generateMetadata({ params }: PageProps<"/news/[slug]">): Promise<Metadata> {
  const { slug } = await params;
  const post = await getPostBySlug(slug);
  if (!post) return {};
  const description = post.seoDescription ?? post.excerpt;
  return {
    title: post.seoTitle ?? post.title,
    description,
    alternates: { canonical: `/news/${post.slug}` },
    openGraph: {
      title: post.title,
      description,
      type: "article",
      publishedTime: post.publishAt.toISOString(),
      modifiedTime: post.updatedAt.toISOString(),
      ...(post.imageUrl ? { images: [{ url: post.imageUrl, alt: post.imageAlt ?? "" }] } : {}),
    },
  };
}

export default function PostPage({ params }: PageProps<"/news/[slug]">) {
  return (
    <Suspense fallback={<PostFallback />}>
      <PostContent params={params} />
    </Suspense>
  );
}

/** Shown only while a page for a newly published post is generated. */
function PostFallback() {
  return (
    <div className="bg-night text-white">
      <div className="mx-auto max-w-4xl px-4 pt-14 pb-16 sm:px-6 lg:pt-20">
        <p className="type-label text-white/80">Loading post…</p>
        <div aria-hidden="true" className="mt-4 h-16 animate-pulse rounded-sign bg-white/10 motion-reduce:animate-none" />
      </div>
    </div>
  );
}

async function PostContent({ params }: { params: PageProps<"/news/[slug]">["params"] }) {
  const { slug } = await params;
  const [post, business, latest] = await Promise.all([getPostBySlug(slug), getBusiness(), getLatestPosts(4)]);
  if (!post) notFound();
  const more = latest.filter((p) => p.id !== post.id).slice(0, 3);

  return (
    <article>
      <JsonLd
        data={{
          "@context": "https://schema.org",
          "@type": "NewsArticle",
          headline: post.title,
          description: post.excerpt,
          datePublished: post.publishAt.toISOString(),
          dateModified: post.updatedAt.toISOString(),
          author: { "@type": "Organization", name: post.author ?? business.name },
          publisher: { "@type": "Organization", name: business.name },
          ...(post.imageUrl ? { image: [post.imageUrl] } : {}),
        }}
      />
      <header className="bg-night text-white">
        <div className="mx-auto max-w-4xl px-4 pt-10 pb-12 sm:px-6 sm:pt-14 lg:pt-20 lg:pb-16">
          <p>
            <Link href="/news" className="type-label text-white/85 underline">
              Mountain news
            </Link>
          </p>
          <h1 className="type-display mt-4 text-[clamp(2.5rem,7vw,4.75rem)] hyphens-auto wrap-anywhere">{post.title}</h1>
          <p className="mt-5 text-lg text-white/90 sm:text-xl">{post.excerpt}</p>
          <p className="mt-6 text-white/75">
            <time dateTime={post.publishAt.toISOString()}>{formatDateWithYear(post.publishAt)}</time>
            {post.author ? <>, by {post.author}</> : null}
          </p>
        </div>
      </header>
      <div className="mx-auto max-w-4xl px-4 py-12 sm:px-6 lg:py-16">
        {post.imageUrl ? (
          <div className="relative mb-10 aspect-[16/9] overflow-hidden rounded-[1.25rem] bg-frost">
            <Image src={post.imageUrl} alt={post.imageAlt ?? ""} fill sizes="(min-width: 896px) 56rem, 100vw" className="object-cover" />
          </div>
        ) : null}
        <div className="prose-pom" dangerouslySetInnerHTML={{ __html: post.body }} />
      </div>
      {more.length ? (
        <aside aria-labelledby="more-news" className="bg-frost">
          <div className="mx-auto max-w-7xl px-4 py-14 sm:px-6">
            <h2 id="more-news" className="type-display text-[clamp(2rem,4.5vw,3rem)] text-night">
              More from the mountain
            </h2>
            <ul className="mt-6 grid gap-x-10 gap-y-8 md:grid-cols-3">
              {more.map((p) => (
                <li key={p.id} className="group relative border-t-4 border-night pt-4">
                  <p className="type-label text-slate">
                    <time dateTime={p.publishAt.toISOString()}>{formatDateWithYear(p.publishAt)}</time>
                  </p>
                  <h3 className="type-headline mt-2 text-xl text-night">
                    <Link href={`/news/${p.slug}`} className="no-underline after:absolute after:inset-0 group-hover:underline">
                      {p.title}
                    </Link>
                  </h3>
                  <p className="mt-2">{p.excerpt}</p>
                </li>
              ))}
            </ul>
          </div>
        </aside>
      ) : null}
    </article>
  );
}
