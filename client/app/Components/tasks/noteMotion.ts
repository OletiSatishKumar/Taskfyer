// how a note moves to a new place, and peels off when it leaves
export const noteMotion = {
  layout: true,
  exit: { opacity: 0, y: 60, scale: 0.6, rotate: 14 },
  transition: { type: "spring", stiffness: 320, damping: 28 },
} as const;
