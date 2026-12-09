// A title split into word spans, so the docking title can measure where each word sits.
// The text itself is unchanged: the same words, separated by the same spaces.

export function Words({ text }: { text: string }) {
  return text.split(/\s+/).map((w, i) => (
    <span key={i}>
      {i > 0 && " "}
      <span data-w="">{w}</span>
    </span>
  ));
}
