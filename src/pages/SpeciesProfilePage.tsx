import { Link, useParams } from 'react-router-dom';
import {
  ArrowLeft,
  Compass,
  ExternalLink,
  FlaskConical,
  Globe2,
  Leaf,
  MapPin,
  Network,
  ShieldAlert,
  Users,
} from 'lucide-react';
import {
  getCommunitiesForSpecies,
  getInteractionsForSpecies,
  getSpeciesBySlug,
  INTERACTION_LABELS,
} from '../lib/data';
import { SpeciesAvatar } from '../components/species/SpeciesAvatar';

export function SpeciesProfilePage() {
  const { slug } = useParams<{ slug: string }>();
  const species = slug ? getSpeciesBySlug(slug) : undefined;

  if (!species) {
    return (
      <div className="bg-white rounded-2xl border border-[#DCE5DC] p-10 text-center space-y-3">
        <h1 className="text-xl font-semibold text-[#14281D]">
          Species Not Found
        </h1>
        <p className="text-sm text-[#5E7E67]">
          We couldn&apos;t find a profile matching &ldquo;{slug}&rdquo;.
        </p>
        <Link
          to="/species"
          className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-[#1B3B2B] text-white text-sm font-medium"
        >
          <ArrowLeft className="w-4 h-4" />
          Back to Profiles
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

  return (
    <div className="space-y-6">
      <div>
        <Link
          to="/species"
          className="inline-flex items-center gap-1.5 text-xs font-medium text-[#5E7E67] hover:text-[#14281D] transition-colors"
        >
          <ArrowLeft className="w-3.5 h-3.5" />
          All Species Profiles
        </Link>
      </div>

      {/* Social-style Profile Header Card */}
      <section className="bg-white rounded-2xl border border-[#DCE5DC] overflow-hidden">
        <div className="h-28 sm:h-36 bg-gradient-to-r from-[#14281D] via-[#1B3B2B] to-[#345E45] relative">
          <div className="absolute inset-0 opacity-15 bg-[radial-gradient(#ffffff_1px,transparent_1px)] [background-size:18px_18px]" />
        </div>

        <div className="px-6 pb-6">
          <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 -mt-12 relative z-10">
            <div className="flex items-end gap-4">
              <SpeciesAvatar
                src={species.image_url}
                alt={species.common_name}
                size="xl"
                className="ring-4 ring-white shadow-sm"
              />
              <div className="pb-1">
                <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full bg-[#EEF3EE] text-[#1B3B2B] text-xs font-medium mb-1">
                  <Leaf className="w-3 h-3" />
                  {species.organism_group}
                </span>
                <h1 className="text-2xl sm:text-3xl font-semibold tracking-tight text-[#14281D]">
                  {species.common_name}
                </h1>
                <p className="text-sm italic text-[#5E7E67]">
                  {species.scientific_name}
                </p>
              </div>
            </div>

            <div className="flex flex-wrap gap-2">
              <Link
                to={`/explore?focus=${species.slug}`}
                className="inline-flex items-center gap-1.5 px-4 py-2 rounded-full bg-[#EEF3EE] text-[#1B3B2B] hover:bg-[#DCE5DC] text-xs font-medium transition-colors"
              >
                <Compass className="w-3.5 h-3.5" />
                View in Network
              </Link>
              <Link
                to={`/what-if?species=${species.slug}`}
                className="inline-flex items-center gap-1.5 px-4 py-2 rounded-full bg-[#1B3B2B] text-white hover:bg-[#254F3A] text-xs font-medium transition-colors"
              >
                <FlaskConical className="w-3.5 h-3.5" />
                Simulate Removal
              </Link>
            </div>
          </div>

          {species.image_attribution && (
            <p className="text-[11px] text-[#7D9484] mt-3">
              Image: {species.image_attribution}
            </p>
          )}

          {species.ecological_role && (
            <p className="mt-4 text-sm text-[#263B2D] leading-relaxed">
              {species.ecological_role}
            </p>
          )}

          {species.description && (
            <p className="mt-2 text-xs text-[#5E7E67] leading-relaxed">
              {species.description}
            </p>
          )}

          {/* Quick Stats Row */}
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 mt-5 pt-5 border-t border-[#EEF3EE]">
            <div className="flex items-start gap-2.5">
              <MapPin className="w-4 h-4 text-[#5E7E67] mt-0.5 shrink-0" />
              <div>
                <span className="text-[11px] uppercase tracking-wider text-[#7D9484] font-medium block">
                  Habitat
                </span>
                <span className="text-xs text-[#14281D]">
                  {species.habitat || 'Unknown'}
                </span>
              </div>
            </div>

            <div className="flex items-start gap-2.5">
              <Globe2 className="w-4 h-4 text-[#5E7E67] mt-0.5 shrink-0" />
              <div>
                <span className="text-[11px] uppercase tracking-wider text-[#7D9484] font-medium block">
                  Distribution
                </span>
                <span className="text-xs text-[#14281D]">
                  {species.distribution || 'Broadly distributed / Not specified in GBIF summary'}
                </span>
              </div>
            </div>

            <div className="flex items-start gap-2.5">
              <ShieldAlert className="w-4 h-4 text-[#5E7E67] mt-0.5 shrink-0" />
              <div>
                <span className="text-[11px] uppercase tracking-wider text-[#7D9484] font-medium block">
                  Conservation Status
                </span>
                <span className="text-xs text-[#14281D]">
                  {species.conservation_status || 'Unknown'}
                </span>
              </div>
            </div>
          </div>
        </div>
      </section>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Left 2 Columns: Documented Ecological Connections */}
        <div className="lg:col-span-2 space-y-6">
          <section className="bg-white rounded-2xl border border-[#DCE5DC] p-6">
            <div className="flex items-center justify-between mb-4">
              <div className="flex items-center gap-2">
                <Network className="w-4 h-4 text-[#1B3B2B]" />
                <h2 className="text-base font-semibold text-[#14281D]">
                  Documented Ecological Connections ({connections.length})
                </h2>
              </div>
              <span className="text-[11px] text-[#5E7E67]">Source: GloBI</span>
            </div>

            {connections.length === 0 ? (
              <p className="text-sm text-[#5E7E67]">
                No interactions within the current 26-species network were returned for this taxon.
              </p>
            ) : (
              <ul className="divide-y divide-[#EEF3EE]">
                {connections.map(({ interaction, otherSpecies, direction }) => {
                  const meta = INTERACTION_LABELS[interaction.interaction_type];
                  return (
                    <li
                      key={interaction.id}
                      className="py-3.5 first:pt-0 last:pb-0 flex items-center justify-between gap-3"
                    >
                      <div className="flex items-center gap-3 min-w-0">
                        {otherSpecies ? (
                          <SpeciesAvatar
                            src={otherSpecies.image_url}
                            alt={otherSpecies.common_name}
                            size="sm"
                          />
                        ) : (
                          <SpeciesAvatar src={null} alt={interaction.target_organism_name} size="sm" />
                        )}
                        <div className="min-w-0">
                          {otherSpecies ? (
                            <Link
                              to={`/species/${otherSpecies.slug}`}
                              className="text-sm font-medium text-[#14281D] hover:text-[#254F3A] hover:underline truncate block"
                            >
                              {otherSpecies.common_name}
                            </Link>
                          ) : (
                            <span className="text-sm font-medium text-[#14281D] truncate block">
                              {interaction.target_organism_name}
                            </span>
                          )}
                          <span className="text-xs text-[#5E7E67] block truncate">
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
                          title={`View evidence on ${interaction.evidence_source}`}
                          className="p-1.5 rounded-lg text-[#5E7E67] hover:text-[#14281D] hover:bg-[#EEF3EE] transition-colors"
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
        </div>

        {/* Right Column: Taxonomy, Communities & Sources */}
        <div className="space-y-6">
          <section className="bg-white rounded-2xl border border-[#DCE5DC] p-6">
            <h2 className="text-sm font-semibold text-[#14281D] mb-3">
              Taxonomic Classification
            </h2>
            {taxonomyEntries.length === 0 ? (
              <p className="text-xs text-[#5E7E67]">Unknown</p>
            ) : (
              <dl className="space-y-2 text-xs">
                {taxonomyEntries.map(([rank, val]) => (
                  <div
                    key={rank}
                    className="flex items-center justify-between py-1 border-b border-[#F7F6F2] last:border-0"
                  >
                    <dt className="text-[#5E7E67]">{rank}</dt>
                    <dd className="font-medium text-[#14281D]">{val}</dd>
                  </div>
                ))}
              </dl>
            )}
          </section>

          <section className="bg-white rounded-2xl border border-[#DCE5DC] p-6">
            <div className="flex items-center gap-2 mb-3">
              <Users className="w-4 h-4 text-[#1B3B2B]" />
              <h2 className="text-sm font-semibold text-[#14281D]">
                Habitat Communities
              </h2>
            </div>
            {communities.length === 0 ? (
              <p className="text-xs text-[#5E7E67]">Not assigned to a community yet.</p>
            ) : (
              <div className="flex flex-wrap gap-2">
                {communities.map((c) => (
                  <Link
                    key={c.id}
                    to={`/communities/${c.slug}`}
                    className="px-3 py-1.5 rounded-xl bg-[#EEF3EE] text-[#1B3B2B] hover:bg-[#DCE5DC] text-xs font-medium transition-colors"
                  >
                    {c.name}
                  </Link>
                ))}
              </div>
            )}
          </section>

          <section className="bg-white rounded-2xl border border-[#DCE5DC] p-6">
            <h2 className="text-sm font-semibold text-[#14281D] mb-3">
              Source References
            </h2>
            <ul className="space-y-2 text-xs">
              <li>
                <a
                  href={species.source_url}
                  target="_blank"
                  rel="noreferrer"
                  className="inline-flex items-center gap-1.5 text-[#1B3B2B] hover:underline font-medium"
                >
                  GBIF Species Record
                  {species.gbif_taxon_key ? ` (#${species.gbif_taxon_key})` : ''}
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
                  className="inline-flex items-center gap-1.5 text-[#1B3B2B] hover:underline font-medium"
                >
                  GloBI Biotic Interactions
                  <ExternalLink className="w-3 h-3" />
                </a>
              </li>
            </ul>
          </section>
        </div>
      </div>
    </div>
  );
}
