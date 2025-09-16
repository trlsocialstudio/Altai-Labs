import React, { useState, useRef } from 'react';
import { Theme } from '../types';
import { useOnClickOutside } from '../hooks/useOnClickOutside';
import { MenuIcon, CloseIcon, SunIcon, MoonIcon, GridViewIcon, CubeIcon, SparklesIcon, HomeIcon } from './icons/Icons';

interface HeaderMenuProps {
  theme: Theme;
  setTheme: (theme: Theme) => void;
  viewMode: '3d' | '2d';
  toggleViewMode: () => void;
  onOpenUsageGuide: () => void;
  isAnyPanelOpen: boolean;
  onGoHome: () => void;
}

export const HeaderMenu: React.FC<HeaderMenuProps> = ({ 
    theme, setTheme, viewMode, toggleViewMode, onOpenUsageGuide, isAnyPanelOpen, onGoHome
}) => {
  const [isOpen, setIsOpen] = useState(false);
  const menuRef = useRef<HTMLDivElement>(null);

  useOnClickOutside(menuRef, () => setIsOpen(false));

  const toggleTheme = () => {
    setTheme(theme === 'light' ? 'dark' : 'light');
  };
  
  const menuButtonClass = "p-2 rounded-full bg-gray-50/70 dark:bg-zinc-900/70 backdrop-blur-md border border-white/20 dark:border-gray-700/50 text-gray-700 dark:text-gray-300 hover:bg-gray-200/80 dark:hover:bg-zinc-800/80 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-brand-primary dark:focus:ring-offset-brand-dark transition-colors";

  const menuItemClass = "p-2.5 text-gray-700 dark:text-gray-200 rounded-lg hover:bg-gray-200/70 dark:hover:bg-gray-700 transition-colors focus:outline-none focus:ring-2 focus:ring-brand-primary";

  return (
    <div ref={menuRef} className={`absolute top-4 right-4 transition-all duration-300 ${isAnyPanelOpen ? 'z-10' : 'z-30'}`}>
        <button
            onClick={() => setIsOpen(!isOpen)}
            aria-label="Open menu"
            aria-expanded={isOpen}
            className={menuButtonClass}
        >
            {isOpen ? <CloseIcon className="w-6 h-6" /> : <MenuIcon className="w-6 h-6" />}
        </button>

        {isOpen && (
            <div className="absolute top-14 right-0 w-auto origin-top-right bg-gray-50/90 dark:bg-zinc-900/90 backdrop-blur-2xl rounded-xl shadow-2xl border border-white/20 dark:border-gray-700/50 p-2 animate-fade-in"
                 role="menu"
                 aria-orientation="vertical"
            >
                <div className="flex flex-col gap-1">
                    <button
                        onClick={() => { onGoHome(); setIsOpen(false); }}
                        role="menuitem"
                        title="Go to Home Screen"
                        className={menuItemClass}
                    >
                        <HomeIcon className="w-5 h-5" />
                    </button>
                    <button
                        onClick={() => { onOpenUsageGuide(); setIsOpen(false); }}
                        role="menuitem"
                        title="Palette Usage Guide"
                        className={menuItemClass}
                    >
                        <SparklesIcon className="w-5 h-5" />
                    </button>
                    <button
                        onClick={toggleTheme}
                        role="menuitem"
                        title={`Switch to ${theme === 'light' ? 'Dark' : 'Light'} Mode`}
                        className={menuItemClass}
                    >
                        {theme === 'light' ? <MoonIcon className="w-5 h-5" /> : <SunIcon className="w-5 h-5" />}
                    </button>
                    <button
                        onClick={() => { toggleViewMode(); setIsOpen(false); }}
                        role="menuitem"
                        title={`Switch to ${viewMode === '3d' ? '2D' : '3D'} View`}
                        className={menuItemClass}
                    >
                        {viewMode === '3d' ? <GridViewIcon className="w-5 h-5" /> : <CubeIcon className="w-5 h-5" />}
                    </button>
                </div>
            </div>
        )}
    </div>
  );
};