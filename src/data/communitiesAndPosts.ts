import type { Community, Post } from '../types/botanica';

export const CURATED_COMMUNITIES: Community[] = [
  {
    id: 'pollinator-networks',
    slug: 'pollinator-networks',
    name: 'Pollinator Networks',
    description:
      'Flowering plants and the bees, butterflies, and bats that transfer pollen across meadows, orchards, and forests.',
    cover_image: null,
    image_attribution: null,
    species_ids: [
      'helianthus-annuus',
      'asclepias-syriaca',
      'taraxacum-officinale',
      'lavandula-angustifolia',
      'trifolium-pratense',
      'apis-mellifera',
      'bombus-terrestris',
      'danaus-plexippus',
      'vanessa-cardui',
      'malus-domestica',
      'avicennia-germinans',
      'mangifera-indica',
      'apis-cerana',
    ],
    member_count: 142,
  },
  {
    id: 'mangrove-ecosystems',
    slug: 'mangrove-ecosystems',
    name: 'Mangrove Ecosystems',
    description:
      'Salt-tolerant coastal trees, intertidal crabs, and wading birds forming resilient shoreline buffers.',
    cover_image: null,
    image_attribution: null,
    species_ids: [
      'rhizophora-mangle',
      'avicennia-germinans',
      'laguncularia-racemosa',
      'aratus-pisonii',
      'eudocimus-albus',
    ],
    member_count: 89,
  },
  {
    id: 'western-ghats',
    slug: 'western-ghats',
    name: 'Western Ghats',
    description:
      'Tropical moist forests and spice-bearing understories supporting flying foxes, native honey bees, and keystone figs.',
    cover_image: null,
    image_attribution: null,
    species_ids: [
      'ficus-benghalensis',
      'artocarpus-heterophyllus',
      'mangifera-indica',
      'elettaria-cardamomum',
      'pteropus-giganteus',
      'apis-cerana',
    ],
    member_count: 116,
  },
  {
    id: 'temperate-woodlands',
    slug: 'temperate-woodlands',
    name: 'Temperate Woodlands',
    description:
      'Canopy oaks and beeches linked underground by mycorrhizal fungi and above ground by acorn-dispersing birds and mammals.',
    cover_image: null,
    image_attribution: null,
    species_ids: [
      'quercus-robur',
      'fagus-sylvatica',
      'malus-domestica',
      'garrulus-glandarius',
      'sciurus-vulgaris',
      'amanita-muscaria',
    ],
    member_count: 98,
  },
  {
    id: 'grassland-biodiversity',
    slug: 'grassland-biodiversity',
    name: 'Grassland Biodiversity',
    description:
      'Open-meadow wildflowers and migratory butterflies sustaining rich prairie and pasture food webs.',
    cover_image: null,
    image_attribution: null,
    species_ids: [
      'helianthus-annuus',
      'asclepias-syriaca',
      'taraxacum-officinale',
      'trifolium-pratense',
      'apis-mellifera',
      'bombus-terrestris',
      'danaus-plexippus',
      'vanessa-cardui',
    ],
    member_count: 74,
  },
  {
    id: 'medicinal-plants',
    slug: 'medicinal-plants',
    name: 'Medicinal Plants',
    description:
      'Aromatic and alkaloid-rich flora studied in traditional and modern botanical sciences.',
    cover_image: null,
    image_attribution: null,
    species_ids: [
      'lavandula-angustifolia',
      'ficus-benghalensis',
      'elettaria-cardamomum',
    ],
    member_count: 63,
  },
];

export const INITIAL_POSTS: Post[] = [
  {
    id: 'post-sunflower-1',
    species_id: 'helianthus-annuus',
    community_id: 'pollinator-networks',
    post_type: 'anthropomorphic',
    caption: 'Had a busy day. The pollinators are everywhere today!',
    scientific_fact:
      'Helianthus annuus flower heads consist of hundreds of tiny disc florets that open sequentially from the outer ring inward, offering sustained pollen and nectar for Apis mellifera and Bombus terrestris.',
    created_at: '2026-12-25T09:30:00Z',
    likes_count: 34,
    comments_count: 2,
  },
  {
    id: 'post-mangrove-1',
    species_id: 'rhizophora-mangle',
    community_id: 'mangrove-ecosystems',
    post_type: 'anthropomorphic',
    caption: 'Another reminder that coastal ecosystems need protection.',
    scientific_fact:
      'Rhizophora mangle aerial prop roots dissipate wave energy, trap coastal sediment, and shelter juvenile reef fish and mangrove tree crabs (Aratus pisonii).',
    created_at: '2026-12-25T07:15:00Z',
    likes_count: 48,
    comments_count: 1,
  },
  {
    id: 'post-oak-1',
    species_id: 'quercus-robur',
    community_id: 'temperate-woodlands',
    post_type: 'anthropomorphic',
    caption: 'Some of my oldest neighbours have been around for centuries.',
    scientific_fact:
      'Quercus robur forms ectomycorrhizal partnerships with woodland fungi such as Amanita muscaria and relies on Eurasian Jays (Garrulus glandarius) to scatter-hoard acorns.',
    created_at: '2026-12-24T18:45:00Z',
    likes_count: 41,
    comments_count: 1,
  },
  {
    id: 'post-milkweed-1',
    species_id: 'asclepias-syriaca',
    community_id: 'grassland-biodiversity',
    post_type: 'educational',
    caption:
      'Monarch caterpillars feed exclusively on milkweed leaves, sequestering cardiac glycosides that deter predators throughout adulthood.',
    scientific_fact:
      'Documented herbivory and pollination relationship between Danaus plexippus and Asclepias syriaca.',
    created_at: '2026-12-24T14:20:00Z',
    likes_count: 29,
    comments_count: 0,
  },
  {
    id: 'post-banyan-1',
    species_id: 'ficus-benghalensis',
    community_id: 'western-ghats',
    post_type: 'educational',
    caption:
      'Banyan figs fruit asynchronously across the year, acting as a reliable food bridge for frugivores like the Indian Flying Fox (Pteropus giganteus).',
    scientific_fact:
      'Documented frugivory and seed-dispersal association in tropical South Asian forests.',
    created_at: '2026-12-23T11:10:00Z',
    likes_count: 37,
    comments_count: 0,
  },
];
