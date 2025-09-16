import React, { useRef } from 'react';
import { ColorInfo, Palette } from '../types';
import { useCopyToClipboard } from '../hooks/useCopyToClipboard';
import { CheckIcon, CopyIcon, CloseIcon, ChevronLeftIcon, ChevronRightIcon } from './icons/Icons';
import { useOnClickOutside } from '../hooks/useOnClickOutside';

interface ColorDetailPanelProps {
  selectedColor: ColorInfo | null;
  isVisible: boolean;
  onClose: () => void;
  isMobile: boolean;
  palette: Palette;
  onNavigate: (direction: 'next' | 'prev') => void;
}

const ColorValue: React.FC<{ label: string; value: string }> = ({ label, value }) => {
  const [isCopied, copy] = useCopyToClipboard();
  return (
    <div className="flex items-center justify-between text-sm">
      <span className="font-semibold text-gray-600 dark:text-gray-300">{label}</span>
      <div className="flex items-center space-x-2">
        <span className="text-gray-800 dark:text-gray-100 font-mono">{value}</span>
        <button 
          onClick={() => copy(value)}
          aria-label={`Copy ${label}`}
          className="p-1 text-gray-500 hover:text-brand-primary dark:hover:text-brand-secondary rounded-md focus:outline-none focus:ring-2 focus:ring-brand-primary hover:bg-gray-200/60 dark:hover:bg-white/10 transition-colors"
        >
          {isCopied ? <CheckIcon className="w-4 h-4 text-green-500" /> : <CopyIcon className="w-4 h-4" />}
        </button>
      </div>
    </div>
  );
};

const ContrastInfo: React.FC<{ value: string; label: string }> = ({ value, label }) => {
  const rating = parseFloat(value) >= 4.5 ? 'Pass' : 'Fail';
  const ratingColor = rating === 'Pass' ? 'text-green-500' : 'text-red-500';
  return (
     <div className="flex items-center justify-between text-sm">
        <span className="font-semibold text-gray-600 dark:text-gray-300">{label}</span>
        <div className="flex items-center space-x-2">
            <span>{value}</span>
            <span className={`font-bold ${ratingColor}`}>{rating}</span>
        </div>
     </div>
  );
};


export const ColorDetailPanel: React.FC<ColorDetailPanelProps> = ({ selectedColor, isVisible, onClose, isMobile, palette, onNavigate }) => {
  const panelRef = useRef<HTMLDivElement>(null);
  
  useOnClickOutside(panelRef, () => {
    if (isVisible) {
      onClose();
    }
  });

  if (!selectedColor) return null;
  
  const animationClass = isVisible 
    ? (isMobile ? 'animate-slide-in-bottom' : 'animate-slide-in') 
    : (isMobile ? 'animate-slide-out-bottom' : 'animate-slide-out');

  const mobileClasses = 'inset-x-4 bottom-4 rounded-2xl max-h-[55vh] p-6';
  const desktopClasses = 'inset-y-4 right-4 w-full max-w-sm rounded-2xl p-6';
  const baseClasses = 'absolute z-20 bg-gray-50/90 dark:bg-zinc-900/90 backdrop-blur-xl border border-gray-200 dark:border-gray-700/50 shadow-2xl flex flex-col overflow-y-auto';

  return (
    <div ref={panelRef} className={`${baseClasses} ${isMobile ? mobileClasses : desktopClasses} ${animationClass} transition-colors duration-500`}>
       <div className="flex items-center justify-between mb-6">
        <h2 className="text-2xl font-bold text-gray-900 dark:text-white">Color Details</h2>
        <button onClick={onClose} aria-label="Close panel" className="p-1 text-gray-500 hover:text-gray-900 dark:hover:text-white rounded-full transition-colors focus:outline-none focus:ring-2 focus:ring-brand-primary">
            <CloseIcon className="w-6 h-6" />
        </button>
      </div>

      <div className="flex-grow">
        <div className="relative mb-4">
          <div className="w-full h-32 rounded-lg" style={{ backgroundColor: selectedColor.hex }}></div>
          <button
            onClick={() => onNavigate('prev')}
            aria-label="Previous color"
            className="absolute top-1/2 left-2 -translate-y-1/2 p-2 rounded-full bg-black/30 backdrop-blur-sm text-white/80 hover:bg-black/50 transition-all focus:outline-none focus:ring-2 focus:ring-white/80 border border-white/20"
          >
            <ChevronLeftIcon className="w-6 h-6" />
          </button>
          <button
            onClick={() => onNavigate('next')}
            aria-label="Next color"
            className="absolute top-1/2 right-2 -translate-y-1/2 p-2 rounded-full bg-black/30 backdrop-blur-sm text-white/80 hover:bg-black/50 transition-all focus:outline-none focus:ring-2 focus:ring-white/80 border border-white/20"
          >
            <ChevronRightIcon className="w-6 h-6" />
          </button>
        </div>
        <h3 className="text-xl font-semibold mb-1 text-gray-900 dark:text-white">{selectedColor.name}</h3>
        <p className="text-gray-500 dark:text-gray-400 mb-6">Details for the selected color crystal.</p>

        <div className="space-y-3">
          <ColorValue label="HEX" value={selectedColor.hex} />
          <ColorValue label="RGB" value={selectedColor.rgb} />
          <ColorValue label="HSL" value={selectedColor.hsl} />
        </div>

        <hr className="my-6 border-gray-200 dark:border-gray-700" />
        
        <div>
            <h4 className="font-semibold mb-3 text-gray-800 dark:text-gray-200">WCAG Contrast</h4>
            <div className="space-y-3">
                <ContrastInfo value={selectedColor.contrastOnWhite} label="vs White text" />
                <ContrastInfo value={selectedColor.contrastOnBlack} label="vs Black text" />
            </div>
        </div>
      </div>
    </div>
  );
};