import React from 'react';
import { Palette, ColorInfo } from '../types';

interface PaletteViewProps {
  palette: Palette;
  onSelectColor: (color: ColorInfo) => void;
}

interface ColorStripProps {
  colorInfo: ColorInfo;
  onSelectColor: (color: ColorInfo) => void;
}

const ColorStrip: React.FC<ColorStripProps> = ({ colorInfo, onSelectColor }) => {
  return (
    <button
      onClick={() => onSelectColor(colorInfo)}
      style={{ backgroundColor: colorInfo.hex }}
      className="relative flex-1 h-full focus:outline-none transition-all duration-300 ease-in-out focus:ring-4 focus:ring-offset-0 focus:z-10 focus:ring-white/80"
      aria-label={`View details for color ${colorInfo.name} (${colorInfo.hex})`}
    >
    </button>
  );
};


export const PaletteView: React.FC<PaletteViewProps> = ({ palette, onSelectColor }) => {
  return (
    <div className="flex w-screen h-screen">
      {palette.map((color, index) => (
        <ColorStrip key={`${color.hex}-${index}`} colorInfo={color} onSelectColor={onSelectColor} />
      ))}
    </div>
  );
};
