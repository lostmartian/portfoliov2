// The reading page shared by blog posts and technical writeups: top bar, title block,
// section index, the Markdown body, related links and the next post. Each collection
// differs only in the words and links in `kinds`.

import Image from "next/image";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowLeft, ArrowRight } from "lucide-react";
import { JsonLd } from "@/components/JsonLd";
import { tintVars } from "@/components/Tint";
import { tintFor } from "@/lib/palette";
import { Markdown } from "@/components/blog/Markdown";
import { ShareLinks } from "@/components/blog/ShareLinks";
import { TitleDock } from "@/components/blog/TitleDock";
import { MetaDock } from "@/components/blog/MetaDock";
import { Words } from "@/components/blog/Words";
import { label } from "@/components/PageShell";
import { ReadingProgress, Toc } from "@/components/case-study/Toc";
import { SiteNav } from "@/components/SiteNav";
import { ThemeSwitcher } from "@/components/ThemeSwitcher";
import { socials } from "@/lib/data";
import { container } from "@/lib/layout";
import { type Collection, type Post, formatDate, posts, writeups } from "@/lib/posts";
import { relatedWork } from "@/lib/related";
import { breadcrumbs, ids } from "@/lib/schema";
import { abs } from "@/lib/site";
import { isoDuration, thumb, videoFor, watch } from "@/lib/videos";

export const kinds = {
  blogs: { list: posts, name: "Blog", path: "/blogs", back: "All posts", schema: "BlogPosting", collection: "Blog" },
  writeups: { list: writeups, name: "Writeups", path: "/writeups", back: "All writeups", schema: "TechArticle", collection: "Writeups" },
} as const;

/** Top bar and footer around a post. The post itself goes in `children`. */
export function ArticleChrome({ collection, children }: { collection: Collection; children: React.ReactNode }) {
  return (
    <div className="relative isolate" style={tintVars(tintFor(kinds[collection].path))}>
      <header className={`${container} absolute inset-x-0 top-0 z-30 flex items-center justify-between py-6 text-sm`}>
        <Link href="/" className="font-medium tracking-tight">
          Sahil<span className="max-sm:hidden"> Gangurde</span>
        </Link>
        <div className="flex items-center gap-1 sm:gap-5">
          <SiteNav active={kinds[collection].path} />
          <ThemeSwitcher />
        </div>
      </header>

      {children}

      <footer className={container}>
        <div className="flex flex-wrap items-center justify-between gap-x-6 gap-y-2 border-t border-line py-6 text-[13px] text-muted">
          <span>© 2026 Sahil Gangurde · Pune</span>
          <nav aria-label="Elsewhere" className="flex flex-wrap gap-x-5 gap-y-1">
            {socials.map((s) => (
              <a key={s.label} href={s.href} className="transition-colors hover:text-fg">
                {s.label.replace(" / Twitter", "")}
              </a>
            ))}
          </nav>
        </div>
      </footer>
    </div>
  );
}

// Desktop is three columns: the section index on the left, the reading column in the middle
// (with the title block centered over it), and a rail on the right with the author, sharing
// and any companion video. Phones keep a single column.
const hero = "graphite-fade relative isolate";
const grid = `${container} grid lg:grid-cols-[200px_minmax(0,1fr)_220px] lg:gap-x-14 xl:gap-x-20`;
const heroInner = `${grid} relative z-10 pb-10 pt-28 sm:pb-12 sm:pt-32 lg:pb-20`;
const column = "min-w-0 w-full max-w-[46rem] lg:mx-auto";

const backLink =
  "group inline-flex items-center gap-2 text-[13px] font-medium text-muted transition-colors hover:text-fg";

export function ArticleView({ post }: { post: Post | undefined }) {
  if (!post) notFound();
  const kind = kinds[post.collection];
  const list: readonly Post[] = kind.list;
  const next = list[list.indexOf(post) + 1] ?? list[0];

  const video = videoFor(post.href);
  const structured = [
    {
      "@context": "https://schema.org",
      "@type": kind.schema,
      "@id": `${abs(post.href)}#post`,
      url: abs(post.href),
      mainEntityOfPage: abs(post.href),
      headline: post.title,
      description: post.description,
      image: abs(`${post.href}/opengraph-image`),
      datePublished: post.date,
      dateModified: post.date,
      articleSection: post.category,
      ...(post.tags.length ? { keywords: post.tags } : {}),
      wordCount: post.body.split(/\s+/).length,
      timeRequired: `PT${post.minutes}M`,
      inLanguage: "en",
      author: { "@id": ids.person },
      publisher: { "@id": ids.person },
      isPartOf: { "@id": `${abs(kind.path)}#${post.collection}` },
      // a companion video on the same topic (lib/videos.ts)
      ...(video
        ? {
            video: {
              "@type": "VideoObject",
              name: video.title,
              description: video.description,
              thumbnailUrl: thumb(video.id),
              uploadDate: video.date,
              duration: isoDuration(video.seconds),
              contentUrl: watch(video.id),
              embedUrl: `https://www.youtube.com/embed/${video.id}`,
            },
          }
        : {}),
    },
    breadcrumbs([
      { name: kind.name, path: kind.path },
      { name: post.title, path: post.href },
    ]),
  ];

  return (
    <>
      <JsonLd data={structured} />
      <ReadingProgress />
      <div className={hero}>
        <div className={heroInner}>
          {/* desktop: the way back sits in the left column, above the section index */}
          <div className="hidden lg:col-span-3 lg:block">
            <Link href={kind.path} className={backLink}>
              <ArrowLeft className="h-4 w-4 transition-transform group-hover:-translate-x-0.5" strokeWidth={1.75} />
              {kind.back}
            </Link>
          </div>
          {/* the title block runs from the middle of the left column to the middle of the right
              one (half of 200px and half of 220px), so a title only wraps when it truly doesn't
              fit; balanced wrapping keeps a lone word off the last line */}
          <div className="min-w-0 lg:col-span-3 lg:mt-10 lg:px-[105px] lg:text-center">
            <Link href={kind.path} className={`${backLink} lg:hidden`}>
              <ArrowLeft className="h-4 w-4 transition-transform group-hover:-translate-x-0.5" strokeWidth={1.75} />
              {kind.back}
            </Link>
            <h1 id="post-title" className="mt-6 font-display text-[2.25rem] leading-[1.06] [text-wrap:balance] sm:text-[3.5rem] lg:mt-0 lg:text-[3rem] xl:text-[3.5rem]">
              <Words text={post.title} />
            </h1>
            {/* the date shows here on phones only; on desktop it's in the right rail, and this line
                slides there as you scroll in */}
            <p id="post-meta" className={`${label} mt-6 flex flex-wrap items-center gap-x-2 gap-y-1 lg:mx-auto lg:w-fit`}>
              <time dateTime={post.date} className="tabular lg:hidden">
                {formatDate(post.date)}
              </time>
              <span aria-hidden className="text-fg/45 lg:hidden">·</span>
              <MetaLine post={post} />
            </p>
            {post.tags.length > 0 && (
              <ul className="mt-4 flex flex-wrap gap-2 lg:mt-6 lg:justify-center">
                {post.tags.map((t) => (
                  <li key={t} className="rounded-full bg-fg/[0.05] px-2.5 py-0.5 text-[12px] text-muted">
                    {t}
                  </li>
                ))}
              </ul>
            )}
          </div>
        </div>
      </div>

      <main className={`${grid} pb-24 max-lg:pt-8`}>
        {/* the left column stays pinned: the title docks here as the big one scrolls away */}
        <aside className="hidden lg:block">
          <div className="sticky top-12">
            <TitleDock title={post.title} titleId="post-title" />
            {post.sections.length > 1 && <Toc items={post.sections} />}
          </div>
        </aside>
        <div className={column}>
          <article>
            {post.headerImage && (
              <figure className="mb-12">
                <Image
                  src={post.headerImage.src}
                  width={post.headerImage.width}
                  height={post.headerImage.height}
                  alt={post.headerImageCaption ?? ""}
                  sizes="(min-width: 1024px) 736px, 100vw"
                  priority
                  className="h-auto w-full rounded-2xl ring-1 ring-line"
                />
                {post.headerImageCaption && (
                  <figcaption className="mt-4 text-[13px] leading-relaxed text-muted">{post.headerImageCaption}</figcaption>
                )}
              </figure>
            )}
            <Markdown source={post.body} />
          </article>

          {/* The end of every post: the next post as one wide card, then related case studies and a
              way to hire as smaller cards. Every card is fully clickable. */}
          <PostEnd post={post} next={next.slug !== post.slug ? next : undefined} />
        </div>
        <PostRail post={post} />
      </main>
    </>
  );
}

/** A post's description, cut to fit a shared post: the first sentence, or about 170 characters. */
function shareLine(text: string) {
  const first = text.match(/^.*?[.!?](\s|$)/)?.[0].trim() ?? text;
  if (first.length <= 170) return first;
  return `${first.slice(0, 167).replace(/\s+\S*$/, "")}…`;
}

/** The right-hand rail on desktop: who wrote it, a way to share it, and its video if it has one. */
/** Category and read time: under the title, then docked at the top of the right rail. */
function MetaLine({ post }: { post: Post }) {
  return (
    <>
      {post.category}
      <span aria-hidden className="text-fg/45">·</span>
      {post.minutes} min read
    </>
  );
}

// The right rail's type scale, used the same way in every group so the rail reads as one
// structure: a muted label, then primary text, with secondary text one step down.
const railLabel = `${label} mb-3`;
const railPrimary = "text-[14px] font-medium leading-snug text-fg";
const railSecondary = "text-[13px] leading-snug text-muted";
const railGroup = "border-t border-line pt-6";

/** The right-hand rail on desktop: who wrote it, when and what it is, then sharing and its video. */
function PostRail({ post }: { post: Post }) {
  const video = videoFor(post.href);
  return (
    <aside className="hidden lg:block">
      <div className="sticky top-12">
        {/* a byline, read top to bottom: who wrote it, then when and what it is (the line under
            the title docks here), then what you can do with it */}
        <div>
          <p className={railLabel}>Written by</p>
          <Link href="/about" className="group flex items-center gap-3">
            <Image src="/sahil.jpg" alt="" width={80} height={80} className="h-10 w-10 shrink-0 rounded-full object-cover ring-1 ring-line" />
            <span className="min-w-0">
              <span className={`block ${railPrimary} underline-offset-4 group-hover:underline`}>Sahil Gangurde</span>
              <span className={`block ${railSecondary}`}>AI and backend engineer, Pune</span>
            </span>
          </Link>
          <time dateTime={post.date} className={`${label} tabular mt-4 block`}>
            {formatDate(post.date)}
          </time>
          <MetaDock sourceId="post-meta">
            <p className={`${label} flex items-center gap-x-2 pt-1`}>
              <MetaLine post={post} />
            </p>
          </MetaDock>
        </div>
        <div className="mt-6 space-y-6">
          <div className={railGroup}>
            <p className={railLabel}>Share</p>
            <ShareLinks url={abs(post.href)} title={post.title} description={shareLine(post.description)} />
          </div>
          {video && (
            <div className={railGroup}>
              <p className={railLabel}>Watch the video</p>
              <a href={watch(video.id)} target="_blank" rel="noreferrer" className="group block">
                <span className="relative block aspect-video overflow-hidden rounded-xl ring-1 ring-line">
                  <Image src={thumb(video.id)} alt="" fill sizes="220px" className="object-cover transition-transform duration-500 group-hover:scale-[1.03]" />
                </span>
                <span className={`mt-2.5 block ${railPrimary} underline-offset-4 group-hover:underline`}>{video.title}</span>
              </a>
            </div>
          )}
        </div>
      </div>
    </aside>
  );
}

const card =
  "group flex h-full items-start justify-between gap-6 rounded-2xl p-6 ring-1 ring-line transition-colors hover:bg-fg/[0.03] focus-visible:bg-fg/[0.05] outline-none sm:p-7";

function PostEnd({ post, next }: { post: Post; next?: Post }) {
  const small = [
    ...relatedWork(post.slug).map((c) => ({ label: "Related work", title: `${c.title} case study`, href: c.href })),
    { label: "Work with me", title: "AI and backend engineering, end to end", href: "/services" },
  ];
  return (
    <nav aria-label="Keep reading" className="mt-20 space-y-4 border-t border-line pt-10">
      {next && (
        <Link href={next.href} className={card}>
          <span>
            <span className={label}>Read next</span>
            <span className="mt-2 block font-display text-2xl leading-snug sm:text-[1.75rem]">{next.title}</span>
          </span>
          <ArrowRight aria-hidden className="mt-1 h-5 w-5 shrink-0 text-fg/65 transition-transform group-hover:translate-x-0.5 group-hover:text-fg" strokeWidth={1.75} />
        </Link>
      )}
      <div className={`grid gap-4 ${small.length > 1 ? "sm:grid-cols-2" : ""}`}>
        {small.map((c) => (
          <Link key={c.href} href={c.href} className={card}>
            <span>
              <span className={label}>{c.label}</span>
              <span className="mt-2 block text-lg font-medium leading-snug">{c.title}</span>
            </span>
            <ArrowRight aria-hidden className="mt-1 h-4 w-4 shrink-0 text-fg/65 transition-transform group-hover:translate-x-0.5 group-hover:text-fg" strokeWidth={1.75} />
          </Link>
        ))}
      </div>
    </nav>
  );
}

/** Shown only while a post streams in after a client-side navigation. */
export function ArticleSkeleton() {
  const bar = "rounded-md bg-fg/[0.06]";
  return (
    <>
      <div className={hero}>
        <div className={heroInner}>
          <div className="max-w-4xl lg:col-span-2" aria-hidden>
            <div className={`${bar} h-4 w-20`} />
            <div className={`${bar} mt-8 h-10 w-full`} />
            <div className={`${bar} mt-3 h-10 w-2/3`} />
            <div className={`${bar} mt-6 h-4 w-48`} />
          </div>
        </div>
      </div>
      <main className={`${grid} min-h-[60svh] pb-24`}>
        <div className="hidden lg:block" />
        <div className={`${column} space-y-3`} aria-hidden>
          {[100, 96, 92, 98, 70].map((w) => (
            <div key={w} className={`${bar} h-4`} style={{ width: `${w}%` }} />
          ))}
        </div>
      </main>
    </>
  );
}
