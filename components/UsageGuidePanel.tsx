import React, { useState, useRef } from 'react';
import { Palette } from '../types';
import { useOnClickOutside } from '../hooks/useOnClickOutside';
import { generateUsageGuide, translateText } from '../services/geminiService';
import { CloseIcon, SparklesIcon, TranslateIcon } from './icons/Icons';

interface UsageGuidePanelProps {
  palette: Palette;
  isVisible: boolean;
  onClose: () => void;
  isMobile: boolean;
}

const useCases = [
    'Website / Landing Page',
    'Social Media Graphics',
    'Corporate Identity / Branding',
    'Packaging Design',
    'Printed Materials (Brochures, Posters)',
    'Mobile App UI',
    'Presentation Slides'
];

export const UsageGuidePanel: React.FC<UsageGuidePanelProps> = ({ palette, isVisible, onClose, isMobile }) => {
  const panelRef = useRef<HTMLDivElement>(null);
  const [industry, setIndustry] = useState('');
  const [useCase, setUseCase] = useState(useCases[0]);
  const [guide, setGuide] = useState<string | null>(null);
  const [translatedGuide, setTranslatedGuide] = useState<string | null>(null);
  const [displayLanguage, setDisplayLanguage] = useState<'original' | 'translated'>('original');
  const [isLoading, setIsLoading] = useState(false);
  const [isTranslating, setIsTranslating] = useState(false);
  const [error, setError] = useState<string | null>(null);
  
  useOnClickOutside(panelRef, () => {
    if (isVisible) {
      onClose();
    }
  });

  const handleGenerate = async () => {
    if (!industry.trim()) {
      setError('Please specify an industry.');
      return;
    }
    setIsLoading(true);
    setError(null);
    setGuide(null);
    setTranslatedGuide(null);
    setDisplayLanguage('original');

    try {
      const result = await generateUsageGuide(palette, industry, useCase);
      setGuide(result);
    } catch (err: any) {
      setError(err.message || 'An unknown error occurred.');
    } finally {
      setIsLoading(false);
    }
  };

  const handleTranslate = async () => {
    if (!guide) return;
    
    const targetLang = displayLanguage === 'original' ? 'Turkish' : 'English';
    const textToDisplay = displayLanguage === 'original' ? 'translated' : 'original';

    if (textToDisplay === 'translated' && translatedGuide) {
        setDisplayLanguage('translated');
        return;
    }
    
    // Always translate from original English guide for better accuracy
    if (textToDisplay === 'translated') {
        setIsTranslating(true);
        setError(null);
        try {
            const result = await translateText(guide, 'Turkish');
            setTranslatedGuide(result);
            setDisplayLanguage('translated');
        } catch (err: any) {
            setError(err.message || 'Translation failed.');
        } finally {
            setIsTranslating(false);
        }
    } else { // Switch back to original
        setDisplayLanguage('original');
    }
  };

  const createMarkup = (markdown: string | null) => {
    if (!markdown) return { __html: '' };
    const html = markdown
      .split('\n')
      .map(line => line.trim())
      .filter(line => line.startsWith('* '))
      .map(line => {
        let content = line.substring(2);
        content = content.replace(/\*\*(.*?)\*\*/g, '<strong>$1</strong>');
        return `<li>${content}</li>`;
      })
      .join('');
    return { __html: `<ul>${html}</ul>` };
  };

  if (!isVisible) return null;
  
  const animationClass = isVisible 
    ? (isMobile ? 'animate-slide-in-bottom' : 'animate-slide-in') 
    : (isMobile ? 'animate-slide-out-bottom' : 'animate-slide-out');

  const mobileClasses = 'inset-x-4 bottom-4 rounded-2xl max-h-[85vh] p-6';
  const desktopClasses = 'inset-y-4 right-4 w-full max-w-md rounded-2xl p-6';
  const baseClasses = 'absolute z-20 bg-gray-50/90 dark:bg-zinc-900/90 backdrop-blur-xl border border-gray-200 dark:border-gray-700/50 shadow-2xl flex flex-col';

  return (
    <div ref={panelRef} className={`${baseClasses} ${isMobile ? mobileClasses : desktopClasses} ${animationClass} transition-colors duration-500`}>
       <div className="flex items-center justify-between mb-4 flex-shrink-0">
        <h2 className="text-2xl font-bold text-gray-900 dark:text-white">Palette Usage Guide</h2>
        <button onClick={onClose} aria-label="Close panel" className="p-1 text-gray-500 hover:text-gray-900 dark:hover:text-white rounded-full">
            <CloseIcon className="w-6 h-6" />
        </button>
      </div>

      <div className="flex-grow overflow-y-auto pr-2 -mr-2">
        <p className="text-gray-600 dark:text-gray-400 mb-6 text-sm">Get AI-powered recommendations on how to apply this palette effectively for your specific needs.</p>
        
        <div className="space-y-4 mb-6">
            <div>
                <label htmlFor="industry" className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">Industry / Sector</label>
                <input 
                    type="text"
                    id="industry"
                    value={industry}
                    onChange={(e) => setIndustry(e.target.value)}
                    placeholder="e.g., 'Tech Startup', 'Fashion', 'Cafe'"
                    className="w-full bg-gray-100/50 dark:bg-gray-800/50 border border-gray-300/50 dark:border-gray-600/50 rounded-lg py-2 px-3 focus:ring-2 focus:ring-brand-primary focus:outline-none text-gray-900 dark:text-white"
                />
            </div>
            <div>
                <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">Usage Context</label>
                <div className="flex flex-wrap gap-2">
                    {useCases.map(uc => (
                        <button
                            key={uc}
                            onClick={() => setUseCase(uc)}
                            className={`px-3 py-1.5 text-xs font-medium rounded-full transition-colors duration-200 ${
                                useCase === uc 
                                ? 'bg-brand-primary text-white shadow' 
                                : 'bg-gray-200/50 dark:bg-gray-700/50 hover:bg-gray-300/50 dark:hover:bg-gray-600/50 text-gray-700 dark:text-gray-300'
                            }`}
                        >
                            {uc}
                        </button>
                    ))}
                </div>
            </div>
        </div>

        <button
            onClick={handleGenerate}
            disabled={isLoading || !industry.trim()}
            className="w-full bg-gradient-to-r from-brand-primary to-brand-secondary text-white font-semibold px-4 py-2.5 rounded-lg hover:opacity-90 transition-opacity disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center gap-2 border border-white/20"
        >
          {isLoading ? (
            <>
                <svg className="animate-spin h-5 w-5 text-white" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
                  <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                  <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
                </svg>
                <span>Generating...</span>
            </>
          ) : (
            <>
                <SparklesIcon className="w-5 h-5" />
                <span>Generate Guide</span>
            </>
          )}
        </button>

        {error && <p className="text-red-500 text-sm mt-3 text-center">{error}</p>}
        
        {guide && (
            <div className="mt-6 pt-6 border-t border-gray-200 dark:border-gray-700">
                <div className="flex items-center justify-between mb-3">
                    <h3 className="text-xl font-bold text-gray-900 dark:text-white">Your AI Guide</h3>
                    <button 
                        onClick={handleTranslate} 
                        disabled={isTranslating}
                        title={displayLanguage === 'original' ? 'Translate to Turkish' : 'Translate to English'}
                        className="p-2 rounded-full hover:bg-black/5 dark:hover:bg-white/5 text-gray-600 dark:text-gray-300 transition-colors disabled:opacity-50 disabled:cursor-wait"
                    >
                        {isTranslating ? (
                           <svg className="animate-spin h-5 w-5" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
                             <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                             <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
                           </svg>
                        ) : (
                           <TranslateIcon className="w-5 h-5" />
                        )}
                    </button>
                </div>
                <div 
                    className="prose prose-sm dark:prose-invert text-gray-700 dark:text-gray-300 prose-headings:font-semibold prose-headings:dark:text-gray-100 prose-strong:dark:text-gray-100 prose-ul:pl-1 prose-li:my-1"
                    dangerouslySetInnerHTML={createMarkup(displayLanguage === 'original' ? guide : translatedGuide)}
                />
            </div>
        )}
      </div>
    </div>
  );
};