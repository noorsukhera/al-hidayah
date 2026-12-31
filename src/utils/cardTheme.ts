export const CARD_COLOR_TONES = [
  'card-emerald',
  'card-teal',
  'card-sapphire',
  'card-burgundy',
  'card-amber',
] as const;

export const CARD_MOTIFS = [
  'motif-rub-el-hizb',
  'motif-arabesque',
  'motif-rosette',
  'motif-mihrab',
  'motif-mashrabiya',
  'motif-muqarnas',
  'motif-kufic',
  'motif-trellis',
  'motif-girih',
] as const;

export type CardPatternTone = (typeof CARD_COLOR_TONES)[number];
export type CardMotif = (typeof CARD_MOTIFS)[number];

/**
 * Combines 5 jewel tones with 9 coprime Islamic geometric SVG patterns
 * so adjacent cards differ in both background hue and architectural motif
 * (45 unique combinations before any pair repeats).
 */
export function getPatternCardClass(index: number): string {
  const safe = Math.abs(index);
  const tone = CARD_COLOR_TONES[safe % CARD_COLOR_TONES.length];
  const motif = CARD_MOTIFS[safe % CARD_MOTIFS.length];
  return `${tone} ${motif}`;
}

export function getCardMotifClass(index: number): CardMotif {
  return CARD_MOTIFS[Math.abs(index) % CARD_MOTIFS.length];
}
