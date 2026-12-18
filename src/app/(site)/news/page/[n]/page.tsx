import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { Suspense } from "react";
import { PageHero } from "@/components/site/page-parts";
import { PostList, PostPager } from "@/components/site/post-list";
import { getPostSitemapEntries, getPostsPage, POSTS_PER_PAGE } from "@/lib/posts";

/** Pages 2 and up. Page 1 is /news. The build needs at least one sample, so "2" is always listed. */
export async function generateStaticParams() {
  const total = (await getPostSitemapEntries()).length;
  const pages = Math.max(2, Math.ceil(total / POSTS_PER_PAGE));
  return Array.from({ length: pages - 1 }, (_, i) => ({ n: String(i + 2) }));
}

export async function generateMetadata({ params }: PageProps<"/news/page/[n]">): Promise<Metadata> {
  const { n } = await params;
  return { title: `Mountain news, page ${n}`, alternates: { canonical: `/news/page/${n}` } };
}

export default function NewsPageN({ params }: PageProps<"/news/page/[n]">) {
  return (
    <Suspense fallback={<PageHero path="/news" title="Mountain news" />}>
      <Listing params={params} />
    </Suspense>
  );
}

async function Listing({ params }: { params: PageProps<"/news/page/[n]">["params"] }) {
  const { n } = await params;
  if (!/^[2-9]$|^[1-9]\d{1,2}$/.test(n)) notFound();
  const page = Number(n);
  const { posts, hasMore } = await getPostsPage(page);
  if (!posts.length) notFound();
  return (
    <>
      <PageHero path="/news" title="Mountain news" intro={<p>Page {page}</p>} />
      <div className="mx-auto max-w-7xl px-4 py-14 sm:px-6 lg:py-20">
        <PostList posts={posts} />
        <PostPager page={page} hasMore={hasMore} />
      </div>
    </>
  );
}
