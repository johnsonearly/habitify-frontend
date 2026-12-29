export interface Box {
  top: number;
  left: number;
  width: number;
  height: number;
}

const MARGIN = 12;
const between = (value: number, min: number, max: number) => Math.max(min, Math.min(value, max));

/** The part of an element that is on screen, with a little air around it. */
export const visibleBox = (rect: Box, screen: { width: number; height: number }, air = 6): Box => {
  const top = between(rect.top - air, 2, screen.height - 2);
  const left = between(rect.left - air, 2, screen.width - 2);
  const bottom = between(rect.top + rect.height + air, 2, screen.height - 2);
  const right = between(rect.left + rect.width + air, 2, screen.width - 2);
  return { top, left, width: right - left, height: bottom - top };
};

/** Below the target when it fits, else above, else beside it, else at the bottom of the screen. Never off the screen. */
export const placeCard = (
  target: Box,
  card: { width: number; height: number },
  screen: { width: number; height: number },
): { top: number; left: number } => {
  const below = target.top + target.height + MARGIN;
  const above = target.top - MARGIN - card.height;
  const lowest = screen.height - card.height - MARGIN;
  const beside = target.left + target.width + MARGIN;
  if (below > lowest && above < MARGIN && beside + card.width + MARGIN <= screen.width) {
    return { top: between(target.top, MARGIN, Math.max(MARGIN, lowest)), left: beside };
  }
  const top = below <= lowest ? below : above >= MARGIN ? above : lowest;
  return {
    top: Math.max(MARGIN, top),
    left: between(target.left, MARGIN, Math.max(MARGIN, screen.width - card.width - MARGIN)),
  };
};
