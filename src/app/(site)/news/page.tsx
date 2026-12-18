import type { Metadata } from "next";
import Link from "next/link";
import { PageHero } from "@/components/site/page-parts";
import { PostList, PostPager } from "@/components/site/post-list";
import { photos } from "@/content/photos";
import { getPostsPage } from "@/lib/posts";

export const metadata: Metadata = {
  title: "Mountain news",
  description: "Sales, events, and season updates from Pomerelle Mountain Resort.",
  alternates: { canonical: "/news" },
};

export default async function NewsPage() {
  const { posts, hasMore } = await getPostsPage(1);
  return (
    <>
      <PageHero path="/news" title="Mountain news" photo={photos.snowGhosts} intro={<p>Sales, events, and season updates from the mountain.</p>} />
      <div className="mx-auto max-w-7xl px-4 py-14 sm:px-6 lg:py-20">
        {posts.length ? (
          <>
            <PostList posts={posts} />
            <PostPager page={1} hasMore={hasMore} />
          </>
        ) : (
          <p className="measure text-lg text-slate">
            News is posted here through the season. For what&apos;s happening soon, see{" "}
            <Link href="/events" className="font-semibold text-night underline">
              events
            </Link>
            .
          </p>
        )}
      </div>
    </>
  );
}
