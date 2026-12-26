/**
 * Seeds Supabase tables (species, communities, community_species, interactions, posts)
 * from src/data/biodiversity.json and initial community/post records.
 *
 * Usage: npm run seed:supabase
 * Requires VITE_SUPABASE_URL and SUPABASE_SERVICE_ROLE_KEY (or VITE_SUPABASE_ANON_KEY with insert RLS) in .env
 */

import fs from 'node:fs/promises';
import path from 'node:path';
import { createClient } from '@supabase/supabase-js';

async function loadEnv() {
  for (const file of ['.env', '.env.local']) {
    const envPath = path.resolve(file);
    try {
      const raw = (await fs.readFile(envPath, 'utf-8')).replace(/^\uFEFF/, '');
      for (const line of raw.split(/\r?\n/)) {
        const trimmed = line.trim();
        if (!trimmed || trimmed.startsWith('#')) continue;
        const eqIdx = trimmed.indexOf('=');
        if (eqIdx === -1) continue;
        const key = trimmed.slice(0, eqIdx).trim();
        const val = trimmed
          .slice(eqIdx + 1)
          .trim()
          .replace(/^['"\u2018\u2019\u201C\u201D]+|['"\u2018\u2019\u201C\u201D]+$/g, '')
          .trim();
        if (!process.env[key]) process.env[key] = val;
      }
    } catch {
      // File optional
    }
  }
}

const COMMUNITIES = [
  {
    slug: 'pollinator-networks',
    name: 'Pollinator Networks',
    description:
      'Flowering plants and the bees, butterflies, and bats that transfer pollen across meadows, orchards, and forests.',
    species_slugs: [
      'helianthus-annuus', 'asclepias-syriaca', 'taraxacum-officinale', 'lavandula-angustifolia',
      'trifolium-pratense', 'apis-mellifera', 'bombus-terrestris', 'danaus-plexippus',
      'vanessa-cardui', 'malus-domestica', 'avicennia-germinans', 'mangifera-indica', 'apis-cerana',
    ],
  },
  {
    slug: 'mangrove-ecosystems',
    name: 'Mangrove Ecosystems',
    description:
      'Salt-tolerant coastal trees, intertidal crabs, and wading birds forming resilient shoreline buffers.',
    species_slugs: [
      'rhizophora-mangle', 'avicennia-germinans', 'laguncularia-racemosa', 'aratus-pisonii', 'eudocimus-albus',
    ],
  },
  {
    slug: 'western-ghats',
    name: 'Western Ghats',
    description:
      'Tropical moist forests and spice-bearing understories supporting flying foxes, native honey bees, and keystone figs.',
    species_slugs: [
      'ficus-benghalensis', 'artocarpus-heterophyllus', 'mangifera-indica',
      'elettaria-cardamomum', 'pteropus-giganteus', 'apis-cerana',
    ],
  },
  {
    slug: 'temperate-woodlands',
    name: 'Temperate Woodlands',
    description:
      'Canopy oaks and beeches linked underground by mycorrhizal fungi and above ground by acorn-dispersing birds and mammals.',
    species_slugs: [
      'quercus-robur', 'fagus-sylvatica', 'malus-domestica', 'garrulus-glandarius', 'sciurus-vulgaris', 'amanita-muscaria',
    ],
  },
  {
    slug: 'grassland-biodiversity',
    name: 'Grassland Biodiversity',
    description:
      'Open-meadow wildflowers and migratory butterflies sustaining rich prairie and pasture food webs.',
    species_slugs: [
      'helianthus-annuus', 'asclepias-syriaca', 'taraxacum-officinale', 'trifolium-pratense',
      'apis-mellifera', 'bombus-terrestris', 'danaus-plexippus', 'vanessa-cardui',
    ],
  },
  {
    slug: 'medicinal-plants',
    name: 'Medicinal Plants',
    description:
      'Aromatic and alkaloid-rich flora studied in traditional and modern botanical sciences.',
    species_slugs: ['lavandula-angustifolia', 'ficus-benghalensis', 'elettaria-cardamomum'],
  },
];

const INITIAL_POSTS = [
  {
    species_slug: 'helianthus-annuus',
    community_slug: 'pollinator-networks',
    post_type: 'anthropomorphic',
    caption: 'Had a busy day. The pollinators are everywhere today!',
    scientific_fact:
      'Helianthus annuus flower heads consist of hundreds of tiny disc florets that open sequentially from the outer ring inward, offering sustained pollen and nectar for Apis mellifera and Bombus terrestris.',
  },
  {
    species_slug: 'rhizophora-mangle',
    community_slug: 'mangrove-ecosystems',
    post_type: 'anthropomorphic',
    caption: 'Another reminder that coastal ecosystems need protection.',
    scientific_fact:
      'Rhizophora mangle aerial prop roots dissipate wave energy, trap coastal sediment, and shelter juvenile reef fish and mangrove tree crabs (Aratus pisonii).',
  },
  {
    species_slug: 'quercus-robur',
    community_slug: 'temperate-woodlands',
    post_type: 'anthropomorphic',
    caption: 'Some of my oldest neighbours have been around for centuries.',
    scientific_fact:
      'Quercus robur forms ectomycorrhizal partnerships with woodland fungi such as Amanita muscaria and relies on Eurasian Jays (Garrulus glandarius) to scatter-hoard acorns.',
  },
  {
    species_slug: 'asclepias-syriaca',
    community_slug: 'grassland-biodiversity',
    post_type: 'educational',
    caption:
      'Monarch caterpillars feed exclusively on milkweed leaves, sequestering cardiac glycosides that deter predators throughout adulthood.',
    scientific_fact: 'Documented herbivory and pollination relationship between Danaus plexippus and Asclepias syriaca.',
  },
  {
    species_slug: 'ficus-benghalensis',
    community_slug: 'western-ghats',
    post_type: 'educational',
    caption:
      'Banyan figs fruit asynchronously across the year, acting as a reliable food bridge for frugivores like the Indian Flying Fox (Pteropus giganteus).',
    scientific_fact: 'Documented frugivory and seed-dispersal association in tropical South Asian forests.',
  },
];

async function main() {
  await loadEnv();

  const url = process.env.VITE_SUPABASE_URL || process.env.SUPABASE_URL;
  const key = process.env.SUPABASE_SERVICE_ROLE_KEY || process.env.VITE_SUPABASE_ANON_KEY;

  if (!url || !key || url.includes('your-project-id')) {
    console.error('Missing VITE_SUPABASE_URL or Supabase key in .env / .env.local');
    process.exit(1);
  }

  if (!/^https?:\/\//i.test(url)) {
    console.error(
      `Invalid VITE_SUPABASE_URL: "${url}"\n` +
        'It must be your Supabase Project HTTP URL (e.g. https://abcdefghijkl.supabase.co) from Project Settings -> API, not a postgresql:// string or bare domain.'
    );
    process.exit(1);
  }

  const cleanUrl = new URL(url).origin;
  const supabase = createClient(cleanUrl, key);
  const raw = JSON.parse(await fs.readFile(path.resolve('src/data/biodiversity.json'), 'utf-8'));

  console.log(`Seeding ${raw.species.length} species to Supabase...`);
  const speciesPayload = raw.species.map((s) => ({
    slug: s.slug,
    common_name: s.common_name,
    scientific_name: s.scientific_name,
    organism_group: s.organism_group,
    description: s.description,
    taxonomy: s.taxonomy,
    habitat: s.habitat,
    distribution: s.distribution,
    ecological_role: s.ecological_role,
    conservation_status: s.conservation_status,
    image_url: s.image_url,
    image_attribution: s.image_attribution,
    gbif_taxon_key: s.gbif_taxon_key,
    source_url: s.source_url,
  }));

  const { data: upsertedSpecies, error: spErr } = await supabase
    .from('species')
    .upsert(speciesPayload, { onConflict: 'slug' })
    .select('id, slug');

  if (spErr) {
    console.error('Species upsert failed:', spErr.message);
    console.error('Tip: Add SUPABASE_SERVICE_ROLE_KEY to .env for seeding protected tables.');
    process.exit(1);
  }

  const speciesIdBySlug = new Map(upsertedSpecies.map((s) => [s.slug, s.id]));
  console.log(`  ✓ ${speciesIdBySlug.size} species synced.`);

  console.log(`Seeding ${COMMUNITIES.length} communities...`);
  const { data: upsertedCommunities, error: comErr } = await supabase
    .from('communities')
    .upsert(
      COMMUNITIES.map((c) => ({ slug: c.slug, name: c.name, description: c.description })),
      { onConflict: 'slug' }
    )
    .select('id, slug');

  if (comErr) throw comErr;
  const communityIdBySlug = new Map(upsertedCommunities.map((c) => [c.slug, c.id]));

  const communitySpeciesRows = [];
  for (const c of COMMUNITIES) {
    const cid = communityIdBySlug.get(c.slug);
    for (const spSlug of c.species_slugs) {
      const sid = speciesIdBySlug.get(spSlug);
      if (cid && sid) communitySpeciesRows.push({ community_id: cid, species_id: sid });
    }
  }
  await supabase.from('community_species').upsert(communitySpeciesRows);
  console.log(`  ✓ ${communitySpeciesRows.length} community-species links synced.`);

  const { count: intCount } = await supabase
    .from('interactions')
    .select('*', { count: 'exact', head: true });

  if ((intCount ?? 0) === 0) {
    const intRows = raw.interactions
      .map((i) => ({
        source_species_id: speciesIdBySlug.get(i.source_species_id),
        target_species_id: i.target_species_id ? speciesIdBySlug.get(i.target_species_id) : null,
        target_organism_name: i.target_organism_name,
        interaction_type: i.interaction_type,
        evidence_source: i.evidence_source,
        source_url: i.source_url,
        notes: i.notes ?? null,
      }))
      .filter((r) => Boolean(r.source_species_id));

    const { error: intErr } = await supabase.from('interactions').insert(intRows);
    if (intErr) throw intErr;
    console.log(`  ✓ Inserted ${intRows.length} GloBI interactions.`);
  } else {
    console.log(`  • Interactions table already has ${intCount} rows; skipping.`);
  }

  const { count: postCount } = await supabase
    .from('posts')
    .select('*', { count: 'exact', head: true });

  if ((postCount ?? 0) === 0) {
    const postRows = INITIAL_POSTS.map((p) => ({
      species_id: speciesIdBySlug.get(p.species_slug),
      community_id: communityIdBySlug.get(p.community_slug) ?? null,
      post_type: p.post_type,
      caption: p.caption,
      scientific_fact: p.scientific_fact,
    })).filter((r) => Boolean(r.species_id));

    const { error: postErr } = await supabase.from('posts').insert(postRows);
    if (postErr) throw postErr;
    console.log(`  ✓ Inserted ${postRows.length} initial posts.`);
  } else {
    console.log(`  • Posts table already has ${postCount} rows; skipping.`);
  }

  console.log('\nSupabase seeding complete!');
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
