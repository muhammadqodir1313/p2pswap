/** Original PeerSwap glyphs. Decorative: the containing control supplies its name. */
export function SkillEmblem({ kind }: { kind: string }) {
  const drawing = (() => {
    switch (kind) {
      case "data":
        return (
          <>
            <ellipse cx="24" cy="14" rx="11" ry="5" />
            <path
              className="peer-emblem-detail"
              d="M13 14v10c0 7 22 7 22 0V14M13 24v10c0 7 22 7 22 0V24"
            />
            <path d="M18 23h1m-1 10h1" />
          </>
        );
      case "design":
        return (
          <>
            <path className="peer-emblem-detail" d="m24 8-13 23 13 9 13-9L24 8Z" />
            <path d="M24 8v16m-13 7h9m8 0h9" />
            <circle cx="24" cy="28" r="4" />
          </>
        );
      case "language":
        return (
          <>
            <path d="M8 10h23v17H18l-7 6v-6H8V10Z" />
            <path className="peer-emblem-detail" d="M31 18h9v19h-5v5l-7-5h-8v-6M14 17h11m-11 5h7" />
          </>
        );
      case "marketing":
        return (
          <>
            <path className="peer-emblem-detail" d="m9 20 24-9v26L9 28v-8Z" />
            <path d="m15 30 3 10h6l-2-8M33 19l7-3m-7 11 7 3M9 20H6v8h3" />
          </>
        );
      case "ai":
        return (
          <>
            <path
              className="peer-emblem-detail"
              d="m23 7 4 12 12 4-12 4-4 12-4-12-12-4 12-4L23 7Z"
            />
            <path d="m37 6 1.5 4.5L43 12l-4.5 1.5L37 18l-1.5-4.5L31 12l4.5-1.5L37 6Z" />
          </>
        );
      default:
        return (
          <>
            <path className="peer-emblem-detail" d="m15 15-9 9 9 9m18-18 9 9-9 9" />
            <path d="m28 10-8 28" />
          </>
        );
    }
  })();
  return (
    <span className="peer-skill-emblem" data-glyph={kind} aria-hidden="true">
      <svg
        viewBox="0 0 48 48"
        fill="none"
        stroke="currentColor"
        strokeWidth="1.6"
        strokeLinecap="round"
        strokeLinejoin="round"
        focusable="false"
      >
        {drawing}
      </svg>
    </span>
  );
}
