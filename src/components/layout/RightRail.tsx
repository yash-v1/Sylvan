import { Link } from 'react-router-dom';
import { ArrowUpRight, FlaskConical } from 'lucide-react';
import { getAllCommunities, getAllInteractions, getAllSpecies } from '../../lib/data';

export function RightRail() {
  const allSpecies = getAllSpecies();
  const allInteractions = getAllInteractions();
  const communities = getAllCommunities();
  const habitatOfWeek = communities[1]; // Mangrove Ecosystems

  return (
    <aside className="space-y-8 lg:pl-8 lg:border-l lg:border-[var(--border-hairline)]">
      {/* Network Telemetry */}
      <section className="space-y-3">
        <span className="font-mono-tech text-[10px] uppercase tracking-widest text-[var(--ink-muted)] block">
          Network Telemetry
        </span>
        <div className="grid grid-cols-3 gap-3 py-4 border-y border-[var(--border-hairline)]">
          <div>
            <span className="font-editorial text-3xl font-medium text-[var(--ink-primary)] block">
              {allSpecies.length}
            </span>
            <span className="font-mono-tech text-[10px] text-[var(--ink-muted)]">Taxa</span>
          </div>
          <div>
            <span className="font-editorial text-3xl font-medium text-[var(--ink-primary)] block">
              {allInteractions.length}
            </span>
            <span className="font-mono-tech text-[10px] text-[var(--ink-muted)]">GloBI Links</span>
          </div>
          <div>
            <span className="font-editorial text-3xl font-medium text-[var(--ink-primary)] block">
              {communities.length}
            </span>
            <span className="font-mono-tech text-[10px] text-[var(--ink-muted)]">Biomes</span>
          </div>
        </div>
      </section>

      {/* Experiment Invitation */}
      <section className="p-6 rounded-3xl bg-[#122D25] text-[#F3EFE5] space-y-3">
        <span className="inline-flex items-center gap-1.5 font-mono-tech text-[10px] uppercase tracking-widest text-[#D9F36A]">
          <FlaskConical className="w-3.5 h-3.5" />
          What If? Lab
        </span>
        <h2 className="font-editorial text-2xl font-medium leading-snug">
          What if a keystone species vanished from this web?
        </h2>
        <p className="text-xs text-[#A7C8B0] leading-relaxed">
          Remove any organism from our 26-species network to inspect directly affected GloBI relationships.
        </p>
        <Link
          to="/what-if"
          className="inline-flex items-center gap-1.5 px-4 py-2 rounded-full bg-[#D9F36A] text-[#122D25] text-xs font-semibold hover:opacity-90 transition-opacity"
        >
          Launch Experiment
          <ArrowUpRight className="w-3.5 h-3.5" />
        </Link>
      </section>

      {/* Habitat of the Week */}
      {habitatOfWeek && (
        <section className="space-y-2 pb-6 border-b border-[var(--border-hairline)]">
          <span className="font-mono-tech text-[10px] uppercase tracking-widest text-[var(--accent-coral)] block">
            Biome Spotlight
          </span>
          <Link to={`/communities/${habitatOfWeek.slug}`} className="group block">
            <h3 className="font-editorial text-2xl font-medium text-[var(--ink-primary)] group-hover:underline">
              {habitatOfWeek.name}
            </h3>
            <p className="text-xs text-[var(--ink-secondary)] mt-1 leading-relaxed">
              {habitatOfWeek.description}
            </p>
          </Link>
        </section>
      )}

      {/* Biomes Quick Index */}
      <section className="space-y-3">
        <div className="flex items-center justify-between">
          <span className="font-mono-tech text-[10px] uppercase tracking-widest text-[var(--ink-muted)]">
            Biomes
          </span>
          <Link
            to="/communities"
            className="text-xs font-semibold text-[var(--ink-primary)] hover:underline"
          >
            All {communities.length} →
          </Link>
        </div>
        <div className="flex flex-wrap gap-2">
          {communities.map((c) => (
            <Link
              key={c.id}
              to={`/communities/${c.slug}`}
              className="px-3 py-1.5 rounded-full bg-[var(--bg-surface)] border border-[var(--border-hairline)] text-xs font-medium text-[var(--ink-primary)] hover:bg-[var(--bg-subtle)] transition-colors"
            >
              {c.name}
            </Link>
          ))}
        </div>
      </section>
    </aside>
  );
}
