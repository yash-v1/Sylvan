import { useEffect, useMemo, useRef, useState, type FormEvent, type ReactNode } from 'react';
import { NavLink, useLocation, useNavigate } from 'react-router-dom';
import {
  ArrowDown,
  ArrowUp,
  Compass,
  FlaskConical,
  Home,
  Leaf,
  Moon,
  Search,
  Sprout,
  Sun,
  User,
  Users,
  X,
} from 'lucide-react';
import { searchSpecies } from '../../lib/data';
import { useTheme } from '../../lib/theme';
import { SpeciesAvatar } from '../species/SpeciesAvatar';

interface AppShellProps {
  children: ReactNode;
}

const navItems = [
  { to: '/', label: 'Feed', icon: Home },
  { to: '/explore', label: 'Explore', icon: Compass },
  { to: '/communities', label: 'Communities', icon: Users },
  { to: '/what-if', label: 'What If', icon: FlaskConical },
  { to: '/species', label: 'Species', icon: Sprout },
];

type DockPosition = 'bottom' | 'top';
const DOCK_POS_KEY = 'botanica_dock_position';

export function AppShell({ children }: AppShellProps) {
  const { theme, toggleTheme } = useTheme();
  const [dockPos, setDockPos] = useState<DockPosition>(() => {
    const saved = localStorage.getItem(DOCK_POS_KEY);
    return saved === 'top' ? 'top' : 'bottom';
  });
  const [searchOpen, setSearchOpen] = useState(false);
  const [accountOpen, setAccountOpen] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');

  const searchInputRef = useRef<HTMLInputElement | null>(null);
  const navigate = useNavigate();
  const location = useLocation();

  useEffect(() => {
    localStorage.setItem(DOCK_POS_KEY, dockPos);
  }, [dockPos]);

  useEffect(() => {
    setSearchOpen(false);
    setAccountOpen(false);
  }, [location.pathname]);

  // Global "/" or Cmd/Ctrl + K opens frosted search modal
  useEffect(() => {
    function onKeyDown(e: KeyboardEvent) {
      if (
        (e.key === '/' &&
          document.activeElement?.tagName !== 'INPUT' &&
          document.activeElement?.tagName !== 'TEXTAREA' &&
          document.activeElement?.tagName !== 'SELECT') ||
        ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'k')
      ) {
        e.preventDefault();
        setSearchOpen(true);
      } else if (e.key === 'Escape') {
        setSearchOpen(false);
        setAccountOpen(false);
      }
    }
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, []);

  useEffect(() => {
    if (searchOpen) {
      setTimeout(() => searchInputRef.current?.focus(), 40);
    }
  }, [searchOpen]);

  const suggestions = useMemo(() => {
    const q = searchQuery.trim();
    if (!q) return searchSpecies('').slice(0, 5);
    return searchSpecies(q).slice(0, 7);
  }, [searchQuery]);

  function handleSearchSubmit(e: FormEvent) {
    e.preventDefault();
    const q = searchQuery.trim();
    setSearchOpen(false);
    if (q) {
      navigate(`/species?q=${encodeURIComponent(q)}`);
    } else {
      navigate('/species');
    }
  }

  const isTopDock = dockPos === 'top';

  return (
    <div className="min-h-screen bg-[var(--bg-canvas)] text-[var(--ink-primary)] relative">
      {/* Subtle Top-Left Brand Mark (non-intrusive, hides on Explore to maximize canvas) */}
      {location.pathname !== '/explore' && (
        <div className="fixed top-4 left-4 sm:left-7 z-30 pointer-events-auto">
          <NavLink
            to="/"
            className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-[var(--bg-glass)] backdrop-blur-xl border border-[var(--border-hairline)] shadow-sm hover:border-[var(--border-strong)] transition-all group"
          >
            <span className="w-6 h-6 rounded-full bg-[#122D25] text-[#D9F36A] flex items-center justify-center">
              <Leaf className="w-3.5 h-3.5" />
            </span>
            <span className="font-editorial font-semibold tracking-tight text-base text-[var(--ink-primary)]">
              BOTANICA
            </span>
          </NavLink>
        </div>
      )}

      {/* Main Full-Bleed Workspace */}
      <main
        key={location.pathname}
        className={`w-full min-h-screen animate-page-in ${
          location.pathname === '/explore'
            ? ''
            : isTopDock
            ? 'pt-20 pb-12'
            : 'pb-24'
        }`}
      >
        {children}
      </main>

      {/* Floating Frosted-Glass Capsule Navigation */}
      <div
        className={`fixed left-1/2 -translate-x-1/2 z-40 transition-all duration-300 ${
          isTopDock
            ? 'bottom-4 md:bottom-auto md:top-4'
            : 'bottom-4 sm:bottom-5'
        }`}
      >
        <nav
          aria-label="Floating Primary Navigation"
          className="flex items-center gap-1 sm:gap-1.5 px-2 py-1.5 rounded-full bg-[var(--bg-glass)] backdrop-blur-2xl border border-[var(--border-hairline)] shadow-[var(--shadow-float)] max-w-[calc(100vw-1rem)]"
        >
          {/* Icon-only Primary Destinations */}
          {navItems.map(({ to, label, icon: Icon }) => (
            <NavLink
              key={to}
              to={to}
              end={to === '/'}
              aria-label={label}
              className={({ isActive }) =>
                `relative group flex items-center justify-center w-10 h-10 sm:w-11 sm:h-11 rounded-full transition-all duration-200 ${
                  isActive
                    ? 'btn-primary shadow-sm scale-105'
                    : 'btn-tertiary'
                }`
              }
            >
              {({ isActive }) => (
                <>
                  <Icon className="w-[18px] h-[18px] transition-transform duration-200 group-hover:scale-110" />
                  {isActive && (
                    <span className="absolute -bottom-0.5 w-1.5 h-1.5 rounded-full bg-[#D9F36A]" />
                  )}
                  {/* Floating Hover / Focus Label */}
                  <span
                    className={`pointer-events-none opacity-0 group-hover:opacity-100 group-focus-visible:opacity-100 transition-all duration-150 absolute left-1/2 -translate-x-1/2 px-2.5 py-1 rounded-full bg-[#122D25] text-[#F3EFE5] font-mono-tech text-[10px] uppercase tracking-wider whitespace-nowrap shadow-md ${
                      isTopDock ? 'md:top-13 -top-9 md:bottom-auto' : '-top-9'
                    }`}
                  >
                    {label}
                  </span>
                </>
              )}
            </NavLink>
          ))}

          {/* Hairline Divider */}
          <div className="w-px h-5 bg-[var(--border-hairline)] mx-0.5 sm:mx-1" />

          {/* Search Trigger */}
          <button
            type="button"
            onClick={() => setSearchOpen(true)}
            aria-label="Search BOTANICA"
            className="relative group flex items-center justify-center w-10 h-10 sm:w-11 sm:h-11 rounded-full text-[var(--ink-secondary)] hover:text-[var(--ink-primary)] hover:bg-[var(--bg-subtle)]/70 transition-colors"
          >
            <Search className="w-[18px] h-[18px]" />
            <span
              className={`pointer-events-none opacity-0 group-hover:opacity-100 transition-opacity absolute left-1/2 -translate-x-1/2 px-2.5 py-1 rounded-full bg-[#122D25] text-[#F3EFE5] font-mono-tech text-[10px] uppercase tracking-wider whitespace-nowrap shadow-md ${
                isTopDock ? 'md:top-13 -top-9' : '-top-9'
              }`}
            >
              Search (/)
            </span>
          </button>

          {/* Theme Toggle */}
          <button
            type="button"
            onClick={toggleTheme}
            aria-label="Toggle Light or Dark mode"
            className="relative group flex items-center justify-center w-10 h-10 sm:w-11 sm:h-11 rounded-full text-[var(--ink-secondary)] hover:text-[var(--ink-primary)] hover:bg-[var(--bg-subtle)]/70 transition-colors"
          >
            {theme === 'light' ? (
              <Moon className="w-[18px] h-[18px]" />
            ) : (
              <Sun className="w-[18px] h-[18px] text-[#D9F36A]" />
            )}
            <span
              className={`pointer-events-none opacity-0 group-hover:opacity-100 transition-opacity absolute left-1/2 -translate-x-1/2 px-2.5 py-1 rounded-full bg-[#122D25] text-[#F3EFE5] font-mono-tech text-[10px] uppercase tracking-wider whitespace-nowrap shadow-md ${
                isTopDock ? 'md:top-13 -top-9' : '-top-9'
              }`}
            >
              {theme === 'light' ? 'Dark' : 'Light'}
            </span>
          </button>

          {/* Reposition Tray (Desktop) */}
          <button
            type="button"
            onClick={() => setDockPos((p) => (p === 'bottom' ? 'top' : 'bottom'))}
            aria-label="Reposition navigation tray"
            className="hidden md:flex relative group items-center justify-center w-10 h-10 rounded-full text-[var(--ink-muted)] hover:text-[var(--ink-primary)] hover:bg-[var(--bg-subtle)]/70 transition-colors"
          >
            {isTopDock ? <ArrowDown className="w-4 h-4" /> : <ArrowUp className="w-4 h-4" />}
            <span
              className={`pointer-events-none opacity-0 group-hover:opacity-100 transition-opacity absolute left-1/2 -translate-x-1/2 px-2.5 py-1 rounded-full bg-[#122D25] text-[#F3EFE5] font-mono-tech text-[10px] uppercase tracking-wider whitespace-nowrap shadow-md ${
                isTopDock ? 'top-13' : '-top-9'
              }`}
            >
              {isTopDock ? 'Dock Bottom' : 'Dock Top'}
            </span>
          </button>

          {/* Explorer Account Popover Trigger */}
          <div className="relative">
            <button
              type="button"
              onClick={() => setAccountOpen((v) => !v)}
              aria-label="Explorer profile"
              className="flex items-center justify-center w-9 h-9 sm:w-10 sm:h-10 rounded-full bg-[var(--accent-sage)]/35 text-[var(--ink-primary)] hover:bg-[var(--accent-sage)]/55 transition-colors"
            >
              <User className="w-4 h-4" />
            </button>

            {accountOpen && (
              <div
                className={`absolute right-0 w-64 p-4 rounded-2xl bg-[var(--bg-surface)] border border-[var(--border-hairline)] shadow-[var(--shadow-float)] space-y-2.5 ${
                  isTopDock ? 'md:top-13 bottom-13 md:bottom-auto' : 'bottom-13'
                }`}
              >
                <div className="flex items-center gap-2.5">
                  <div className="w-8 h-8 rounded-full bg-[#122D25] text-[#D9F36A] flex items-center justify-center font-mono-tech text-xs font-semibold">
                    BE
                  </div>
                  <div>
                    <p className="text-xs font-semibold text-[var(--ink-primary)]">
                      Botanica Explorer
                    </p>
                    <p className="font-mono-tech text-[10px] text-[var(--ink-muted)]">
                      Field Station Active
                    </p>
                  </div>
                </div>
                <p className="text-[11px] text-[var(--ink-secondary)] leading-relaxed pt-2 border-t border-[var(--border-hairline)]">
                  26 documented taxa &bull; 27 GloBI interactions &bull; GBIF &amp; CC-licensed iNaturalist imagery.
                </p>
              </div>
            )}
          </div>
        </nav>
      </div>

      {/* Global Command Search Modal */}
      {searchOpen && (
        <div className="fixed inset-0 z-50 flex items-start justify-center pt-[12vh] px-4">
          <div
            className="fixed inset-0 bg-black/55 backdrop-blur-sm"
            onClick={() => setSearchOpen(false)}
          />
          <div className="relative w-full max-w-xl bg-[var(--bg-surface)] border border-[var(--border-hairline)] rounded-3xl shadow-[var(--shadow-float)] overflow-hidden z-10">
            <form
              onSubmit={handleSearchSubmit}
              className="flex items-center gap-3 px-5 py-4 border-b border-[var(--border-hairline)]"
            >
              <Search className="w-4 h-4 text-[var(--ink-muted)] shrink-0" />
              <input
                ref={searchInputRef}
                type="search"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Search species, Latin binomials, or habitats…"
                className="flex-1 bg-transparent text-sm text-[var(--ink-primary)] placeholder:text-[var(--ink-muted)] focus:outline-none"
              />
              <button
                type="button"
                onClick={() => setSearchOpen(false)}
                className="p-1 rounded-full text-[var(--ink-muted)] hover:bg-[var(--bg-subtle)]"
              >
                <X className="w-4 h-4" />
              </button>
            </form>

            <div className="max-h-[340px] overflow-y-auto divide-y divide-[var(--border-hairline)]">
              {suggestions.length === 0 ? (
                <p className="p-6 text-center text-xs text-[var(--ink-secondary)]">
                  No organisms matched &ldquo;{searchQuery}&rdquo;.
                </p>
              ) : (
                suggestions.map((sp) => (
                  <button
                    key={sp.id}
                    type="button"
                    onClick={() => {
                      setSearchOpen(false);
                      setSearchQuery('');
                      navigate(`/species/${sp.slug}`);
                    }}
                    className="w-full px-5 py-3 flex items-center gap-3.5 hover:bg-[var(--bg-subtle)]/60 text-left transition-colors"
                  >
                    <SpeciesAvatar src={sp.image_url} alt={sp.common_name} size="sm" />
                    <div className="min-w-0 flex-1">
                      <span className="text-sm font-medium text-[var(--ink-primary)] block truncate">
                        {sp.common_name}
                      </span>
                      <span className="text-xs italic text-[var(--ink-secondary)] block truncate">
                        {sp.scientific_name} &bull; {sp.organism_group}
                      </span>
                    </div>
                    <span className="font-mono-tech text-[10px] uppercase tracking-wider text-[var(--ink-muted)]">
                      Dossier →
                    </span>
                  </button>
                ))
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
