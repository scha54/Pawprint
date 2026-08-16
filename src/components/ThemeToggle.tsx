import { useState, useEffect } from 'react';
import { Sun, Moon } from 'lucide-react';
import { getSavedTheme, saveTheme } from '../utils/storage';

export default function ThemeToggle() {
  const [theme, setTheme] = useState<'light' | 'dark'>(() => getSavedTheme());

  useEffect(() => {
    if (theme === 'light') {
      document.body.classList.add('light');
    } else {
      document.body.classList.remove('light');
    }
    saveTheme(theme);
  }, [theme]);

  const toggleTheme = () => {
    setTheme((prev) => (prev === 'light' ? 'dark' : 'light'));
  };

  return (
    <button
      onClick={toggleTheme}
      className="p-2.5 rounded-xl border border-gray-800 bg-gray-900/40 text-gray-400 hover:text-white hover:bg-gray-800/60 hover:scale-105 active:scale-95 transition-all duration-200 cursor-pointer shadow-md light:border-slate-200 light:bg-slate-100 light:text-slate-600 light:hover:text-slate-900 light:hover:bg-slate-200/80"
      aria-label="Toggle theme"
      id="theme-toggle-btn"
    >
      {theme === 'light' ? <Moon size={20} /> : <Sun size={20} />}
    </button>
  );
}
