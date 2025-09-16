
export interface ColorInfo {
  hex: string;
  name: string;
  rgb: string;
  hsl: string;
  contrastOnWhite: string;
  contrastOnBlack: string;
}

export type Palette = ColorInfo[];

export type Theme = 'light' | 'dark';

export type PaletteType = 'Harmonious' | 'Monochromatic' | 'Analogous' | 'Complementary' | 'Triadic' | 'Tetradic';
