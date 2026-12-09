---
title: "How I Make My YouTube Videos"
date: "DEC 9, 2026"
category: ["ENGINEERING", "BEHIND THE SCENES"]
hidden: false
headerImage: "/blog_content/how-i-make-my-youtube-videos/header.jpg"
description: "The setup behind Sahil Gangurde's YouTube videos: slides written as code, narration that drives the animation word by word, and a headless browser that records every frame on a virtual clock."
---

Every video on my [YouTube channel](https://www.youtube.com/@sahilgangurdetech) is rendered by a small pipeline I built. I write the video as code, a voice reads the script, and a headless browser records the animation frame by frame, timed to the voice. Here is the whole setup.

```mermaid
%%{init: {"flowchart": {"rankSpacing": 34, "nodeSpacing": 26, "padding": 10}}}%%
flowchart TD
  S["<b>Script</b><br/>one line per click, with word cues"]
  S --> SL["<b>Slides</b><br/>React + SVG, animated with Motion"]
  S --> EL["<b>ElevenLabs</b><br/>voice + when each character is said"]
  EL -->|cue times| SL
  SL --> CK["<b>Checks</b><br/>overlaps, off-screen, still picture"]
  CK -.->|fix| SL
  CK --> RN["<b>Renderer</b><br/>Chrome on a fake clock, ~80 clips in parallel"]
  RN --> FF["<b>FFmpeg</b><br/>frames to 1440p video"]
  EL --> MX["<b>Mix</b><br/>voice over quiet music"]
  FF --> OUT(["<b>Final video</b> with captions and chapters"])
  MX --> OUT
```

## Write the video as code

A video starts as a script file. Each entry is one click of the presentation, with the line the narrator says on that click:

```ts
{ label: "It slides apart into 8 small FFNs: the experts",
  say: "{1}Split it into many smaller feed-forward blocks. Each one is called {2}an expert. Then, for each token, {3}run only a few of them, and skip the rest." }
```

The slides are React components drawing SVG, built from a small kit of boxes, arrows, labels and tokens, and animated with Motion. Every shape sits where I placed it. That one line above becomes this:

<video-clip src="/blog_content/how-i-make-my-youtube-videos/split.mp4" poster="/blog_content/how-i-make-my-youtube-videos/split-poster.jpg" caption="The line above, rendered: one block splits into eight experts as the voice says it."></video-clip>

## Let the voice set the timing

The `{1}`, `{2}`, `{3}` markers in the script are word cues. Each line goes to ElevenLabs, which sends back the audio and the exact time every character is spoken. That turns each marker into a moment in seconds, and each animation is told to start at its moment. So the picture moves on the word, not roughly near it.

<video-clip src="/blog_content/how-i-make-my-youtube-videos/router.mp4" poster="/blog_content/how-i-make-my-youtube-videos/router-poster.jpg" caption="“Only 8 experts wake up”: the gold cells light on the word, then a different 8 for the next token."></video-clip>

## Record it frame by frame

Screen-recording a browser drops frames and drifts. Instead, the renderer controls time. It swaps the page's clocks for a fake one that only moves when told, then steps it forward one frame at a time, sets every animation to that exact moment and takes a screenshot. The same frame always comes out the same, however busy the machine is.

<figure class="post-still">
  <img src="/blog_content/how-i-make-my-youtube-videos/frames.jpg" alt="Six frames, numbered 2842 to 2852, as the block slides apart into eight experts" />
  <figcaption>Every second frame as the block splits. Each frame is set by the clock, not caught by a recorder.</figcaption>
</figure>

A 15-minute video is about 80 short clips, rendered in parallel. A clip whose words didn't change is never rendered again, so fixing one slide takes minutes. The frames go through FFmpeg at 1440p, the voice is mixed over quiet music, and captions and chapters come out of the same timeline, so they always line up. Before any of it renders, automated checks step through every click and flag overlapping text, things off the screen, or narration that would leave the picture sitting still.

## What's AI and what isn't

The slides, the animation, the renderer and the timing are all my own code, and I review every frame. The narration and background music are generated with ElevenLabs, because I don't have a quiet recording setup yet. Claude helps me draft and research, and I check everything that goes in.
