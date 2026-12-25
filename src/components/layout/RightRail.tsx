import { Link } from 'react-router-dom';
import { FlaskConical, Sparkles, TrendingUp, Users } from 'lucide-react';
import { getAllCommunities, getAllSpecies } from '../../lib/data';
import { SpeciesAvatar } from '../species/SpeciesAvatar';

const TRENDING_TOPICS = [
  { tag: '#PollinatorNetworks', detail: '13 species active in GloBI' },
  { tag: '#MangroveResilience', detail: 'Coastal carbon & shoreline buffers' },
  { tag: '#MycorrhizalWoodlands', detail: 'Oak-fungi underground networks' },
  { tag: '#WesternGhatsFlora', detail: 'Tropical understory pollinators' },
];

export function RightRail() {
  const suggestedSpecies = getAllSpecies().slice(0, 4);
  const suggestedCommunities = getAllCommunities().slice(0, 3);

  return (
    <aside className="space-y-5">
      {/* Quick What-If Callout */}
      <div className="bg-[#1B3B2B] text-white rounded-2xl p-5 space-y-3">
        <div className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-white/10 text-[11px] font-medium">
          <FlaskConical className="w-3.5 h-3.5" />
          Interactive Simulation
        </div>
        <h2 className="text-base font-semibold leading-snug">
          What if a species disappeared from its network?
        </h2>
        <p className="text-xs text-[#DCE5DC] leading-relaxed">
          Remove any organism from our 26-species ecological graph and inspect which documented GloBI relationships are affected.
        </p>
        <Link
          to="/what-if"
          className="inline-flex items-center gap-1.5 px-4 py-2 rounded-full bg-white text-[#14281D] text-xs font-semibold hover:bg-[#EEF3EE] transition-colors"
        >
          Launch What If?
        </Link>
      </div>

      {/* Trending Ecological Topics */}
      <section className="bg-white rounded-2xl border border-[#DCE5DC] p-5 space-y-3">
        <div className="flex items-center gap-2">
          <TrendingUp className="w-4 h-4 text-[#1B3B2B]" />
          <h2 className="text-sm font-semibold text-[#14281D]">
            Trending Topics
          </h2>
        </div>
        <ul className="space-y-2.5">
          {TRENDING_TOPICS.map((t) => (
            <li key={t.tag}>
              <Link
                to="/explore"
                className="block group"
              >
                <span className="text-xs font-semibold text-[#1B3B2B] group-hover:underline block">
                  {t.tag}
                </span>
                <span className="text-[11px] text-[#5E7E67]">{t.detail}</span>
              </Link>
            </li>
          ))}
        </ul>
      </section>

      {/* Suggested Species */}
      <section className="bg-white rounded-2xl border border-[#DCE5DC] p-5 space-y-3">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2">
            <Sparkles className="w-4 h-4 text-[#1B3B2B]" />
            <h2 className="text-sm font-semibold text-[#14281D]">
              Suggested Profiles
            </h2>
          </div>
          <Link to="/species" className="text-[11px] font-medium text-[#5E7E67] hover:text-[#14281D]">
            See all
          </Link>
        </div>

        <ul className="space-y-3">
          {suggestedSpecies.map((sp) => (
            <li key={sp.id}>
              <Link
                to={`/species/${sp.slug}`}
                className="flex items-center gap-2.5 group"
              >
                <SpeciesAvatar src={sp.image_url} alt={sp.common_name} size="sm" />
                <div className="min-w-0 flex-1">
                  <span className="text-xs font-semibold text-[#14281D] group-hover:underline truncate block">
                    {sp.common_name}
                  </span>
                  <span className="text-[11px] italic text-[#5E7E67] truncate block">
                    {sp.scientific_name}
                  </span>
                </div>
              </Link>
            </li>
          ))}
        </ul>
      </section>

      {/* Suggested Communities */}
      <section className="bg-white rounded-2xl border border-[#DCE5DC] p-5 space-y-3">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2">
            <Users className="w-4 h-4 text-[#1B3B2B]" />
            <h2 className="text-sm font-semibold text-[#14281D]">
              Communities
            </h2>
          </div>
          <Link to="/communities" className="text-[11px] font-medium text-[#5E7E67] hover:text-[#14281D]">
            Explore
          </Link>
        </div>

        <ul className="space-y-2.5">
          {suggestedCommunities.map((c) => (
            <li key={c.id}>
              <Link
                to={`/communities/${c.slug}`}
                className="block p-2.5 rounded-xl bg-[#F7F6F2] hover:bg-[#EEF3EE] transition-colors"
              >
                <span className="text-xs font-semibold text-[#14281D] block">
                  {c.name}
                </span>
                <span className="text-[11px] text-[#5E7E67]">
                  {c.species_ids?.length ?? 0} species &bull; {c.member_count ?? 0} members
                </span>
              </Link>
            </li>
          ))}
        </ul>
      </section>
    </aside>
  );
}
