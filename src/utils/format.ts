type MetaPart = string | number | null | undefined | false;

/** Joins the non-empty parts with " · ", so missing data never leaves "0" or a stray dot. */
export const joinMeta = (...parts: MetaPart[]): string =>
  parts
    .filter((p) => p !== null && p !== undefined && p !== false && p !== 0 && String(p).trim() !== '')
    .join(' · ');

/** "2 mins", "1 hr 5 mins"; empty when the length is unknown. */
export const formatTotalDuration = (totalSec: number): string => {
  if (!totalSec || totalSec <= 0) return '';
  const mins = Math.round(totalSec / 60);
  if (mins < 60) return `${Math.max(mins, 1)} min${mins === 1 ? '' : 's'}`;
  const hrs = Math.floor(mins / 60);
  const rest = mins % 60;
  return rest ? `${hrs} hr ${rest} min${rest === 1 ? '' : 's'}` : `${hrs} hr`;
};
