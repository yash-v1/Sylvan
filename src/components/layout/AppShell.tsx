import { useEffect, useMemo, useRef, useState, type FormEvent, type ReactNode } from 'react';
import { NavLink, useLocation, useNavigate } from 'react-router-dom';
import {
  ArrowDown,
  ArrowUp,
  Compass,
  FlaskConical,
  Home,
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
    <div className="min-h-screen bg-[var(--bg-canvas)] text-[var(--ink-primary)] relative flex flex-col">
      {/* Persistent Sticky Brand Bar */}
      <header className="sticky top-0 z-30 w-full bg-[var(--bg-glass)] backdrop-blur-md border-b border-[var(--border-hairline)]">
        <div className="max-w-[1280px] mx-auto px-5 sm:px-10 h-16 flex items-center justify-between gap-4">
          <NavLink to="/" className="flex items-center gap-2.5 group shrink-0">
            <img
              src={theme === 'dark' ? '/SylvanDark.svg' : '/SylvanLight.svg'}
              alt="Sylvan logo"
              className="w-9 h-9 rounded-lg object-cover border border-[var(--border-hairline)] transition-transform duration-200 group-hover:scale-105"
            />
            <span className="font-editorial font-semibold tracking-tight text-2xl text-[var(--ink-primary)] leading-none">
              Sylvan
            </span>
          </NavLink>

          <div className="flex items-center gap-2.5">
            <button
              type="button"
              onClick={() => setSearchOpen(true)}
              className="hidden sm:inline-flex items-center gap-2 px-3.5 py-1.5 rounded-lg btn-secondary text-xs"
            >
              <Search className="w-3.5 h-3.5 text-[var(--ink-secondary)]" />
              <span className="text-[var(--ink-secondary)]">Search</span>
              <kbd className="font-mono-tech text-[10px] px-1.5 py-0.5 rounded bg-[var(--bg-elevated)] text-[var(--ink-secondary)]">
                /
              </kbd>
            </button>

            <button
              type="button"
              onClick={toggleTheme}
              aria-label="Toggle Light or Dark mode"
              className="p-2 rounded-lg btn-secondary"
              title={`Switch to ${theme === 'light' ? 'Dark' : 'Light'} mode`}
            >
              {theme === 'light' ? (
                <Moon className="w-4 h-4" />
              ) : (
                <Sun className="w-4 h-4 text-[var(--accent-gold)]" />
              )}
            </button>
          </div>
        </div>
      </header>

      {/* Centered Content Workspace */}
      <main
        key={location.pathname}
        className={`flex-1 w-full max-w-[1280px] mx-auto px-5 sm:px-10 py-8 sm:py-12 animate-page-in ${
          isTopDock ? 'md:pt-20 pb-24 md:pb-14' : 'pb-28'
        }`}
      >
        {children}
      </main>

      {/* Floating Capsule Navigation */}
      <div
        className={`fixed left-1/2 -translate-x-1/2 z-40 transition-all duration-300 ${
          isTopDock ? 'bottom-4 md:bottom-auto md:top-[4.5rem]' : 'bottom-5'
        }`}
      >
        <nav
          aria-label="Floating Primary Navigation"
          className="flex items-center gap-1 sm:gap-1.5 px-2 py-1.5 rounded-full bg-[var(--bg-glass)] backdrop-blur-xl border border-[var(--border-hairline)] shadow-[var(--shadow-float)] max-w-[calc(100vw-1rem)]"
        >
          {navItems.map(({ to, label, icon: Icon }) => (
            <NavLink
              key={to}
              to={to}
              end={to === '/'}
              aria-label={label}
              className={({ isActive }) =>
                `relative group flex items-center justify-center w-10 h-10 rounded-full transition-all duration-200 ${
                  isActive ? 'btn-primary scale-105' : 'btn-tertiary'
                }`
              }
            >
              <Icon className="w-[18px] h-[18px] transition-transform duration-200 group-hover:scale-110" />
              <span
                className={`pointer-events-none opacity-0 group-hover:opacity-100 group-focus-visible:opacity-100 transition-opacity duration-150 absolute left-1/2 -translate-x-1/2 px-2.5 py-1 rounded-md bg-[var(--ink-primary)] text-[var(--bg-canvas)] font-mono-tech text-[10px] uppercase tracking-wider whitespace-nowrap shadow-md ${
                  isTopDock ? 'md:top-12 -top-9 md:bottom-auto' : '-top-9'
                }`}
              >
                {label}
              </span>
            </NavLink>
          ))}

          <div className="w-px h-5 bg-[var(--border-hairline)] mx-0.5 sm:mx-1" />

          <button
            type="button"
            onClick={() => setSearchOpen(true)}
            aria-label="Search Sylvan"
            className="relative group flex items-center justify-center w-10 h-10 rounded-full btn-tertiary"
          >
            <Search className="w-[18px] h-[18px]" />
            <span
              className={`pointer-events-none opacity-0 group-hover:opacity-100 transition-opacity absolute left-1/2 -translate-x-1/2 px-2.5 py-1 rounded-md bg-[var(--ink-primary)] text-[var(--bg-canvas)] font-mono-tech text-[10px] uppercase tracking-wider whitespace-nowrap shadow-md ${
                isTopDock ? 'md:top-12 -top-9 md:bottom-auto' : '-top-9'
              }`}
            >
              Search
            </span>
          </button>

          <button
            type="button"
            onClick={() => setDockPos((p) => (p === 'bottom' ? 'top' : 'bottom'))}
            aria-label="Reposition navigation tray"
            className="hidden md:flex relative group items-center justify-center w-10 h-10 rounded-full btn-tertiary"
          >
            {isTopDock ? <ArrowDown className="w-4 h-4" /> : <ArrowUp className="w-4 h-4" />}
            <span
              className={`pointer-events-none opacity-0 group-hover:opacity-100 transition-opacity absolute left-1/2 -translate-x-1/2 px-2.5 py-1 rounded-md bg-[var(--ink-primary)] text-[var(--bg-canvas)] font-mono-tech text-[10px] uppercase tracking-wider whitespace-nowrap shadow-md ${
                isTopDock ? 'top-12' : '-top-9'
              }`}
            >
              {isTopDock ? 'Dock Bottom' : 'Dock Top'}
            </span>
          </button>

          <div className="relative">
            <button
              type="button"
              onClick={() => setAccountOpen((v) => !v)}
              aria-label="Explorer profile"
              className="flex items-center justify-center w-9 h-9 rounded-full bg-[var(--bg-elevated)] text-[var(--ink-primary)] hover:opacity-85 transition-opacity"
            >
              <User className="w-4 h-4" />
            </button>

            {accountOpen && (
              <div
                className={`absolute right-0 w-64 p-4 rounded-2xl bg-[var(--bg-surface)] border border-[var(--border-hairline)] shadow-[var(--shadow-float)] space-y-2.5 ${
                  isTopDock ? 'md:top-12 bottom-12 md:bottom-auto' : 'bottom-12'
                }`}
              >
                <div className="flex items-center gap-2.5">
                  <div className="w-8 h-8 rounded-full bg-[var(--btn-primary-bg)] text-[var(--btn-primary-ink)] flex items-center justify-center font-mono-tech text-xs font-semibold">
                    BE
                  </div>
                  <div>
                    <p className="text-xs font-semibold text-[var(--ink-primary)]">
                      Sylvan Explorer
                    </p>
                    <p className="font-mono-tech text-[10px] text-[var(--ink-secondary)]">
                      26 taxa &bull; 27 GloBI links
                    </p>
                  </div>
                </div>
                <p className="text-[11px] text-[var(--ink-secondary)] leading-relaxed pt-2 border-t border-[var(--border-hairline)]">
                  Open biodiversity data sourced from GBIF, GloBI &amp; CC-licensed iNaturalist records.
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
            className="fixed inset-0 bg-black/60 backdrop-blur-xs"
            onClick={() => setSearchOpen(false)}
          />
          <div className="relative w-full max-w-xl bg-[var(--bg-surface)] border border-[var(--border-hairline)] rounded-2xl shadow-[var(--shadow-float)] overflow-hidden z-10">
            <form
              onSubmit={handleSearchSubmit}
              className="flex items-center gap-3 px-5 py-4 border-b border-[var(--border-hairline)]"
            >
              <Search className="w-4 h-4 text-[var(--ink-secondary)] shrink-0" />
              <input
                ref={searchInputRef}
                type="search"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Search species, Latin binomials, or habitats…"
                className="flex-1 bg-transparent text-sm text-[var(--ink-primary)] placeholder:text-[var(--ink-secondary)] focus:outline-none"
              />
              <button
                type="button"
                onClick={() => setSearchOpen(false)}
                className="p-1 rounded-lg btn-tertiary"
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
                    className="w-full px-5 py-3 flex items-center gap-3.5 hover:bg-[var(--bg-elevated)] text-left transition-colors"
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
                    <span className="font-mono-tech text-[10px] uppercase tracking-wider text-[var(--accent-primary)]">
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
