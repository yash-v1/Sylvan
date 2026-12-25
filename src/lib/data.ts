import biodiversityData from '../data/biodiversity.json';
import { CURATED_COMMUNITIES, INITIAL_POSTS } from '../data/communitiesAndPosts';
import type {
  Community,
  EcologicalInteraction,
  Post,
  Species,
} from '../types/botanica';

interface RawSpecies extends Species {
  communities?: string[];
}

const rawSpecies = biodiversityData.species as RawSpecies[];
const rawInteractions = biodiversityData.interactions as EcologicalInteraction[];

export function getAllSpecies(): Species[] {
  return rawSpecies;
}

export function getSpeciesBySlug(slug: string): Species | undefined {
  return rawSpecies.find((s) => s.slug === slug || s.id === slug);
}

export function searchSpecies(query: string, group?: string): Species[] {
  const q = query.trim().toLowerCase();
  return rawSpecies.filter((s) => {
    const matchesGroup = !group || group === 'All' || s.organism_group === group;
    if (!matchesGroup) return false;
    if (!q) return true;
    return (
      s.common_name.toLowerCase().includes(q) ||
      s.scientific_name.toLowerCase().includes(q) ||
      (s.habitat?.toLowerCase().includes(q) ?? false) ||
      (s.taxonomy.family?.toLowerCase().includes(q) ?? false)
    );
  });
}

export function getAllInteractions(): EcologicalInteraction[] {
  return rawInteractions;
}

export function getInteractionsForSpecies(speciesId: string): Array<{
  interaction: EcologicalInteraction;
  otherSpecies: Species | undefined;
  direction: 'outgoing' | 'incoming';
}> {
  return rawInteractions
    .filter(
      (i) => i.source_species_id === speciesId || i.target_species_id === speciesId
    )
    .map((interaction) => {
      const isOutgoing = interaction.source_species_id === speciesId;
      const otherId = isOutgoing
        ? interaction.target_species_id
        : interaction.source_species_id;
      return {
        interaction,
        otherSpecies: otherId ? getSpeciesBySlug(otherId) : undefined,
        direction: isOutgoing ? 'outgoing' : 'incoming',
      };
    });
}

export function getCommunitiesForSpecies(speciesId: string): Community[] {
  return CURATED_COMMUNITIES.filter((c) => c.species_ids?.includes(speciesId));
}

export function getAllCommunities(): Community[] {
  return CURATED_COMMUNITIES;
}

export function getInitialPosts(): Post[] {
  return INITIAL_POSTS;
}

export const INTERACTION_LABELS: Record<
  EcologicalInteraction['interaction_type'],
  { label: string; colorClass: string; hex: string }
> = {
  pollination: {
    label: 'Pollination',
    colorClass: 'bg-amber-50 text-amber-800 border-amber-200',
    hex: '#D97706',
  },
  herbivory: {
    label: 'Herbivory',
    colorClass: 'bg-emerald-50 text-emerald-800 border-emerald-200',
    hex: '#059669',
  },
  seed_dispersal: {
    label: 'Seed Dispersal',
    colorClass: 'bg-sky-50 text-sky-800 border-sky-200',
    hex: '#0284C7',
  },
  host_parasite: {
    label: 'Host / Parasite',
    colorClass: 'bg-rose-50 text-rose-800 border-rose-200',
    hex: '#E11D48',
  },
  mutualism: {
    label: 'Mutualism',
    colorClass: 'bg-violet-50 text-violet-800 border-violet-200',
    hex: '#7C3AED',
  },
};
