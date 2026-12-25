/**
 * Fetches real, attributed biodiversity data from GBIF, iNaturalist (CC-licensed only),
 * and GloBI for BOTANICA's curated 26-species network.
 *
 * Usage: node scripts/fetch-biodiversity.mjs
 */

import fs from 'node:fs/promises';
import path from 'node:path';

const TARGET_SPECIES = [
  // Pollinator Networks & Grassland Biodiversity
  {
    scientific_name: 'Helianthus annuus',
    common_name: 'Common Sunflower',
    organism_group: 'Flowering Plant',
    habitat: 'Grasslands, prairies, and cultivated open meadows',
    ecological_role: 'Primary producer providing nectar and pollen to diverse bees and butterflies; seeds feed granivorous birds.',
    communities: ['pollinator-networks', 'grassland-biodiversity'],
  },
  {
    scientific_name: 'Asclepias syriaca',
    common_name: 'Common Milkweed',
    organism_group: 'Flowering Plant',
    habitat: 'Open fields, roadsides, and tallgrass prairies',
    ecological_role: 'Obligate larval host plant for Monarch butterflies and rich nectar source for native pollinators.',
    communities: ['pollinator-networks', 'grassland-biodiversity'],
  },
  {
    scientific_name: 'Taraxacum officinale',
    common_name: 'Common Dandelion',
    organism_group: 'Flowering Plant',
    habitat: 'Meadows, grasslands, and disturbed open ground',
    ecological_role: 'Early-season pollen and nectar resource supporting emerging bees and hoverflies.',
    communities: ['pollinator-networks', 'grassland-biodiversity'],
  },
  {
    scientific_name: 'Lavandula angustifolia',
    common_name: 'English Lavender',
    organism_group: 'Flowering Plant',
    habitat: 'Sunny, well-drained calcareous slopes and dry meadows',
    ecological_role: 'High-nectar aromatic shrub attracting bumblebees, honey bees, and butterflies.',
    communities: ['pollinator-networks', 'medicinal-plants'],
  },
  {
    scientific_name: 'Trifolium pratense',
    common_name: 'Red Clover',
    organism_group: 'Flowering Plant',
    habitat: 'Temperate meadows, pastures, and grassy margins',
    ecological_role: 'Nitrogen-fixing legume and vital nectar plant for long-tongued bumblebees.',
    communities: ['pollinator-networks', 'grassland-biodiversity'],
  },
  {
    scientific_name: 'Apis mellifera',
    common_name: 'Western Honey Bee',
    organism_group: 'Pollinator',
    habitat: 'Meadows, orchards, woodlands, and agricultural landscapes',
    ecological_role: 'Generalist insect pollinator facilitating cross-pollination across dozens of flowering plant families.',
    communities: ['pollinator-networks', 'grassland-biodiversity'],
  },
  {
    scientific_name: 'Bombus terrestris',
    common_name: 'Buff-tailed Bumblebee',
    organism_group: 'Pollinator',
    habitat: 'Temperate grasslands, gardens, and woodland edges',
    ecological_role: 'Buzz-pollinator capable of foraging in cool weather, critical for deep-corolla wildflowers.',
    communities: ['pollinator-networks', 'grassland-biodiversity'],
  },
  {
    scientific_name: 'Danaus plexippus',
    common_name: 'Monarch Butterfly',
    organism_group: 'Pollinator',
    habitat: 'Prairies, meadows, and migratory corridors with milkweed',
    ecological_role: 'Specialist herbivore on Asclepias as a larva and generalist nectar pollinator as an adult.',
    communities: ['pollinator-networks', 'grassland-biodiversity'],
  },
  {
    scientific_name: 'Vanessa cardui',
    common_name: 'Painted Lady Butterfly',
    organism_group: 'Pollinator',
    habitat: 'Open grasslands, scrublands, and migratory habitats worldwide',
    ecological_role: 'Long-distance migratory pollinator visiting Asteraceae and other meadow flowers.',
    communities: ['pollinator-networks', 'grassland-biodiversity'],
  },

  // Temperate Woodlands
  {
    scientific_name: 'Quercus robur',
    common_name: 'English Oak',
    organism_group: 'Tree',
    habitat: 'Temperate deciduous woodlands and lowland forests',
    ecological_role: 'Foundation canopy tree supporting ratusan of insect herbivores, mycorrhizal fungi, and acorn dispersers.',
    communities: ['temperate-woodlands'],
  },
  {
    scientific_name: 'Fagus sylvatica',
    common_name: 'European Beech',
    organism_group: 'Tree',
    habitat: 'Moist temperate deciduous forests',
    ecological_role: 'Canopy-dominant tree forming ectomycorrhizal networks and producing beechnuts for forest wildlife.',
    communities: ['temperate-woodlands'],
  },
  {
    scientific_name: 'Malus domestica',
    common_name: 'Apple Tree',
    organism_group: 'Tree',
    habitat: 'Woodland edges and temperate orchards',
    ecological_role: 'Insect-pollinated fruit tree reliant on bees for fruit set and mammals/birds for seed dispersal.',
    communities: ['temperate-woodlands', 'pollinator-networks'],
  },
  {
    scientific_name: 'Garrulus glandarius',
    common_name: 'Eurasian Jay',
    organism_group: 'Bird',
    habitat: 'Oak and mixed deciduous woodlands',
    ecological_role: 'Primary scatter-hoarding disperser of oak acorns, enabling natural forest regeneration.',
    communities: ['temperate-woodlands'],
  },
  {
    scientific_name: 'Sciurus vulgaris',
    common_name: 'Eurasian Red Squirrel',
    organism_group: 'Mammal',
    habitat: 'Temperate coniferous and broadleaf woodlands',
    ecological_role: 'Seed predator and scatter-hoarding disperser of tree seeds and fungal spores.',
    communities: ['temperate-woodlands'],
  },
  {
    scientific_name: 'Amanita muscaria',
    common_name: 'Fly Agaric',
    organism_group: 'Fungus',
    habitat: 'Temperate and boreal woodland soils beneath host trees',
    ecological_role: 'Ectomycorrhizal fungus exchanging soil nutrients and water for host tree carbohydrates.',
    communities: ['temperate-woodlands'],
  },

  // Mangrove Ecosystems
  {
    scientific_name: 'Rhizophora mangle',
    common_name: 'Red Mangrove',
    organism_group: 'Tree',
    habitat: 'Tropical and subtropical intertidal coastal zones and estuaries',
    ecological_role: 'Coastal ecosystem engineer stabilizing shorelines, sequestering carbon, and sheltering juvenile marine life.',
    communities: ['mangrove-ecosystems'],
  },
  {
    scientific_name: 'Avicennia germinans',
    common_name: 'Black Mangrove',
    organism_group: 'Tree',
    habitat: 'Brackish coastal mudflats and upper intertidal mangrove zones',
    ecological_role: 'Salt-excreting mangrove tree providing nectar for coastal bees and pneumatophore habitat.',
    communities: ['mangrove-ecosystems', 'pollinator-networks'],
  },
  {
    scientific_name: 'Laguncularia racemosa',
    common_name: 'White Mangrove',
    organism_group: 'Tree',
    habitat: 'Upper intertidal coastal lagoons and mangrove fringes',
    ecological_role: 'Coastal stabilizer with extrafloral nectaries that attract ants and pollinating insects.',
    communities: ['mangrove-ecosystems'],
  },
  {
    scientific_name: 'Aratus pisonii',
    common_name: 'Mangrove Tree Crab',
    organism_group: 'Other',
    habitat: 'Mangrove canopy branches and intertidal prop roots',
    ecological_role: 'Arboreal omnivore and primary consumer of mangrove leaves, cycling nutrients in coastal food webs.',
    communities: ['mangrove-ecosystems'],
  },
  {
    scientific_name: 'Eudocimus albus',
    common_name: 'American White Ibis',
    organism_group: 'Bird',
    habitat: 'Coastal marshes, mangrove swamps, and tidal mudflats',
    ecological_role: 'Wading predator feeding on mangrove crabs and aquatic invertebrates while nesting in mangrove canopies.',
    communities: ['mangrove-ecosystems'],
  },

  // Western Ghats & Tropical Rainforests
  {
    scientific_name: 'Ficus benghalensis',
    common_name: 'Banyan Fig',
    organism_group: 'Tree',
    habitat: 'Tropical moist deciduous and evergreen forests of South Asia',
    ecological_role: 'Keystone fig tree providing year-round fruit for frugivorous bats and birds, and host to fig wasps.',
    communities: ['western-ghats', 'medicinal-plants'],
  },
  {
    scientific_name: 'Artocarpus heterophyllus',
    common_name: 'Jackfruit',
    organism_group: 'Tree',
    habitat: 'Humid tropical forests and Western Ghats agroforestry',
    ecological_role: 'Large-fruited canopy tree supporting fruit bats, primates, and tropical pollinators.',
    communities: ['western-ghats'],
  },
  {
    scientific_name: 'Mangifera indica',
    common_name: 'Mango Tree',
    organism_group: 'Tree',
    habitat: 'Tropical lowland forests and Western Ghats foothills',
    ecological_role: 'Insect- and bat-pollinated canopy tree whose fruits nourish frugivores.',
    communities: ['western-ghats', 'pollinator-networks'],
  },
  {
    scientific_name: 'Elettaria cardamomum',
    common_name: 'Green Cardamom',
    organism_group: 'Flowering Plant',
    habitat: 'Shaded, humid evergreen forest understories of the Western Ghats',
    ecological_role: 'Understory perennial herb dependent on native honey bees for pollination.',
    communities: ['western-ghats', 'medicinal-plants'],
  },
  {
    scientific_name: 'Pteropus giganteus',
    common_name: 'Indian Flying Fox',
    organism_group: 'Mammal',
    habitat: 'Tropical forests, roosting in large fig and canopy trees',
    ecological_role: 'Long-distance nocturnal pollinator and seed disperser for tropical forest trees.',
    communities: ['western-ghats'],
  },
  {
    scientific_name: 'Apis cerana',
    common_name: 'Asiatic Honey Bee',
    organism_group: 'Pollinator',
    habitat: 'Tropical forests, Western Ghats understories, and orchards',
    ecological_role: 'Native Asian pollinator essential for cardamom, mango, and wild forest flora.',
    communities: ['western-ghats', 'pollinator-networks'],
  },
];

async function fetchJson(url) {
  const res = await fetch(url, {
    headers: { 'User-Agent': 'BOTANICA-MVP/0.1 (biodiversity-explorer)' },
  });
  if (!res.ok) {
    throw new Error(`HTTP ${res.status} for ${url}`);
  }
  return res.json();
}

async function fetchGbifSpecies(scientificName) {
  const match = await fetchJson(
    `https://api.gbif.org/v1/species/match?name=${encodeURIComponent(scientificName)}&strict=false`
  );
  const key = match.usageKey ?? match.acceptedUsageKey ?? null;
  let description = null;
  let distribution = null;

  if (key) {
    try {
      const descData = await fetchJson(`https://api.gbif.org/v1/species/${key}/descriptions?limit=5`);
      const enDesc = (descData.results || []).find(
        (d) => d.language === 'eng' && d.description && d.description.length > 40
      );
      if (enDesc) {
        description = enDesc.description.replace(/<[^>]+>/g, '').slice(0, 320).trim();
        if (enDesc.description.length > 320) description += '…';
      }
    } catch {
      // Optional enrichment
    }
    try {
      const distData = await fetchJson(`https://api.gbif.org/v1/species/${key}/distributions?limit=5`);
      const localities = (distData.results || [])
        .map((d) => d.locality || d.country)
        .filter(Boolean);
      if (localities.length > 0) {
        distribution = [...new Set(localities)].slice(0, 5).join(', ');
      }
    } catch {
      // Optional enrichment
    }
  }

  return {
    gbif_taxon_key: key,
    taxonomy: {
      kingdom: match.kingdom || undefined,
      phylum: match.phylum || undefined,
      class: match.class || undefined,
      order: match.order || undefined,
      family: match.family || undefined,
      genus: match.genus || undefined,
    },
    description,
    distribution,
    source_url: key
      ? `https://www.gbif.org/species/${key}`
      : `https://www.gbif.org/species/search?q=${encodeURIComponent(scientificName)}`,
  };
}

async function fetchInatPhoto(scientificName) {
  try {
    const data = await fetchJson(
      `https://api.inaturalist.org/v1/taxa?q=${encodeURIComponent(scientificName)}&per_page=3`
    );
    const taxon = (data.results || []).find(
      (t) => t.name?.toLowerCase() === scientificName.toLowerCase()
    ) || data.results?.[0];

    const photo = taxon?.default_photo;
    if (photo?.medium_url) {
      const allowedLicences = ['cc0', 'cc-by', 'cc-by-sa'];
      const licence = (photo.license_code || '').toLowerCase();
      if (allowedLicences.includes(licence)) {
        return {
          image_url: photo.medium_url,
          image_attribution: photo.attribution || `iNaturalist (${photo.license_code})`,
        };
      }
      // Fallback: check taxon_photos if default_photo had NC/ND/all-rights-reserved
      const openPhoto = (taxon.taxon_photos || [])
        .map((tp) => tp.photo)
        .find((p) => p?.medium_url && allowedLicences.includes((p.license_code || '').toLowerCase()));
      if (openPhoto) {
        return {
          image_url: openPhoto.medium_url,
          image_attribution: openPhoto.attribution || `iNaturalist (${openPhoto.license_code})`,
        };
      }
    }

    // Second fallback: query research-grade observations explicitly filtered by CC0/CC-BY/CC-BY-SA
    const obsData = await fetchJson(
      `https://api.inaturalist.org/v1/observations?taxon_name=${encodeURIComponent(
        scientificName
      )}&photo_license=cc0,cc-by,cc-by-sa&quality_grade=research&photos=true&per_page=1&order_by=votes`
    );
    const obsPhoto = obsData.results?.[0]?.photos?.[0];
    if (obsPhoto?.url) {
      const mediumUrl = obsPhoto.url.replace('/square.', '/medium.');
      return {
        image_url: mediumUrl,
        image_attribution: obsPhoto.attribution || `iNaturalist (${obsPhoto.license_code})`,
      };
    }
  } catch {
    // Ignore image fetch failure; UI handles null gracefully
  }
  return { image_url: null, image_attribution: null };
}

const GLOBI_TYPE_MAP = {
  pollinates: 'pollination',
  pollinatedBy: 'pollination',
  visitsFlowersOf: 'pollination',
  flowersVisitedBy: 'pollination',
  eats: 'herbivory',
  eatenBy: 'herbivory',
  hasHost: 'host_parasite',
  hostOf: 'host_parasite',
  parasiteOf: 'host_parasite',
  hasParasite: 'host_parasite',
  dispersesSeedsOf: 'seed_dispersal',
  seedsDispersedBy: 'seed_dispersal',
  mutualistOf: 'mutualism',
  symbiontOf: 'mutualism',
};

const REVERSE_TYPES = new Set([
  'pollinatedBy',
  'flowersVisitedBy',
  'eatenBy',
  'hostOf',
  'hasParasite',
  'seedsDispersedBy',
]);

async function fetchGlobiInteractions(speciesList) {
  const nameToSlug = new Map(
    speciesList.map((s) => [s.scientific_name.toLowerCase(), s.slug])
  );
  const seenEdges = new Set();
  const interactions = [];

  for (const sp of speciesList) {
    try {
      const url = `https://api.globalbioticinteractions.org/interaction?sourceTaxon=${encodeURIComponent(
        sp.scientific_name
      )}&limit=250`;
      const res = await fetchJson(url);
      const rows = res.data || [];
      // GloBI JSON returns { columns: [...], data: [[...], ...] }
      const cols = res.columns || [];
      const idxTarget = cols.indexOf('target_taxon_name');
      const idxType = cols.indexOf('interaction_type');

      if (idxTarget === -1 || idxType === -1) continue;

      for (const row of rows) {
        const targetName = row[idxTarget];
        const rawType = row[idxType];
        if (!targetName || !rawType) continue;

        const mappedType = GLOBI_TYPE_MAP[rawType];
        if (!mappedType) continue;

        const targetSlug = nameToSlug.get(String(targetName).toLowerCase());
        if (!targetSlug || targetSlug === sp.slug) continue;

        const isReverse = REVERSE_TYPES.has(rawType);
        const sourceSlug = isReverse ? targetSlug : sp.slug;
        const finalTargetSlug = isReverse ? sp.slug : targetSlug;
        const edgeKey = `${sourceSlug}|${finalTargetSlug}|${mappedType}`;

        if (seenEdges.has(edgeKey)) continue;
        seenEdges.add(edgeKey);

        const targetObj = speciesList.find((x) => x.slug === finalTargetSlug);
        interactions.push({
          id: `int-${interactions.length + 1}`,
          source_species_id: sourceSlug,
          target_species_id: finalTargetSlug,
          target_organism_name: targetObj.common_name,
          interaction_type: mappedType,
          evidence_source: 'GloBI (Global Biotic Interactions)',
          source_url: `https://www.globalbioticinteractions.org/?interactionType=${encodeURIComponent(
            rawType
          )}&sourceTaxon=${encodeURIComponent(sp.scientific_name)}&targetTaxon=${encodeURIComponent(
            targetName
          )}`,
          notes: `Documented ${rawType} interaction via GloBI.`,
        });
      }
    } catch (err) {
      console.warn(`GloBI lookup warning for ${sp.scientific_name}: ${err.message}`);
    }
  }

  return interactions;
}

async function main() {
  console.log(`Fetching GBIF & iNaturalist data for ${TARGET_SPECIES.length} species...`);

  const speciesRecords = [];
  for (const item of TARGET_SPECIES) {
    const slug = item.scientific_name.toLowerCase().replace(/\s+/g, '-');
    const [gbif, photo] = await Promise.all([
      fetchGbifSpecies(item.scientific_name),
      fetchInatPhoto(item.scientific_name),
    ]);

    // Fix accidental non-English word in Quercus robur note if any
    const role = item.ecological_role.replace('ratusan', 'hundreds');

    speciesRecords.push({
      id: slug,
      slug,
      common_name: item.common_name,
      scientific_name: item.scientific_name,
      organism_group: item.organism_group,
      description: gbif.description,
      taxonomy: gbif.taxonomy,
      habitat: item.habitat,
      distribution: gbif.distribution,
      ecological_role: role,
      conservation_status: null, // Only set if verified from IUCN
      image_url: photo.image_url,
      image_attribution: photo.image_attribution,
      gbif_taxon_key: gbif.gbif_taxon_key,
      source_url: gbif.source_url,
      communities: item.communities,
    });
    console.log(
      `  ✓ ${item.common_name} (${item.scientific_name}) | GBIF:${gbif.gbif_taxon_key ?? 'none'} | Photo:${photo.image_url ? 'CC-OK' : 'none'}`
    );
  }

  console.log('\nFetching documented interactions from GloBI...');
  const interactions = await fetchGlobiInteractions(speciesRecords);
  console.log(`  ✓ Found ${interactions.length} documented interactions within our 26-species network.`);

  const outDir = path.resolve('src/data');
  await fs.mkdir(outDir, { recursive: true });
  const outPath = path.join(outDir, 'biodiversity.json');
  await fs.writeFile(
    outPath,
    JSON.stringify({ species: speciesRecords, interactions }, null, 2),
    'utf-8'
  );
  console.log(`\nSaved dataset to ${outPath}`);
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
