import React, { useState } from 'react';
import { Palette, PaletteType } from '../types';
import { WandIcon, PlusIcon, MinusIcon } from './icons/Icons';

interface ControlPanelProps {
  onGenerate: (prompt: string, count: number, type: PaletteType) => void;
  onRandomGenerate: () => void;
  isLoading: boolean;
  palette: Palette;
  isVisible: boolean;
  isMobile: boolean;
  colorCount: number;
  setColorCount: (count: number | ((c: number) => number)) => void;
  paletteType: PaletteType;
  setPaletteType: (type: PaletteType) => void;
}

const paletteTypes: PaletteType[] = ['Harmonious', 'Monochromatic', 'Analogous', 'Complementary', 'Triadic', 'Tetradic'];

export const ControlPanel: React.FC<ControlPanelProps> = ({ 
  onGenerate, onRandomGenerate, isLoading, palette, isVisible, isMobile,
  colorCount, setColorCount, paletteType, setPaletteType 
}) => {
  const [prompt, setPrompt] = useState('');
  const [isDropdownOpen, setIsDropdownOpen] = useState(false);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (prompt.trim()) {
      onGenerate(prompt, colorCount, paletteType);
    }
  };
  
  const downloadFile = (content: string, fileName: string, contentType: string) => {
    const blob = new Blob([content], { type: contentType });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = fileName;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
  };
  
  const exportJSON = () => {
      const jsonContent = JSON.stringify(palette, null, 2);
      downloadFile(jsonContent, 'palette.json', 'application/json');
  };

  const exportCSS = () => {
    const cssContent = `:root {\n${palette.map((c, i) => `  --color-${i + 1}-${c.name.toLowerCase().replace(/\s+/g, '-')}: ${c.hex};`).join('\n')}\n}`;
    downloadFile(cssContent, 'palette.css', 'text/css');
  };
  
  const exportPNG = () => {
    const canvas = document.createElement('canvas');
    const colorWidth = 100;
    canvas.width = palette.length * colorWidth;
    canvas.height = 100;
    const ctx = canvas.getContext('2d');
    if (ctx) {
      palette.forEach((color, index) => {
        ctx.fillStyle = color.hex;
        ctx.fillRect(index * colorWidth, 0, colorWidth, 100);
      });
      const dataUrl = canvas.toDataURL('image/png');
      const a = document.createElement('a');
      a.href = dataUrl;
      a.download = 'palette.png';
      document.body.appendChild(a);
      a.click();
      document.body.removeChild(a);
    }
  };

  const animationClass = isVisible ? 'animate-fade-in' : 'animate-fadeOut pointer-events-none';
  const hideOnDropdownClass = !isMobile && isDropdownOpen 
    ? 'opacity-0 transform -translate-y-2 pointer-events-none' 
    : 'opacity-100 transform translate-y-0';

  return (
    <div className={`absolute bottom-4 inset-x-0 p-2 z-10 ${animationClass}`}>
      <div className="bg-gray-50/80 dark:bg-zinc-900/80 backdrop-blur-2xl rounded-2xl shadow-2xl p-4 border border-gray-200 dark:border-gray-700/50 transition-colors duration-500 max-w-2xl mx-auto">
        
        <div className={`transition-all duration-300 ease-in-out ${hideOnDropdownClass}`}>
          <form onSubmit={handleSubmit} className="flex items-center space-x-2">
            <div className="relative flex-grow">
              <input
                type="text"
                value={prompt}
                placeholder="e.g., 'Moroccan spice market'"
                onChange={(e) => setPrompt(e.target.value)}
                className="w-full bg-gray-100/50 dark:bg-gray-900/50 border border-gray-300/50 dark:border-gray-600/50 rounded-lg py-2 pl-4 pr-4 focus:ring-2 focus:ring-brand-primary focus:outline-none text-gray-900 dark:text-white backdrop-blur-sm"
                disabled={isLoading}
              />
            </div>
            <button
              type="submit"
              disabled={isLoading || !prompt.trim()}
              className="bg-gradient-to-r from-brand-primary/90 to-brand-secondary/90 text-white font-semibold px-4 py-2 rounded-lg hover:opacity-90 transition-opacity disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center min-w-[100px] border border-white/20 backdrop-blur-md"
            >
              {isLoading ? (
                <svg className="animate-spin h-5 w-5 text-white" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
                  <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                  <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
                </svg>
              ) : (
                'Generate'
              )}
            </button>
            <button
              type="button"
              onClick={onRandomGenerate}
              disabled={isLoading}
              aria-label="Generate Random Palette"
              title="Generate Random Palette"
              className="p-2 bg-gray-200/50 dark:bg-zinc-800/50 rounded-lg hover:bg-gray-300/70 dark:hover:bg-zinc-700/70 backdrop-blur-md border border-white/20 dark:border-gray-700/50 transition-colors disabled:opacity-50"
            >
              <WandIcon className="w-5 h-5 text-gray-700 dark:text-gray-200" />
            </button>
          </form>
          
          <div className="flex items-center justify-center space-x-3 mt-4">
              <button onClick={exportJSON} className="text-xs font-medium text-gray-700 dark:text-gray-300 hover:bg-gray-200/60 dark:hover:bg-white/10 px-3 py-1.5 rounded-lg transition-colors">Export JSON</button>
              <span className="text-gray-400 dark:text-gray-600">|</span>
              <button onClick={exportPNG} className="text-xs font-medium text-gray-700 dark:text-gray-300 hover:bg-gray-200/60 dark:hover:bg-white/10 px-3 py-1.5 rounded-lg transition-colors">Export PNG</button>
              <span className="text-gray-400 dark:text-gray-600">|</span>
              <button onClick={exportCSS} className="text-xs font-medium text-gray-700 dark:text-gray-300 hover:bg-gray-200/60 dark:hover:bg-white/10 px-3 py-1.5 rounded-lg transition-colors">Export CSS</button>
          </div>
        </div>
        
        <div className="flex flex-row items-center justify-center gap-x-4 sm:gap-x-6 mt-4 text-sm">
            <div className="flex items-center gap-3">
                <label htmlFor="color-count-display" className="font-medium text-gray-700 dark:text-gray-300">Colors:</label>
                <div className="flex items-center gap-2 p-1 rounded-lg bg-gray-200/40 dark:bg-zinc-800/40">
                    <button type="button" onClick={() => setColorCount(c => Math.max(3, c - 1))} disabled={colorCount <= 3} className="w-6 h-6 flex items-center justify-center rounded-md bg-white/60 dark:bg-white/10 hover:bg-white/90 dark:hover:bg-white/20 disabled:opacity-30 disabled:cursor-not-allowed transition-colors text-gray-800 dark:text-gray-200"><MinusIcon className="w-4 h-4" /></button>
                    <span id="color-count-display" className="w-6 text-center font-semibold text-gray-800 dark:text-gray-200" aria-live="polite">{colorCount}</span>
                    <button type="button" onClick={() => setColorCount(c => Math.min(8, c + 1))} disabled={colorCount >= 8} className="w-6 h-6 flex items-center justify-center rounded-md bg-white/60 dark:bg-white/10 hover:bg-white/90 dark:hover:bg-white/20 disabled:opacity-30 disabled:cursor-not-allowed transition-colors text-gray-800 dark:text-gray-200"><PlusIcon className="w-4 h-4" /></button>
                </div>
            </div>
             <div className="flex items-center gap-2">
                <label htmlFor="palette-type" className="font-medium text-gray-700 dark:text-gray-300">Harmony:</label>
                <select 
                    id="palette-type"
                    value={paletteType}
                    onFocus={() => setIsDropdownOpen(true)}
                    onBlur={() => setIsDropdownOpen(false)}
                    onChange={e => setPaletteType(e.target.value as PaletteType)}
                    className="bg-gray-200/50 dark:bg-gray-900/50 border border-white/20 dark:border-gray-700/50 rounded-md py-1 px-2 pr-8 focus:ring-1 focus:ring-brand-primary focus:outline-none backdrop-blur-md appearance-none text-gray-800 dark:text-gray-200"
                >
                    {paletteTypes.map(type => <option key={type} value={type} className="bg-white dark:bg-gray-800">{type}</option>)}
                </select>
            </div>
        </div>
      </div>
    </div>
  );
};