export type OrganismGroup =
  | 'Flowering Plant'
  | 'Tree'
  | 'Pollinator'
  | 'Bird'
  | 'Mammal'
  | 'Fungus'
  | 'Insect'
  | 'Other';

export interface Taxonomy {
  kingdom?: string;
  phylum?: string;
  class?: string;
  order?: string;
  family?: string;
  genus?: string;
}

/**
 * Scientific species record sourced from GBIF / World Flora Online / iNaturalist.
 * Kept strictly separate from fictional social captions.
 */
export interface Species {
  id: string;
  slug: string;
  common_name: string;
  scientific_name: string;
  organism_group: OrganismGroup;
  description: string | null;
  taxonomy: Taxonomy;
  habitat: string | null;
  distribution: string | null;
  ecological_role: string | null;
  conservation_status: string | null;
  image_url: string | null;
  image_attribution: string | null;
  gbif_taxon_key: number | null;
  source_url: string;
}

export type InteractionType =
  | 'pollination'
  | 'herbivory'
  | 'seed_dispersal'
  | 'host_parasite'
  | 'mutualism';

/**
 * Documented ecological interaction sourced from GloBI or peer-reviewed literature.
 */
export interface EcologicalInteraction {
  id: string;
  source_species_id: string;
  target_species_id: string | null;
  target_organism_name: string;
  interaction_type: InteractionType;
  evidence_source: string;
  source_url: string;
  notes?: string | null;
}

export type PostType = 'anthropomorphic' | 'educational';

/**
 * Social layer post. Anthropomorphic captions are explicitly badged in UI
 * to distinguish storytelling from scientific facts.
 */
export interface Post {
  id: string;
  species_id: string;
  community_id: string | null;
  post_type: PostType;
  caption: string;
  scientific_fact: string | null;
  created_at: string;
  likes_count?: number;
  liked_by_me?: boolean;
  comments_count?: number;
}

export interface Comment {
  id: string;
  post_id: string;
  author_name: string;
  content: string;
  created_at: string;
}

export interface Community {
  id: string;
  slug: string;
  name: string;
  description: string;
  cover_image: string | null;
  image_attribution: string | null;
  species_ids?: string[];
  member_count?: number;
  joined_by_me?: boolean;
}
