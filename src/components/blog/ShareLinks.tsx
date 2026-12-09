"use client";

// Share buttons for the right-hand rail of a post: three icons. Copy the link, or open X or
// LinkedIn with a post already written (the title, what it covers, and the link), so sharing
// is one click and an edit at most.

import { useEffect, useRef, useState } from "react";
import { Check, Link2 } from "lucide-react";

const icon =
  "grid h-9 w-9 place-items-center rounded-full ring-1 ring-line text-fg/80 transition-colors hover:bg-fg/[0.06] hover:text-fg hover:ring-fg/25 focus-visible:ring-fg/40 outline-none";

function XLogo() {
  return (
    <svg aria-hidden viewBox="0 0 24 24" className="h-[15px] w-[15px]" fill="currentColor">
      <path d="M18.24 2.25h3.31l-7.23 8.26 8.5 11.24h-6.66l-5.21-6.82-5.97 6.82H1.67l7.73-8.84L1.25 2.25H8.1l4.71 6.23 5.43-6.23Zm-1.16 17.52h1.83L7.08 4.13H5.12l11.96 15.64Z" />
    </svg>
  );
}

function LinkedInLogo() {
  return (
    <svg aria-hidden viewBox="0 0 24 24" className="h-[15px] w-[15px]" fill="currentColor">
      <path d="M20.45 20.45h-3.56v-5.57c0-1.33-.02-3.04-1.85-3.04-1.86 0-2.14 1.45-2.14 2.94v5.67H9.35V9h3.41v1.56h.05c.48-.9 1.64-1.85 3.37-1.85 3.6 0 4.27 2.37 4.27 5.46v6.28ZM5.34 7.43a2.06 2.06 0 1 1 0-4.13 2.06 2.06 0 0 1 0 4.13ZM7.12 20.45H3.56V9h3.56v11.45ZM22.22 0H1.77C.79 0 0 .77 0 1.73v20.54C0 23.23.79 24 1.77 24h20.45c.98 0 1.78-.77 1.78-1.73V1.73C24 .77 23.2 0 22.22 0Z" />
    </svg>
  );
}

export function ShareLinks({ url, title, description }: { url: string; title: string; description: string }) {
  const [copied, setCopied] = useState(false);
  const timer = useRef<ReturnType<typeof setTimeout>>(undefined);
  useEffect(() => () => clearTimeout(timer.current), []);

  const copy = async () => {
    await navigator.clipboard.writeText(url);
    setCopied(true);
    clearTimeout(timer.current);
    timer.current = setTimeout(() => setCopied(false), 1800);
  };

  // X keeps the link separate (it shows a card for it); LinkedIn takes everything in the text.
  const xText = `“${title}” by Sahil Gangurde (@lost_martian_)\n\n${description}`;
  const linkedinText = `Worth a read: “${title}” by Sahil Gangurde.\n\n${description}\n\n${url}`;
  const x = `https://x.com/intent/post?text=${encodeURIComponent(xText)}&url=${encodeURIComponent(url)}`;
  const linkedin = `https://www.linkedin.com/feed/?shareActive=true&text=${encodeURIComponent(linkedinText)}`;

  return (
    <div className="flex gap-2">
      <button type="button" onClick={copy} className={icon} aria-label={copied ? "Link copied" : "Copy link"} title={copied ? "Copied" : "Copy link"}>
        {copied ? <Check aria-hidden className="h-4 w-4" strokeWidth={2} /> : <Link2 aria-hidden className="h-4 w-4" strokeWidth={1.9} />}
      </button>
      <a href={x} target="_blank" rel="noreferrer" className={icon} aria-label="Share on X" title="Share on X">
        <XLogo />
      </a>
      <a href={linkedin} target="_blank" rel="noreferrer" className={icon} aria-label="Share on LinkedIn" title="Share on LinkedIn">
        <LinkedInLogo />
      </a>
    </div>
  );
}
