import { useState, type FormEvent } from 'react';
import { Link, useParams } from 'react-router-dom';
import {
  ArrowLeft,
  BookOpen,
  Compass,
  ExternalLink,
  FlaskConical,
  Globe2,
  MapPin,
  Network,
  Plus,
  ShieldAlert,
  Users,
} from 'lucide-react';
import {
  getCommunitiesForSpecies,
  getInteractionsForSpecies,
  getSpeciesBySlug,
  INTERACTION_LABELS,
} from '../lib/data';
import {
  addFieldNote,
  loadFieldNotes,
  type FieldNote,
} from '../lib/socialStore';
import { SpeciesAvatar } from '../components/species/SpeciesAvatar';

export function SpeciesProfilePage() {
  const { slug } = useParams<{ slug: string }>();
  const species = slug ? getSpeciesBySlug(slug) : undefined;
  const [noteText, setNoteText] = useState('');
  const [notes, setNotes] = useState<FieldNote[]>(() =>
    species ? loadFieldNotes(species.id) : []
  );

  if (!species) {
    return (
      <div className="max-w-xl mx-auto pt-24 px-5 text-center space-y-3">
        <h1 className="font-editorial text-3xl font-medium text-[var(--ink-primary)]">
          Dossier Not Found
        </h1>
        <Link
          to="/species"
          className="inline-flex items-center gap-2 px-5 py-2 rounded-full bg-[#122D25] text-[#D9F36A] text-xs font-semibold"
        >
          <ArrowLeft className="w-4 h-4" />
          Back to Archive
        </Link>
      </div>
    );
  }

  const connections = getInteractionsForSpecies(species.id);
  const communities = getCommunitiesForSpecies(species.id);

  const taxonomyEntries = [
    ['Kingdom', species.taxonomy.kingdom],
    ['Phylum', species.taxonomy.phylum],
    ['Class', species.taxonomy.class],
    ['Order', species.taxonomy.order],
    ['Family', species.taxonomy.family],
    ['Genus', species.taxonomy.genus],
  ].filter(([, value]) => Boolean(value));

  function handleSaveNote(e: FormEvent) {
    e.preventDefault();
    if (!noteText.trim() || !species) return;
    const created = addFieldNote(species.id, noteText);
    setNotes((prev) => [created, ...prev]);
    setNoteText('');
  }

  return (
    <div className="space-y-12">
      {/* Full-Bleed 50/50 Split-Screen Botanical Dossier Hero */}
      <section className="grid grid-cols-1 lg:grid-cols-12 min-h-[56vh] border-b border-[var(--border-hairline)]">
        <div className="lg:col-span-6 relative min-h-[320px] lg:min-h-[56vh] bg-[#122D25] overflow-hidden">
          {species.image_url ? (
            <img
              src={species.image_url}
              alt={species.common_name}
              className="absolute inset-0 w-full h-full object-cover"
            />
          ) : (
            <div className="w-full h-full flex items-center justify-center">
              <SpeciesAvatar src={null} alt={species.common_name} size="xl" />
            </div>
          )}
          <div className="absolute inset-0 bg-gradient-to-t from-black/75 via-transparent to-black/20" />
          {species.image_attribution && (
            <p className="absolute bottom-4 left-5 right-5 text-[10px] text-white/80">
              {species.image_attribution}
            </p>
          )}
        </div>

        <div className="lg:col-span-6 px-6 sm:px-12 py-12 lg:py-16 flex flex-col justify-between bg-[var(--bg-surface)]">
          <div className="space-y-4">
            <Link
              to="/species"
              className="inline-flex items-center gap-1.5 font-mono-tech text-[10px] uppercase tracking-widest text-[var(--ink-muted)] hover:text-[var(--ink-primary)]"
            >
              <ArrowLeft className="w-3.5 h-3.5" />
              Species Archive
            </Link>

            <div className="flex flex-wrap items-center gap-2 pt-2">
              <span className="font-mono-tech text-[10px] uppercase tracking-widest px-3 py-1 rounded-full bg-[#122D25] text-[#D9F36A]">
                {species.organism_group}
              </span>
              {species.gbif_taxon_key && (
                <span className="font-mono-tech text-[10px] text-[var(--ink-muted)]">
                  GBIF #{species.gbif_taxon_key}
                </span>
              )}
            </div>

            <h1 className="font-editorial text-4xl sm:text-6xl font-medium tracking-tight text-[var(--ink-primary)] leading-[1.02]">
              {species.common_name}
            </h1>
            <p className="font-editorial italic text-xl sm:text-2xl text-[var(--ink-secondary)]">
              {species.scientific_name}
            </p>

            {species.ecological_role && (
              <p className="text-sm text-[var(--ink-primary)] leading-relaxed pt-2 max-w-xl">
                {species.ecological_role}
              </p>
            )}
            {species.description && (
              <p className="text-xs text-[var(--ink-secondary)] leading-relaxed max-w-xl">
                {species.description}
              </p>
            )}
          </div>

          <div className="flex flex-wrap items-center gap-2.5 pt-8">
            <Link
              to={`/explore?focus=${species.slug}`}
              className="inline-flex items-center gap-1.5 px-5 py-2.5 rounded-full btn-primary text-xs"
            >
              <Compass className="w-3.5 h-3.5" />
              Trace in Ecology Lab
            </Link>
            <Link
              to={`/what-if?species=${species.slug}`}
              className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-full btn-secondary text-xs"
            >
              <FlaskConical className="w-3.5 h-3.5 text-[#EF865D]" />
              Run What If?
            </Link>
          </div>
        </div>
      </section>

      {/* Open Dossier Content */}
      <div className="max-w-[1320px] mx-auto px-5 sm:px-10 grid grid-cols-1 lg:grid-cols-12 gap-10 items-start">
        <div className="lg:col-span-7 space-y-10">
          <section className="space-y-4">
            <div className="flex items-center justify-between pb-2 border-b border-[var(--border-hairline)]">
              <h2 className="font-editorial text-3xl font-medium text-[var(--ink-primary)] flex items-center gap-2">
                <Network className="w-5 h-5 text-[#7665C7]" />
                Documented Connections ({connections.length})
              </h2>
              <span className="font-mono-tech text-[10px] uppercase tracking-widest text-[var(--ink-muted)]">
                GloBI Verified
              </span>
            </div>

            {connections.length === 0 ? (
              <p className="text-xs text-[var(--ink-secondary)]">
                No interactions within the current 26-species network were returned for this taxon.
              </p>
            ) : (
              <ul className="divide-y divide-[var(--border-hairline)]">
                {connections.map(({ interaction, otherSpecies, direction }) => {
                  const meta = INTERACTION_LABELS[interaction.interaction_type];
                  return (
                    <li
                      key={interaction.id}
                      className="py-3.5 first:pt-0 last:pb-0 flex items-center justify-between gap-3"
                    >
                      <div className="flex items-center gap-3 min-w-0">
                        <SpeciesAvatar
                          src={otherSpecies?.image_url ?? null}
                          alt={otherSpecies?.common_name ?? interaction.target_organism_name}
                          size="sm"
                        />
                        <div className="min-w-0">
                          {otherSpecies ? (
                            <Link
                              to={`/species/${otherSpecies.slug}`}
                              className="text-sm font-semibold text-[var(--ink-primary)] hover:underline truncate block"
                            >
                              {otherSpecies.common_name}
                            </Link>
                          ) : (
                            <span className="text-sm font-semibold text-[var(--ink-primary)] truncate block">
                              {interaction.target_organism_name}
                            </span>
                          )}
                          <span className="text-xs italic text-[var(--ink-secondary)] block truncate">
                            {otherSpecies?.scientific_name} &bull;{' '}
                            {direction === 'outgoing' ? 'Acts on' : 'Connected from'}
                          </span>
                        </div>
                      </div>

                      <div className="flex items-center gap-2 shrink-0">
                        <span
                          className={`text-[11px] font-medium px-2.5 py-0.5 rounded-full border ${meta.colorClass}`}
                        >
                          {meta.label}
                        </span>
                        <a
                          href={interaction.source_url}
                          target="_blank"
                          rel="noreferrer"
                          className="p-1.5 rounded-lg text-[var(--ink-muted)] hover:text-[var(--ink-primary)] transition-colors"
                        >
                          <ExternalLink className="w-3.5 h-3.5" />
                        </a>
                      </div>
                    </li>
                  );
                })}
              </ul>
            )}
          </section>

          <section className="space-y-4 pt-4 border-t border-[var(--border-hairline)]">
            <h2 className="font-editorial text-2xl font-medium text-[var(--ink-primary)] flex items-center gap-2">
              <BookOpen className="w-4 h-4 text-[#EF865D]" />
              Personal Field Journal
            </h2>

            <form onSubmit={handleSaveNote} className="flex gap-2">
              <input
                type="text"
                value={noteText}
                onChange={(e) => setNoteText(e.target.value)}
                placeholder={`Record an observation for ${species.common_name}…`}
                className="flex-1 px-4 py-2.5 rounded-full bg-[var(--bg-surface)] border border-[var(--border-hairline)] text-xs text-[var(--ink-primary)] placeholder:text-[var(--ink-muted)] focus:outline-none focus:border-[var(--accent-forest)]"
              />
              <button
                type="submit"
                disabled={!noteText.trim()}
                className="inline-flex items-center gap-1 px-5 py-2.5 rounded-full btn-primary text-xs"
              >
                <Plus className="w-3.5 h-3.5" />
                Save
              </button>
            </form>

            {notes.length > 0 && (
              <ul className="space-y-2">
                {notes.map((n) => (
                  <li
                    key={n.id}
                    className="p-3.5 rounded-2xl bg-[var(--bg-surface)] border border-[var(--border-hairline)] text-xs text-[var(--ink-primary)]"
                  >
                    <p>{n.text}</p>
                    <span className="font-mono-tech text-[10px] text-[var(--ink-muted)] mt-1 block">
                      {new Date(n.created_at).toLocaleDateString()}
                    </span>
                  </li>
                ))}
              </ul>
            )}
          </section>
        </div>

        <aside className="lg:col-span-5 lg:pl-8 lg:border-l lg:border-[var(--border-hairline)] space-y-7">
          <section className="space-y-3 pb-6 border-b border-[var(--border-hairline)]">
            <span className="font-mono-tech text-[10px] uppercase tracking-widest text-[var(--ink-muted)] block">
              Ecological Metadata
            </span>
            <div className="space-y-3 text-xs">
              <div className="flex items-start gap-2.5">
                <MapPin className="w-4 h-4 text-[#EF865D] mt-0.5 shrink-0" />
                <div>
                  <span className="font-semibold text-[var(--ink-primary)] block">Habitat</span>
                  <span className="text-[var(--ink-secondary)]">{species.habitat || 'Unknown'}</span>
                </div>
              </div>
              <div className="flex items-start gap-2.5">
                <Globe2 className="w-4 h-4 text-[#A7C8B0] mt-0.5 shrink-0" />
                <div>
                  <span className="font-semibold text-[var(--ink-primary)] block">Distribution</span>
                  <span className="text-[var(--ink-secondary)]">
                    {species.distribution || 'See GBIF occurrence records'}
                  </span>
                </div>
              </div>
              <div className="flex items-start gap-2.5">
                <ShieldAlert className="w-4 h-4 text-[#D9F36A] mt-0.5 shrink-0" />
                <div>
                  <span className="font-semibold text-[var(--ink-primary)] block">Conservation Status</span>
                  <span className="text-[var(--ink-secondary)]">
                    {species.conservation_status || 'Unknown'}
                  </span>
                </div>
              </div>
            </div>
          </section>

          <section className="space-y-3 pb-6 border-b border-[var(--border-hairline)]">
            <span className="font-mono-tech text-[10px] uppercase tracking-widest text-[var(--ink-muted)] block">
              Taxonomic Ladder
            </span>
            {taxonomyEntries.length === 0 ? (
              <p className="text-xs text-[var(--ink-secondary)]">Unknown</p>
            ) : (
              <dl className="divide-y divide-[var(--border-hairline)] text-xs">
                {taxonomyEntries.map(([rank, val]) => (
                  <div key={rank} className="flex items-center justify-between py-2">
                    <dt className="text-[var(--ink-muted)]">{rank}</dt>
                    <dd className="font-medium text-[var(--ink-primary)]">{val}</dd>
                  </div>
                ))}
              </dl>
            )}
          </section>

          <section className="space-y-3 pb-6 border-b border-[var(--border-hairline)]">
            <span className="font-mono-tech text-[10px] uppercase tracking-widest text-[var(--ink-muted)] flex items-center gap-1.5">
              <Users className="w-3.5 h-3.5" />
              Habitat Biomes
            </span>
            {communities.length === 0 ? (
              <p className="text-xs text-[var(--ink-secondary)]">Not assigned to a biome yet.</p>
            ) : (
              <div className="flex flex-wrap gap-2">
                {communities.map((c) => (
                  <Link
                    key={c.id}
                    to={`/communities/${c.slug}`}
                    className="px-3 py-1.5 rounded-full bg-[var(--bg-surface)] border border-[var(--border-hairline)] text-[var(--ink-primary)] hover:bg-[var(--bg-subtle)] text-xs font-medium transition-colors"
                  >
                    {c.name}
                  </Link>
                ))}
              </div>
            )}
          </section>

          <section className="space-y-2">
            <span className="font-mono-tech text-[10px] uppercase tracking-widest text-[var(--ink-muted)] block">
              Primary Sources
            </span>
            <ul className="space-y-2 text-xs">
              <li>
                <a
                  href={species.source_url}
                  target="_blank"
                  rel="noreferrer"
                  className="inline-flex items-center gap-1.5 text-[var(--ink-primary)] hover:underline font-medium"
                >
                  GBIF Species Record
                  <ExternalLink className="w-3 h-3" />
                </a>
              </li>
              <li>
                <a
                  href={`https://www.globalbioticinteractions.org/?sourceTaxon=${encodeURIComponent(
                    species.scientific_name
                  )}`}
                  target="_blank"
                  rel="noreferrer"
                  className="inline-flex items-center gap-1.5 text-[var(--ink-primary)] hover:underline font-medium"
                >
                  GloBI Biotic Interactions
                  <ExternalLink className="w-3 h-3" />
                </a>
              </li>
            </ul>
          </section>
        </aside>
      </div>
    </div>
  );
}
