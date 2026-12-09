import fs from "node:fs";
import path from "node:path";
import { ImageResponse } from "next/og";
import { ogCard } from "@/lib/og";
import { formatDate, getPost, posts } from "@/lib/posts";

// Written to a file at build time; the site is a static export.
export const dynamic = "force-static";

export const alt = "Blog post by Sahil Gangurde";
export const size = { width: 1200, height: 630 };
export const contentType = "image/png";

export function generateStaticParams() {
  return posts.map((p) => ({ slug: p.slug }));
}

// A post with a JPEG or PNG header image shares that image, filling the card. Others get a card
// with their title, category, date and reading time.
export default async function Image({ params }: { params: Promise<{ slug: string }> }) {
  const post = getPost((await params).slug);
  if (!post) return ogCard({ label: "Blog", title: "Writing.", rest: "Now and then." });
  const header = post.headerImage?.src;
  if (header && /\.(jpe?g|png)$/i.test(header)) {
    const bytes = fs.readFileSync(path.join(process.cwd(), "public", header));
    const type = /\.png$/i.test(header) ? "image/png" : "image/jpeg";
    const src = `data:${type};base64,${bytes.toString("base64")}`;
    return new ImageResponse(
      <img src={src} alt="" width={size.width} height={size.height} style={{ width: "100%", height: "100%", objectFit: "cover" }} />,
      size,
    );
  }
  return ogCard({
    label: `Blog · ${post.category}`,
    title: post.title,
    summary: `${formatDate(post.date)} · ${post.minutes} min read`,
  });
}
