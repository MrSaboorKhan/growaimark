import Link from "next/link";
import { formatDate, type PostCardData } from "../../lib/blog";

export function CoverImage({ post, priority = false }: { post: Pick<PostCardData, "coverUrl" | "coverAlt" | "categoryName">; priority?: boolean }) {
  if (post.coverUrl) {
    return (
      <img
        src={post.coverUrl}
        alt={post.coverAlt ?? ""}
        width={1200}
        height={675}
        loading={priority ? "eager" : "lazy"}
        decoding="async"
        className="aspect-video w-full rounded-2xl bg-slate-100 object-cover"
      />
    );
  }
  // No image yet: a plain branded panel instead of an unrelated stock photo.
  return (
    <div aria-hidden="true" className="grid aspect-video w-full place-items-center rounded-2xl bg-navy-900 text-lg font-extrabold text-white/80">
      {post.categoryName ?? "GrowAiMark"}
    </div>
  );
}

export function PostMeta({ post }: { post: Pick<PostCardData, "publishedAt" | "readingMinutes"> }) {
  return (
    <p className="text-sm text-muted">
      <time dateTime={post.publishedAt ? new Date(post.publishedAt * 1000).toISOString() : undefined}>{formatDate(post.publishedAt)}</time>
      {" · "}
      {post.readingMinutes} min read
    </p>
  );
}

export function PostCard({ post }: { post: PostCardData }) {
  return (
    <article className="group flex flex-col">
      <Link href={`/blog/${post.slug}`} className="block" tabIndex={-1} aria-hidden="true">
        <CoverImage post={post} />
      </Link>
      <div className="mt-4 flex flex-1 flex-col">
        {post.categoryName && (
          <Link href={`/blog?category=${post.categorySlug}`} className="text-sm font-bold text-electric hover:underline">
            {post.categoryName}
          </Link>
        )}
        <h3 className="mt-1.5 text-xl font-extrabold leading-snug tracking-tight">
          <Link href={`/blog/${post.slug}`} className="hover:text-electric">{post.title}</Link>
        </h3>
        <p className="mt-2 line-clamp-3 text-[15px] leading-relaxed text-muted">{post.excerpt}</p>
        <div className="mt-3"><PostMeta post={post} /></div>
        <Link href={`/blog/${post.slug}`} className="mt-3 text-sm font-bold text-electric hover:underline">
          Read More <span className="sr-only">about {post.title}</span>
        </Link>
      </div>
    </article>
  );
}
