import { useState, type FormEvent, type ReactNode } from 'react';
import { NavLink, useNavigate } from 'react-router-dom';
import {
  Compass,
  FlaskConical,
  Home,
  Leaf,
  Search,
  Sprout,
  Users,
} from 'lucide-react';

interface AppShellProps {
  children: ReactNode;
}

const navItems = [
  { to: '/', label: 'Feed', icon: Home },
  { to: '/explore', label: 'Explore', icon: Compass },
  { to: '/communities', label: 'Communities', icon: Users },
  { to: '/what-if', label: 'What If?', icon: FlaskConical },
  { to: '/species', label: 'Profiles', icon: Sprout },
];

export function AppShell({ children }: AppShellProps) {
  const [searchQuery, setSearchQuery] = useState('');
  const navigate = useNavigate();

  function handleSearch(e: FormEvent) {
    e.preventDefault();
    const q = searchQuery.trim();
    if (q) {
      navigate(`/species?q=${encodeURIComponent(q)}`);
    } else {
      navigate('/species');
    }
  }

  return (
    <div className="min-h-screen bg-[#F7F6F2] text-[#14281D] flex flex-col md:flex-row">
      {/* Desktop Left Navigation */}
      <aside className="hidden md:flex md:w-64 md:flex-col md:fixed md:inset-y-0 bg-white border-r border-[#DCE5DC] px-5 py-6">
        <NavLink to="/" className="flex items-center gap-2.5 px-2 mb-8 group">
          <div className="w-9 h-9 rounded-xl bg-[#1B3B2B] text-[#F7F6F2] flex items-center justify-center shadow-sm group-hover:bg-[#254F3A] transition-colors">
            <Leaf className="w-5 h-5" />
          </div>
          <div>
            <span className="font-semibold tracking-tight text-lg text-[#14281D] block leading-none">
              BOTANICA
            </span>
            <span className="text-[11px] text-[#5E7E67] font-medium">
              Where every species has a story
            </span>
          </div>
        </NavLink>

        <nav className="flex-1 space-y-1.5" aria-label="Primary">
          {navItems.map(({ to, label, icon: Icon }) => (
            <NavLink
              key={to}
              to={to}
              end={to === '/'}
              className={({ isActive }) =>
                `flex items-center gap-3 px-3.5 py-2.5 rounded-xl text-sm font-medium transition-colors ${
                  isActive
                    ? 'bg-[#1B3B2B] text-white shadow-sm'
                    : 'text-[#395243] hover:bg-[#EEF3EE] hover:text-[#14281D]'
                }`
              }
            >
              <Icon className="w-4 h-4 shrink-0" />
              <span>{label}</span>
            </NavLink>
          ))}
        </nav>

        <div className="mt-auto pt-4 border-t border-[#EEF3EE] px-2">
          <p className="text-[11px] leading-relaxed text-[#5E7E67]">
            Built on open biodiversity records from GBIF, GloBI, World Flora Online &amp; iNaturalist.
          </p>
        </div>
      </aside>

      {/* Main Column */}
      <div className="flex-1 md:pl-64 flex flex-col min-h-screen pb-16 md:pb-0">
        {/* Top Bar */}
        <header className="sticky top-0 z-20 bg-[#F7F6F2]/90 backdrop-blur-md border-b border-[#DCE5DC] px-4 sm:px-8 py-3.5">
          <div className="max-w-6xl mx-auto flex items-center justify-between gap-4">
            <div className="flex items-center gap-2 md:hidden">
              <div className="w-8 h-8 rounded-lg bg-[#1B3B2B] text-white flex items-center justify-center">
                <Leaf className="w-4 h-4" />
              </div>
              <span className="font-semibold tracking-tight text-base">BOTANICA</span>
            </div>

            <form onSubmit={handleSearch} className="flex-1 max-w-md ml-auto md:ml-0">
              <div className="relative">
                <Search className="w-4 h-4 text-[#5E7E67] absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
                <input
                  type="search"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  placeholder="Search species, scientific names, or habitats..."
                  className="w-full pl-10 pr-4 py-2 rounded-full bg-white border border-[#DCE5DC] text-sm text-[#14281D] placeholder:text-[#7D9484] focus:outline-none focus:border-[#1B3B2B] transition-colors"
                />
              </div>
            </form>
          </div>
        </header>

        {/* Page Content */}
        <main className="flex-1 max-w-6xl w-full mx-auto px-4 sm:px-8 py-6">
          {children}
        </main>
      </div>

      {/* Mobile Bottom Navigation */}
      <nav
        aria-label="Mobile Primary"
        className="md:hidden fixed bottom-0 inset-x-0 z-30 bg-white border-t border-[#DCE5DC] flex justify-around py-2 px-1"
      >
        {navItems.map(({ to, label, icon: Icon }) => (
          <NavLink
            key={to}
            to={to}
            end={to === '/'}
            className={({ isActive }) =>
              `flex flex-col items-center gap-0.5 px-2 py-1 rounded-lg text-[11px] font-medium ${
                isActive ? 'text-[#1B3B2B]' : 'text-[#5E7E67]'
              }`
            }
          >
            <Icon className="w-5 h-5" />
            <span>{label}</span>
          </NavLink>
        ))}
      </nav>
    </div>
  );
}
