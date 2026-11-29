import { Moon, Sun } from 'lucide-react';
import { useTheme } from '../context/ThemeContext';

/**
 * Compact segmented Sun / Moon theme toggle pill switching between
 * Copper Noir (dark) and Warm Alabaster & Copper (light).
 */
export default function ThemeToggle({ className = '' }) {
  const { isLight, toggleTheme } = useTheme();

  return (
    <button
      type="button"
      onClick={toggleTheme}
      role="switch"
      aria-checked={isLight}
      aria-label={isLight ? 'Switch to Dark theme' : 'Switch to Light theme'}
      title={isLight ? 'Switch to Dark mode' : 'Switch to Light mode'}
      className={`theme-toggle-pill inline-flex items-center gap-1 p-1 rounded-full border transition cursor-pointer shrink-0 ${
        isLight
          ? 'bg-[#EFE8DD] border-[#DDD2C2] shadow-2xs'
          : 'bg-white/[0.05] border-white/12 hover:border-white/25'
      } ${className}`}
    >
      <span
        className={`w-7 h-7 rounded-full flex items-center justify-center transition ${
          isLight
            ? 'bg-white text-[#EA580C] shadow-xs'
            : 'text-[#A8A29E] hover:text-[#FAF7F5]'
        }`}
      >
        <Sun className="w-3.5 h-3.5" strokeWidth={2.2} />
      </span>
      <span
        className={`w-7 h-7 rounded-full flex items-center justify-center transition ${
          !isLight
            ? 'bg-[#F97316] text-[#110F0E] shadow-xs'
            : 'text-[#6B6259] hover:text-[#181513]'
        }`}
      >
        <Moon className="w-3.5 h-3.5" strokeWidth={2.2} />
      </span>
    </button>
  );
}
