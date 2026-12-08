import { Metadata } from 'next';
import Link from 'next/link';
import PostContentClient from './PostContent.client';
import localPosts from '@/data/blog/posts.json';
import type { BlogPost, SchemaOverrides } from '@/types/blog';
import { seoMeta } from '@/lib/seo';
import { SITE_URL } from '@/lib/constants';

export const revalidate = 600;

const API = (process.env.NEXT_PUBLIC_API_URL ?? 'https://localhost:4000/api/v1').replace(/\/$/, '');

// It needs to be updated as "server component" to implement AEO and GEO
// Here it works perfectly because API request will fail and then local data will be served as SSR.
async function getPost(slug: string): Promise<BlogPost | null> {
  try {
    // const res = await fetch(`${API}/blog/posts/${slug}`, { next: { revalidate: 60 } });
    // if (res.ok) {
    //   const json = await res.json();
    //   if (json.data) return json.data as BlogPost;
    // }
    const local = localPosts.find((p) => p.slug === slug);
    if (local) return local as unknown as BlogPost;
    return null;

  } catch { }
  const local = localPosts.find((p) => p.slug === slug);
  if (local) return local as unknown as BlogPost;
  return null;
}

async function getRelatedPosts(currentSlug: string, limit = 3): Promise<BlogPost[]> {
  try {
    // const res = await fetch(`${API}/blog/posts?limit=12&sort=publishedAt:desc`, { next: { revalidate: 300 } });
    // if (res.ok) {
    //   const json = await res.json();
    //   const posts = (json.data ?? []) as BlogPost[];
    //   const filtered = posts.filter((p) => p.slug !== currentSlug).slice(0, limit);
    //   if (filtered.length > 0) return filtered;
    // }
     return localPosts
    .filter((p) => p.slug !== currentSlug)
    .slice(0, limit)
    .map((p) => p as unknown as BlogPost);
  } catch { }
  return localPosts
    .filter((p) => p.slug !== currentSlug)
    .slice(0, limit)
    .map((p) => p as unknown as BlogPost);
}

export async function generateMetadata({ params }: { params: Promise<{ slug: string }> }): Promise<Metadata> {
  const { slug } = await params;
  const post = await getPost(slug);

  if (!post) {
    return {
      title: 'Post Not Found',
      robots: { index: false, follow: false },
    };
  }

  const title = post.metaTitle || post.title;
  const description = post.metaDesc || post.excerpt || '';
  const canonical = post.canonicalUrl || `${SITE_URL}/blog/${post.slug}`;
  const robotsIndex = post.robotsIndex !== false;
  const robotsFollow = post.robotsFollow !== false;

  return seoMeta({
    title,
    description,
    path: `/blog/${post.slug}`,
    canonical,
    keywords: [
      post.title,
      ...post.tags.map((t) => t.name),
      'gas turbine spare parts',
      'turbine parts sourcing',
    ],
    noIndex: !robotsIndex,
    noFollow: !robotsFollow,
    openGraph: {
      type: 'article',
      images: post.coverImage ? [{ url: post.coverImage, width: 1200, height: 630 }] : undefined,
      publishedTime: post.publishedAt || undefined,
      modifiedTime: post.updatedAt || undefined,
      authors: [post.author.fullName],
      tags: post.tags.map((t) => t.name),
    },
    twitter: {
      images: post.coverImage ? [post.coverImage] : undefined,
    },
  });
}

export default async function BlogPostPage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const post = await getPost(slug);

  if (!post) {
    return (
      <>
        <div className="max-w-3xl mx-auto px-4 py-20 text-center">
          <h1 className="text-2xl font-bold text-[#0A1628] mb-4">Article Not Found</h1>
          <Link href="/blog" className="text-[#4F46E5] font-semibold hover:underline">← Back to Blog</Link>
        </div>
      </>
    );
  }

  const relatedPosts = await getRelatedPosts(post.slug);

  return <PostContentClient post={post} relatedPosts={relatedPosts} />;
}
