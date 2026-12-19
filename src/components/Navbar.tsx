import { BookOpen, Database, Home, Trophy } from 'lucide-react';
import { ActiveTab } from '../types';

interface NavbarProps {
  activeTab: ActiveTab;
  onSelectTab: (tab: ActiveTab) => void;
  totalQuestions: number;
}

const NAV_ITEMS: { id: ActiveTab; label: string; icon: typeof Home }[] = [
  { id: 'beranda', label: 'Beranda', icon: Home },
  { id: 'materi', label: 'Materi', icon: BookOpen },
  { id: 'kuis', label: 'Kuis', icon: Trophy },
  { id: 'bank', label: 'Bank Soal', icon: Database },
];

export function Navbar({ activeTab, onSelectTab, totalQuestions }: NavbarProps) {
  return (
    <header className="sticky top-0 z-40 border-b border-white/10 bg-[#072046]/88 backdrop-blur-md">
      <div className="mx-auto flex h-16 max-w-6xl items-center justify-between gap-4 px-4 sm:px-6 lg:px-8">
        {/* Zone 1: Brand wordmark */}
        <button
          type="button"
          onClick={() => onSelectTab('beranda')}
          className="flex shrink-0 items-center gap-2.5 whitespace-nowrap text-left transition-opacity hover:opacity-90 focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-cyan-400"
        >
          <span className="flex h-9 w-9 items-center justify-center rounded-lg bg-gradient-to-br from-cyan-400 to-blue-600 text-white shadow-md shadow-cyan-500/20">
            <svg viewBox="0 0 24 24" className="h-5 w-5" fill="none" stroke="currentColor" strokeWidth="2.1" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
              <path d="M3 17l6-6 4 4 8-8" />
              <path d="M17 7h4v4" />
              <path d="M4 20h16" />
            </svg>
          </span>
          <span className="text-lg font-extrabold tracking-tight text-white">
            EKONOMI <span className="text-cyan-300">KITA</span>
          </span>
        </button>

        {/* Zone 2: Primary navigation tabs */}
        <nav
          aria-label="Navigasi utama"
          className="hidden items-center gap-1 rounded-xl border border-white/12 bg-[#0a2a58]/70 p-1 md:flex"
        >
          {NAV_ITEMS.map(({ id, label, icon: Icon }) => {
            const isActive = activeTab === id;
            return (
              <button
                key={id}
                type="button"
                onClick={() => onSelectTab(id)}
                aria-current={isActive ? 'page' : undefined}
                className={`flex shrink-0 items-center gap-2 whitespace-nowrap rounded-lg px-4 py-1.5 text-sm font-semibold transition-all duration-150 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-cyan-400 ${
                  isActive
                    ? 'bg-gradient-to-r from-sky-500 to-cyan-500 text-[#042140] shadow-sm shadow-cyan-500/30'
                    : 'text-slate-200 hover:bg-white/8 hover:text-white'
                }`}
              >
                <Icon className="h-4 w-4 shrink-0" aria-hidden="true" />
                <span>{label}</span>
              </button>
            );
          })}
        </nav>

        {/* Zone 3: Single primary action */}
        <button
          type="button"
          onClick={() => onSelectTab('kuis')}
          className="shrink-0 whitespace-nowrap rounded-lg bg-cyan-400 px-4 py-2 text-xs font-bold text-[#052445] shadow-md shadow-cyan-400/20 transition-all hover:bg-cyan-300 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-cyan-300 sm:text-sm"
        >
          Mulai Kuis ({totalQuestions})
        </button>
      </div>

      {/* Compact mobile nav bar */}
      <nav
        aria-label="Navigasi seluler"
        className="flex items-center gap-1 overflow-x-auto border-t border-white/8 px-3 py-1.5 md:hidden"
      >
        {NAV_ITEMS.map(({ id, label, icon: Icon }) => {
          const isActive = activeTab === id;
          return (
            <button
              key={id}
              type="button"
              onClick={() => onSelectTab(id)}
              aria-current={isActive ? 'page' : undefined}
              className={`flex flex-1 shrink-0 items-center justify-center gap-1.5 whitespace-nowrap rounded-lg px-2.5 py-2 text-xs font-semibold transition-colors ${
                isActive
                  ? 'bg-cyan-400 text-[#042140]'
                  : 'text-slate-200 hover:bg-white/8'
              }`}
            >
              <Icon className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
              <span>{label}</span>
            </button>
          );
        })}
      </nav>
    </header>
  );
}
