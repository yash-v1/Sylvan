import { useMemo } from 'react';
import { Link } from 'react-router-dom';
import { ArrowUpRight, FlaskConical, Sparkles } from 'lucide-react';
import { getAllCommunities, getAllSpecies } from '../../lib/data';

export function RightRail() {
  const allSpecies = useMemo(() => getAllSpecies(), []);
  const dailySpecies = useMemo(() => {
    const dayIndex = new Date().getDate() % allSpecies.length;
    return allSpecies[dayIndex];
  }, [allSpecies]);

  const communities = getAllCommunities();
  const habitatOfWeek = communities[1];

  return (
    <aside className="space-y-8 lg:pl-10 lg:border-l lg:border-[var(--border-hairline)]">
      {/* Compact Today's Discovery Spotlight */}
      {dailySpecies && (
        <section className="space-y-3 pb-6 border-b border-[var(--border-hairline)]">
          <span className="inline-flex items-center gap-1.5 font-mono-tech text-[10px] uppercase tracking-widest text-[var(--accent-secondary)]">
            <Sparkles className="w-3 h-3" />
            Today&apos;s Discovery
          </span>
          <Link to={`/species/${dailySpecies.slug}`} className="group block space-y-2.5">
            {dailySpecies.image_url && (
              <div className="aspect-[16/10] rounded-xl overflow-hidden bg-[var(--bg-elevated)]">
                <img
                  src={dailySpecies.image_url}
                  alt={dailySpecies.common_name}
                  className="w-full h-full object-cover group-hover:scale-[1.03] transition-transform duration-500"
                  loading="lazy"
                />
              </div>
            )}
            <div>
              <h2 className="font-editorial text-2xl font-medium text-[var(--ink-primary)] group-hover:text-[var(--accent-primary)] transition-colors">
                {dailySpecies.common_name}
              </h2>
              <p className="text-xs italic text-[var(--ink-secondary)]">
                {dailySpecies.scientific_name}
              </p>
            </div>
          </Link>
        </section>
      )}

      {/* Experiment Callout */}
      <section className="p-6 rounded-2xl bg-[var(--bg-surface)] border border-[var(--border-hairline)] space-y-3">
        <span className="inline-flex items-center gap-1.5 font-mono-tech text-[10px] uppercase tracking-widest text-[var(--accent-secondary)]">
          <FlaskConical className="w-3.5 h-3.5" />
          What If? Lab
        </span>
        <h2 className="font-editorial text-2xl font-medium leading-snug text-[var(--ink-primary)]">
          What if a keystone species vanished?
        </h2>
        <p className="text-xs text-[var(--ink-secondary)] leading-relaxed">
          Remove an organism from the network to inspect directly affected ecological links.
        </p>
        <Link
          to="/what-if"
          className="inline-flex items-center gap-1.5 px-4 py-2 rounded-full btn-primary text-xs"
        >
          Launch Experiment
          <ArrowUpRight className="w-3.5 h-3.5" />
        </Link>
      </section>

      {/* Biome Spotlight */}
      {habitatOfWeek && (
        <section className="space-y-2 pb-6 border-b border-[var(--border-hairline)]">
          <span className="font-mono-tech text-[10px] uppercase tracking-widest text-[var(--accent-gold)] block">
            Biome Spotlight
          </span>
          <Link to={`/communities/${habitatOfWeek.slug}`} className="group block">
            <h3 className="font-editorial text-2xl font-medium text-[var(--ink-primary)] group-hover:text-[var(--accent-primary)] transition-colors">
              {habitatOfWeek.name}
            </h3>
            <p className="text-xs text-[var(--ink-secondary)] mt-1 leading-relaxed">
              {habitatOfWeek.description}
            </p>
          </Link>
        </section>
      )}

      {/* Biomes Links */}
      <section className="space-y-3">
        <div className="flex items-center justify-between">
          <span className="font-mono-tech text-[10px] uppercase tracking-widest text-[var(--ink-secondary)]">
            Biomes
          </span>
          <Link
            to="/communities"
            className="text-xs font-medium text-[var(--accent-primary)] hover:underline"
          >
            Explore All →
          </Link>
        </div>
        <ul className="space-y-1.5">
          {communities.map((c) => (
            <li key={c.id}>
              <Link
                to={`/communities/${c.slug}`}
                className="text-sm text-[var(--ink-primary)] hover:text-[var(--accent-primary)] transition-colors block py-1"
              >
                {c.name}
              </Link>
            </li>
          ))}
        </ul>
      </section>
    </aside>
  );
}
