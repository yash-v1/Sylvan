import { useState, type FormEvent } from 'react';
import { Link, useParams } from 'react-router-dom';
import {
  ArrowLeft,
  BookOpen,
  ChevronDown,
  ChevronUp,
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
import { FieldAnnotation, LivingVeinsCorner } from '../components/ui/LivingMotifs';

export function SpeciesProfilePage() {
  const { slug } = useParams<{ slug: string }>();
  const species = slug ? getSpeciesBySlug(slug) : undefined;
  const [noteText, setNoteText] = useState('');
  const [notes, setNotes] = useState<FieldNote[]>(() =>
    species ? loadFieldNotes(species.id) : []
  );
  const [openSection, setOpenSection] = useState<'taxonomy' | 'distribution' | 'journal' | null>('taxonomy');

  if (!species) {
    return (
      <div className="max-w-xl mx-auto py-16 text-center space-y-3">
        <h1 className="font-editorial text-3xl font-medium text-[var(--ink-primary)]">
          Dossier Not Found
        </h1>
        <Link
          to="/species"
          className="inline-flex items-center gap-2 px-5 py-2 rounded-full btn-primary text-xs"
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
    <div className="space-y-14">
      <div>
        <Link
          to="/species"
          className="inline-flex items-center gap-1.5 font-mono-tech text-[11px] uppercase tracking-wider text-[var(--ink-secondary)] hover:text-[var(--ink-primary)]"
        >
          <ArrowLeft className="w-3.5 h-3.5" />
          Species Archive
        </Link>
      </div>

      {/* Image-First Natural History Hero */}
      <section className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12 items-center">
        <div className="lg:col-span-6 relative aspect-[4/3] rounded-2xl overflow-hidden bg-[var(--bg-elevated)] animate-specimen-reveal">
          {species.image_url ? (
            <img
              src={species.image_url}
              alt={species.common_name}
              className="w-full h-full object-cover"
            />
          ) : (
            <div className="w-full h-full flex items-center justify-center">
              <SpeciesAvatar src={null} alt={species.common_name} size="xl" />
            </div>
          )}
          <LivingVeinsCorner className="w-24 h-24 absolute top-3 left-3 text-[var(--accent-gold)] opacity-85" />
          {species.image_attribution && (
            <div className="absolute bottom-0 inset-x-0 bg-gradient-to-t from-black/75 to-transparent px-5 py-3">
              <p className="text-[10px] text-white/85 leading-snug">
                {species.image_attribution}
              </p>
            </div>
          )}
        </div>

        <div className="lg:col-span-6 space-y-5">
          <div className="flex flex-wrap items-center gap-2.5">
            <span className="font-mono-tech text-[10px] uppercase tracking-widest text-[var(--accent-secondary)]">
              {species.organism_group}
            </span>
            {species.gbif_taxon_key && (
              <span className="font-mono-tech text-[10px] text-[var(--ink-secondary)]">
                &bull; GBIF #{species.gbif_taxon_key}
              </span>
            )}
          </div>

          <div>
            <h1 className="font-editorial text-4xl sm:text-5xl font-medium tracking-tight text-[var(--ink-primary)] leading-[1.04]">
              {species.common_name}
            </h1>
            <p className="font-editorial italic text-xl sm:text-2xl text-[var(--ink-secondary)] mt-1">
              {species.scientific_name}
            </p>
          </div>

          {species.ecological_role && (
            <p className="text-sm text-[var(--ink-primary)] leading-relaxed">
              {species.ecological_role}
            </p>
          )}

          <div className="space-y-2 py-3 border-y border-[var(--border-hairline)]">
            <FieldAnnotation label="Habitat" value={species.habitat || 'Unknown'} />
            <FieldAnnotation label="Conservation" value={species.conservation_status || 'Unknown'} />
          </div>

          <div className="flex flex-wrap items-center gap-2.5 pt-1">
            <Link
              to={`/explore?focus=${species.slug}`}
              className="inline-flex items-center gap-1.5 px-5 py-2.5 rounded-full btn-primary text-xs"
            >
              <Compass className="w-3.5 h-3.5" />
              Trace in Network
            </Link>
            <Link
              to={`/what-if?species=${species.slug}`}
              className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-full btn-secondary text-xs"
            >
              <FlaskConical className="w-3.5 h-3.5 text-[var(--accent-secondary)]" />
              Run What If?
            </Link>
          </div>
        </div>
      </section>

      {/* Connections + Progressive Disclosure Accordions */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 items-start">
        <div className="lg:col-span-7 space-y-6">
          <div className="flex items-center justify-between pb-2 border-b border-[var(--border-hairline)]">
            <h2 className="font-editorial text-3xl font-medium text-[var(--ink-primary)] flex items-center gap-2">
              <Network className="w-5 h-5 text-[var(--accent-primary)]" />
              Ecological Connections ({connections.length})
            </h2>
            <span className="font-mono-tech text-[10px] uppercase tracking-widest text-[var(--ink-secondary)]">
              GloBI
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
                            className="text-sm font-semibold text-[var(--ink-primary)] hover:text-[var(--accent-primary)] hover:underline truncate block"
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
                        className="p-1.5 rounded-full btn-tertiary"
                      >
                        <ExternalLink className="w-3.5 h-3.5" />
                      </a>
                    </div>
                  </li>
                );
              })}
            </ul>
          )}
        </div>

        {/* Progressive Reference Accordion Column */}
        <aside className="lg:col-span-5 lg:pl-10 lg:border-l lg:border-[var(--border-hairline)] divide-y divide-[var(--border-hairline)]">
          {/* 1. Taxonomy */}
          <div className="pb-4">
            <button
              type="button"
              onClick={() => setOpenSection((s) => (s === 'taxonomy' ? null : 'taxonomy'))}
              className="w-full flex items-center justify-between py-2 text-left"
            >
              <span className="font-mono-tech text-xs uppercase tracking-wider text-[var(--ink-primary)]">
                Taxonomic Classification
              </span>
              {openSection === 'taxonomy' ? (
                <ChevronUp className="w-4 h-4 text-[var(--ink-secondary)]" />
              ) : (
                <ChevronDown className="w-4 h-4 text-[var(--ink-secondary)]" />
              )}
            </button>
            {openSection === 'taxonomy' && (
              <dl className="pt-2 divide-y divide-[var(--border-hairline)] text-xs">
                {taxonomyEntries.map(([rank, val]) => (
                  <div key={rank} className="flex items-center justify-between py-2">
                    <dt className="text-[var(--ink-secondary)]">{rank}</dt>
                    <dd className="font-medium text-[var(--ink-primary)]">{val}</dd>
                  </div>
                ))}
              </dl>
            )}
          </div>

          {/* 2. Distribution, Biomes & Sources */}
          <div className="py-4">
            <button
              type="button"
              onClick={() => setOpenSection((s) => (s === 'distribution' ? null : 'distribution'))}
              className="w-full flex items-center justify-between py-2 text-left"
            >
              <span className="font-mono-tech text-xs uppercase tracking-wider text-[var(--ink-primary)]">
                Distribution, Biomes &amp; Sources
              </span>
              {openSection === 'distribution' ? (
                <ChevronUp className="w-4 h-4 text-[var(--ink-secondary)]" />
              ) : (
                <ChevronDown className="w-4 h-4 text-[var(--ink-secondary)]" />
              )}
            </button>
            {openSection === 'distribution' && (
              <div className="pt-3 space-y-4 text-xs">
                <div className="flex items-start gap-2">
                  <Globe2 className="w-4 h-4 text-[var(--accent-primary)] shrink-0 mt-0.5" />
                  <span className="text-[var(--ink-secondary)]">
                    {species.distribution || 'See GBIF occurrence records for full locality data.'}
                  </span>
                </div>
                <div className="flex items-start gap-2">
                  <MapPin className="w-4 h-4 text-[var(--accent-secondary)] shrink-0 mt-0.5" />
                  <span className="text-[var(--ink-secondary)]">{species.habitat || 'Unknown'}</span>
                </div>
                <div className="flex items-start gap-2">
                  <ShieldAlert className="w-4 h-4 text-[var(--accent-gold)] shrink-0 mt-0.5" />
                  <span className="text-[var(--ink-secondary)]">
                    Conservation: {species.conservation_status || 'Unknown'}
                  </span>
                </div>
                {communities.length > 0 && (
                  <div className="flex flex-wrap gap-1.5 pt-1">
                    <Users className="w-3.5 h-3.5 text-[var(--ink-secondary)] mr-1 self-center" />
                    {communities.map((c) => (
                      <Link
                        key={c.id}
                        to={`/communities/${c.slug}`}
                        className="px-3 py-1 rounded-full btn-secondary text-[11px]"
                      >
                        {c.name}
                      </Link>
                    ))}
                  </div>
                )}
                <div className="flex flex-wrap gap-4 pt-2">
                  <a
                    href={species.source_url}
                    target="_blank"
                    rel="noreferrer"
                    className="inline-flex items-center gap-1 text-[var(--accent-primary)] hover:underline font-medium"
                  >
                    GBIF Record <ExternalLink className="w-3 h-3" />
                  </a>
                  <a
                    href={`https://www.globalbioticinteractions.org/?sourceTaxon=${encodeURIComponent(
                      species.scientific_name
                    )}`}
                    target="_blank"
                    rel="noreferrer"
                    className="inline-flex items-center gap-1 text-[var(--accent-primary)] hover:underline font-medium"
                  >
                    GloBI Records <ExternalLink className="w-3 h-3" />
                  </a>
                </div>
              </div>
            )}
          </div>

          {/* 3. Personal Field Journal */}
          <div className="pt-4">
            <button
              type="button"
              onClick={() => setOpenSection((s) => (s === 'journal' ? null : 'journal'))}
              className="w-full flex items-center justify-between py-2 text-left"
            >
              <span className="font-mono-tech text-xs uppercase tracking-wider text-[var(--ink-primary)] flex items-center gap-1.5">
                <BookOpen className="w-3.5 h-3.5 text-[var(--accent-secondary)]" />
                Field Journal ({notes.length})
              </span>
              {openSection === 'journal' ? (
                <ChevronUp className="w-4 h-4 text-[var(--ink-secondary)]" />
              ) : (
                <ChevronDown className="w-4 h-4 text-[var(--ink-secondary)]" />
              )}
            </button>
            {openSection === 'journal' && (
              <div className="pt-3 space-y-3">
                <form onSubmit={handleSaveNote} className="flex gap-2">
                  <input
                    type="text"
                    value={noteText}
                    onChange={(e) => setNoteText(e.target.value)}
                    placeholder={`Note for ${species.common_name}…`}
                    className="flex-1 px-3.5 py-2 rounded-full bg-[var(--bg-surface)] border border-[var(--border-hairline)] text-xs text-[var(--ink-primary)] placeholder:text-[var(--ink-secondary)] focus:outline-none focus:border-[var(--accent-primary)]"
                  />
                  <button
                    type="submit"
                    disabled={!noteText.trim()}
                    className="inline-flex items-center gap-1 px-4 py-2 rounded-full btn-primary text-xs"
                  >
                    <Plus className="w-3.5 h-3.5" />
                    Save
                  </button>
                </form>

                {notes.length > 0 && (
                  <ul className="divide-y divide-[var(--border-hairline)]">
                    {notes.map((n) => (
                      <li key={n.id} className="py-2.5 text-xs text-[var(--ink-primary)]">
                        <p>{n.text}</p>
                        <span className="font-mono-tech text-[10px] text-[var(--ink-secondary)] mt-0.5 block">
                          {new Date(n.created_at).toLocaleDateString()}
                        </span>
                      </li>
                    ))}
                  </ul>
                )}
              </div>
            )}
          </div>
        </aside>
      </div>
    </div>
  );
}
