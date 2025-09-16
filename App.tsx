import React, { useState, useEffect, useCallback, useRef } from 'react';
import { Scene } from './components/Scene';
import { ColorDetailPanel } from './components/ColorDetailPanel';
import { ControlPanel } from './components/ControlPanel';
import { HeaderMenu } from './components/HeaderMenu';
import { Palette, ColorInfo, Theme, PaletteType } from './types';
import { generatePalette } from './services/geminiService';
import { hexToRgb, rgbToHsl, getContrastRatio } from './utils/colorUtils';
import { useWindowSize } from './hooks/useWindowSize';
import { PaletteView } from './components/PaletteView';
import { UsageGuidePanel } from './components/UsageGuidePanel';
import { LandingPage } from './components/LandingPage';

const initialPaletteData = [
    { hex: '#6366f1', name: 'Mystic Indigo' },
    { hex: '#a855f7', name: 'Cosmic Orchid' },
    { hex: '#ec4899', name: 'Nebula Pink' },
    { hex: '#f97316', name: 'Solar Flare Orange' },
    { hex: '#facc15', name: 'Starlight Yellow' },
];

const randomPrompts = [
    "A quiet zen garden in Kyoto",
    "Cyberpunk city skyline at night",
    "Vintage 1970s sci-fi book cover",
    "Autumn forest during golden hour",
    "A bustling spice market in Marrakesh",
    "Deep sea bioluminescent creatures",
    "Italian gelato shop on a summer day",
    "Art deco hotel lobby",
    "Nordic winter landscape",
    "Retro 8-bit video game"
];


const createFullPalette = (paletteData: {hex: string, name: string}[]): Palette => {
    return paletteData.map(({hex, name}) => {
        const rgbColor = hexToRgb(hex);
        if(!rgbColor) throw new Error(`Invalid hex color: ${hex}`);
        const hslColor = rgbToHsl(rgbColor.r, rgbColor.g, rgbColor.b);
        const white = { r: 255, g: 255, b: 255 };
        const black = { r: 0, g: 0, b: 0 };
        return {
            hex,
            name,
            rgb: `rgb(${rgbColor.r}, ${rgbColor.g}, ${rgbColor.b})`,
            hsl: `hsl(${hslColor.h}, ${hslColor.s}%, ${hslColor.l}%)`,
            contrastOnWhite: getContrastRatio(rgbColor, white),
            contrastOnBlack: getContrastRatio(rgbColor, black),
        }
    });
};

const App: React.FC = () => {
  const [isAppEntered, setIsAppEntered] = useState(false);
  const [theme, setTheme] = useState<Theme>('light');
  const [viewMode, setViewMode] = useState<'3d' | '2d'>('3d');
  const [palette, setPalette] = useState<Palette>(createFullPalette(initialPaletteData));
  const [selectedColor, setSelectedColor] = useState<ColorInfo | null>(null);
  const [isPanelOpen, setIsPanelOpen] = useState(false);
  const [isUsageGuideOpen, setIsUsageGuideOpen] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [isSceneReady, setIsSceneReady] = useState(false);
  const [colorCount, setColorCount] = useState<number>(5);
  const [paletteType, setPaletteType] = useState<PaletteType>('Harmonious');
  
  const closePanelTimeoutRef = useRef<number | null>(null);


  const { width } = useWindowSize();
  const isMobile = width < 768; // Tailwind's `md` breakpoint

  // Set the theme class on the root <html> element
  useEffect(() => {
    const root = window.document.documentElement;
    if (theme === 'dark') {
      root.classList.add('dark');
    } else {
      root.classList.remove('dark');
    }
  }, [theme]);

  // Effect for smooth theme transition on the 3D scene
  useEffect(() => {
    setIsSceneReady(false);
    const timer = setTimeout(() => setIsSceneReady(true), 10);
    return () => clearTimeout(timer);
  }, [theme]);
  
  const handleSelectColor = (color: ColorInfo) => {
    if (closePanelTimeoutRef.current) {
        clearTimeout(closePanelTimeoutRef.current);
        closePanelTimeoutRef.current = null;
    }
    setSelectedColor(color);
    setIsPanelOpen(true);
    setIsUsageGuideOpen(false);
  };
  
  const handleClosePanel = () => {
    setIsPanelOpen(false);
    // Wait for animation to complete before clearing the selected color
    closePanelTimeoutRef.current = window.setTimeout(() => {
      setSelectedColor(null);
      closePanelTimeoutRef.current = null;
    }, 500); // Should match animation duration
  };

  const handleOpenUsageGuide = () => {
    if (isPanelOpen) handleClosePanel();
    setIsUsageGuideOpen(true);
  };

  const handleCloseUsageGuide = () => {
      setIsUsageGuideOpen(false);
  };
  
  const handleGoHome = () => {
    setIsAppEntered(false);
  };

  const handleNavigatePalette = useCallback((direction: 'next' | 'prev') => {
    if (!selectedColor) return;

    const currentIndex = palette.findIndex(c => c.hex === selectedColor.hex);
    if (currentIndex === -1) return;

    let nextIndex;
    if (direction === 'next') {
        nextIndex = (currentIndex + 1) % palette.length;
    } else { // 'prev'
        nextIndex = (currentIndex - 1 + palette.length) % palette.length;
    }
    setSelectedColor(palette[nextIndex]);
  }, [palette, selectedColor]);

  const handleGeneratePalette = useCallback(async (prompt: string, count: number, type: PaletteType) => {
    setIsLoading(true);
    setError(null);
    if(isPanelOpen) handleClosePanel();
    if(isUsageGuideOpen) handleCloseUsageGuide();
    
    try {
      const newPalette = await generatePalette(prompt, count, type);
      setPalette(newPalette);
    } catch (err: any) {
      setError(err.message || 'An unknown error occurred.');
      setTimeout(() => setError(null), 5000);
    } finally {
      setIsLoading(false);
    }
  }, [isPanelOpen, isUsageGuideOpen]);

  const handleRandomGenerate = useCallback(() => {
    const randomPrompt = randomPrompts[Math.floor(Math.random() * randomPrompts.length)];
    handleGeneratePalette(randomPrompt, colorCount, paletteType);
  }, [colorCount, paletteType, handleGeneratePalette]);
  
  const toggleViewMode = () => {
      setViewMode(prev => prev === '3d' ? '2d' : '3d');
      if (isPanelOpen) handleClosePanel();
      if (isUsageGuideOpen) handleCloseUsageGuide();
  };

  const headerClasses = theme === 'light' 
    ? 'bg-clip-text text-transparent bg-gradient-to-r from-brand-primary-darker to-brand-secondary-darker'
    : 'text-white';

  if (!isAppEntered) {
    return <LandingPage onEnter={() => setIsAppEntered(true)} />;
  }

  return (
    <main className={`relative w-screen h-screen overflow-hidden transition-colors duration-500 text-gray-900 dark:text-white bg-brand-light dark:bg-brand-dark`}>
      <HeaderMenu 
        theme={theme}
        setTheme={setTheme}
        viewMode={viewMode}
        toggleViewMode={toggleViewMode}
        onOpenUsageGuide={handleOpenUsageGuide}
        isAnyPanelOpen={isPanelOpen || isUsageGuideOpen}
        onGoHome={handleGoHome}
      />
      
      <div className="absolute top-4 left-4 z-30 flex items-baseline space-x-2">
        <h1 className={`text-2xl font-bold tracking-tighter ${headerClasses}`}>ChromaCrystal</h1>
        <span className="text-xs text-gray-500 dark:text-gray-400 font-medium">by Altai Labs</span>
      </div>
      
      <div className="w-full h-full">
        {viewMode === '3d' ? (
            <div className={`w-full h-full transition-opacity duration-500 ${isSceneReady ? 'opacity-100' : 'opacity-0'}`}>
                <Scene 
                  palette={palette}
                  selectedColor={selectedColor}
                  onSelectColor={handleSelectColor}
                  theme={theme}
                  isMobile={isMobile}
                  isPanelOpen={isPanelOpen}
                />
            </div>
        ) : (
            <PaletteView palette={palette} onSelectColor={handleSelectColor} />
        )}
      </div>
      
      <ColorDetailPanel 
          selectedColor={selectedColor} 
          isVisible={isPanelOpen} 
          onClose={handleClosePanel}
          isMobile={isMobile}
          palette={palette}
          onNavigate={handleNavigatePalette}
      />

      <UsageGuidePanel 
        palette={palette}
        isVisible={isUsageGuideOpen}
        onClose={handleCloseUsageGuide}
        isMobile={isMobile}
      />
      
      <ControlPanel 
          onGenerate={handleGeneratePalette}
          onRandomGenerate={handleRandomGenerate}
          isLoading={isLoading}
          palette={palette}
          isVisible={!isPanelOpen && !isUsageGuideOpen}
          isMobile={isMobile}
          colorCount={colorCount}
          setColorCount={setColorCount}
          paletteType={paletteType}
          setPaletteType={setPaletteType}
      />

      {error && (
        <div className="absolute top-20 left-1/2 -translate-x-1/2 bg-red-100 border border-red-400 text-red-700 px-4 py-3 rounded-md shadow-lg z-40 transition-colors duration-500" role="alert">
          <strong className="font-bold">Error: </strong>
          <span className="block sm:inline">{error}</span>
        </div>
      )}
    </main>
  );
};

export default App;