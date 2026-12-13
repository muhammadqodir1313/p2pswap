/** Shared landing settings; interaction feedback and the stream have separate clocks. */
export const landingMotion = {
  ease: "cubic-bezier(0.22, 1, 0.36, 1)",
  section: { duration: 600, stagger: 90, maxDelay: 270, distance: 28 },
  hero: { headline: 800, visual: 800, supporting: 600, action: 600 },
  line: { duration: 1100 },
  stream: { speed: 0.7 },
} as const;
