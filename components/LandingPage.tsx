import React from 'react';

interface LandingPageProps {
  onEnter: () => void;
}

export const LandingPage: React.FC<LandingPageProps> = ({ onEnter }) => {
  return (
    <main className="w-screen h-screen flex flex-col items-center justify-center bg-brand-light dark:bg-brand-dark bg-dotted-pattern-light dark:bg-dotted-pattern-dark bg-16 text-gray-900 dark:text-white transition-colors duration-500 overflow-hidden">
      
      <div className="mb-8 text-2xl font-medium text-black dark:text-gray-200 animate-fade-in opacity-0 [--animation-delay:500ms]" style={{ animationFillMode: 'forwards', animationDelay: '500ms' }}>
        Altai Labs
      </div>

      <button
        onClick={onEnter}
        aria-label="Enter ChromaCrystal Application"
        className="flex flex-col items-center group focus:outline-none focus:ring-4 focus:ring-brand-primary/50 rounded-2xl p-4 animate-fade-in opacity-0"
        style={{ animationFillMode: 'forwards' }}
      >
        {/* Inverted CC Icon */}
        <div className="w-28 h-28 md:w-32 md:h-32 bg-white dark:bg-gray-100 rounded-3xl flex items-center justify-center shadow-xl group-hover:scale-105 group-hover:shadow-brand-primary/40 transition-all duration-300 ease-in-out transform-gpu">
           <span className="font-bold text-5xl md:text-6xl bg-gradient-to-br from-brand-primary to-brand-secondary bg-clip-text text-transparent">
            CC
           </span>
        </div>
        
        {/* ChromaCrystal text */}
        <h1 className="mt-6 text-3xl md:text-4xl font-bold tracking-tighter text-gray-800 dark:text-gray-100 group-hover:text-brand-primary dark:group-hover:text-brand-secondary transition-colors duration-300">
          ChromaCrystal
        </h1>
        {/* "Click to enter" text removed */}
      </button>

    </main>
  );
};
