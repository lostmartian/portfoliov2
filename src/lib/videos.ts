// Videos from youtube.com/@sahilgangurdetech, grouped by series. Kept as data (YouTube's RSS
// feed is unreliable) with the upload date and length each video page reports, which
// VideoObject structured data needs. Add new uploads to the top of their series.

/** `writeup`: a page on this site that covers the same topic, linked both ways. */
export type Video = { id: string; title: string; description: string; date: string; seconds: number; writeup?: string };

export const series: { name: string; blurb: string; videos: Video[] }[] = [
  {
    name: "AI internals",
    blurb: "How neural networks and language models actually work, from the maths up: gradients, backprop, attention and the tricks that make big models affordable.",
    videos: [
      {
        id: "y6MhWGc6s4k",
        title: "Seq2Seq Visually Explained: Every Piece of the 2014 Paper",
        description:
          "The 2014 paper that taught neural networks to translate: one LSTM reads a sentence into a single list of numbers, another writes the translation from it. Embeddings, the LSTM cell gate by gate, the loss, and why reversing the input helps.",
        date: "2026-12-18T02:41:56-08:00",
        seconds: 967,
      },
      {
        id: "vHPaPFkPqWE",
        title: "Why a 671B Model Only Uses 37B per Word",
        description:
          "DeepSeek-V3 stores 671 billion parameters but uses 37 billion per word. Mixture of experts as moving geometry: the router, top-k mixing, and keeping every expert busy.",
        date: "2026-12-02T07:50:47-08:00",
        seconds: 631,
      },
      {
        id: "aOox2vLSmww",
        title: "The Chain Rule, Finally Explained Visually",
        description:
          "The chain rule without the formula fog: rates multiply along a chain and add where paths meet, checked by nudging the input, then walked backwards through a real network. That walk is backpropagation.",
        date: "2026-11-30T11:33:35-08:00",
        seconds: 491,
      },
      {
        id: "-I4HidtY7tQ",
        title: "The One Number That Teaches Neural Networks",
        description:
          "What a gradient actually means, built from one knob and a tiny nudge, then seen as a slope, a ball rolling downhill and a walk down a 3D loss bowl.",
        date: "2026-11-29T01:43:19-08:00",
        seconds: 513,
      },
      {
        id: "5cpgl3UMOXc",
        writeup: "/writeups/why-neural-networks-need-non-linearity",
        title: "Why Neural Networks Need Non-Linearity",
        description:
          "Take the activation functions out of a 10-layer network and it collapses into a single layer. Why, shown as pictures: grids that tilt, fold and bend.",
        date: "2026-11-20T21:00:15-08:00",
        seconds: 990,
      },
      {
        id: "kBvLpoYivDs",
        title: "Attention Architecture: Math, Memory, and System Design",
        description: "A first-principles breakdown of attention from \"Attention Is All You Need\": the linear algebra, GPU execution and real production bottlenecks.",
        date: "2026-10-06T07:57:16-07:00",
        seconds: 3220,
      },
    ],
  },
  {
    name: "Auth",
    blurb: "Authentication and authorization, drawn as moving diagrams: passwords, sessions, tokens, OAuth and OpenID Connect, one idea per video.",
    videos: [
      {
        id: "3YveiQs6kc0",
        title: "How Sign in with Google Works: 7 Hidden Steps",
        description:
          "One click on 'Sign in with Google', traced end to end: the redirect with state, nonce and PKCE, consent, the code exchange, and the ID token opened up and checked.",
        date: "2026-11-27T06:30:27-08:00",
        seconds: 778,
      },
      {
        id: "RGncWiBsIU4",
        title: "OIDC Explained: ID Tokens, Discovery and JWKS",
        description:
          "Why an access token isn't a login, and how OpenID Connect fixes it: a real RS256 ID token built and verified gate by gate, plus discovery and JWKS.",
        date: "2026-11-27T03:30:32-08:00",
        seconds: 735,
      },
      {
        id: "qQKbLgn8gUw",
        title: "OAuth Code Flow, Step by Step",
        description:
          "The OAuth 2.0 authorization code flow one message at a time: the request, consent, the one-time code, the state check, the token exchange and the API call, with the browser's front channel and the server's back channel drawn apart.",
        date: "2026-11-26T23:53:44-08:00",
        seconds: 712,
      },
      {
        id: "VvOES-cM3X8",
        title: "OAuth 2.0: Why Apps Never Need Your Password",
        description:
          "Giving an app your password hands it a master key you can't take back. How OAuth fixes that: the valet key, the four roles, access tokens, scopes and consent.",
        date: "2026-11-26T06:30:25-08:00",
        seconds: 781,
      },
      {
        id: "6d5IlZC4FCU",
        title: "Access vs Refresh Tokens: Why You Need Both",
        description:
          "A signed token keeps working until it expires, even after you log out. The fix, built step by step: denylists, short-lived access tokens, refresh tokens, rotation and reuse detection.",
        date: "2026-11-26T03:30:39-08:00",
        seconds: 746,
      },
      {
        id: "tJ2oP1SWHFg",
        title: "JWT Decoded by Hand: Header, Payload, Signature",
        description:
          "A real JWT taken apart by hand: the three parts, base64url decoded bit by bit, the claims, and the HMAC signature that lets a server trust it without a database lookup.",
        date: "2026-11-26T00:42:23-08:00",
        seconds: 773,
      },
      {
        id: "GXWS9L0C37k",
        title: "How Websites Keep You Logged In: Sessions & Cookies",
        description:
          "HTTP forgets you between requests, yet you stay logged in for weeks. The session ID, the session store, Set-Cookie, the browser's cookie jar and the attributes that guard it.",
        date: "2026-11-25T05:30:08-08:00",
        seconds: 882,
      },
      {
        id: "6YOn7glMLgs",
        title: "How to Store Passwords: Hashing, Salt and Pepper",
        description:
          "How a site checks your password without ever keeping it: hashing, salt, slow memory-hard hashes and pepper, ending with LinkedIn's 2012 breach.",
        date: "2026-11-25T03:30:37-08:00",
        seconds: 888,
      },
      {
        id: "682anogyf0o",
        title: "Authentication vs Authorization, Finally Clear",
        description:
          "Who are you, and what are you allowed to do? The two questions pulled apart with a hotel analogy, the four key words, and why mixing them up is the top web security risk.",
        date: "2026-11-24T19:30:34-08:00",
        seconds: 752,
      },
    ],
  },
  {
    name: "Breakdowns",
    blurb: "Security stories, AI papers and claims read closely, and essays on where AI is heading.",
    videos: [
      {
        id: "0FaESR38ct0",
        title: "Anthropic's Bait, a Honeytoken",
        description:
          "Honeytokens are bait with no honest use, so touching one means something went wrong. Where the idea came from, and how Anthropic turned them into a stop button for AI agents.",
        date: "2026-12-07T07:41:17-08:00",
        seconds: 911,
      },
      {
        id: "AZlx42Tcxes",
        title: "Breaking RSA Now Takes 20× Fewer Qubits Than in 2019",
        description:
          "After the December 2026 push to post-quantum cryptography: is RSA broken, are elliptic curves, are the new lattice standards? Each lock and each attack, with the real numbers.",
        date: "2026-12-04T07:28:20-08:00",
        seconds: 932,
      },
      {
        id: "iA947Dy9Euo",
        title: "RAG Is Dead? We Read the Viral MeMo Paper",
        description:
          "A viral post said an MIT paper might end RAG. We read MeMo, Memory as a Model: how it works, what it measured, where it wins, where it loses and what it costs.",
        date: "2026-11-27T10:37:46-08:00",
        seconds: 649,
      },
      {
        id: "X82t7xIPRYQ",
        title: "The Token Class: When Intelligence Has a Meter",
        description:
          "Intelligence is becoming a utility like water and power, and it comes with a meter: sold in grades and billed by the token. What that means for who gets to think with it.",
        date: "2026-11-20T05:08:26-08:00",
        seconds: 496,
      },
      {
        id: "0HZNDJiswKc",
        title: "The Private Key Was 4: How eMudhra Broke Web Trust",
        description: "Eight certificate authorities' private keys were supposed to be secret 116-digit numbers. One of them was 4. What happened and why it matters.",
        date: "2026-10-25T02:22:42-07:00",
        seconds: 620,
      },
    ],
  },
];

export const videos = series.flatMap((s) => s.videos);

/** The video that goes with a page, if one does. */
export const videoFor = (href: string) => videos.find((v) => v.writeup === href);

export const thumb = (id: string) => `https://i.ytimg.com/vi/${id}/hqdefault.jpg`;
export const watch = (id: string) => `https://www.youtube.com/watch?v=${id}`;
export const duration = (s: number) => `${Math.floor(s / 60)}:${String(s % 60).padStart(2, "0")}`;
export const isoDuration = (s: number) => `PT${Math.floor(s / 60)}M${s % 60}S`;
