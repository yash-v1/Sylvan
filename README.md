# Sylvan

> *"Where every species has a story."*

Sylvan is a web-based social network and interactive biodiversity explorer for the botanical world. It combines a modern editorial social experience with real taxonomic records and documented ecological interactions.

---

## Core Features

- **Field Dispatches (`/`):** Curated anthropomorphic stories and ecological field notes, with collapsible scientific context, likes, comments, post creation, and bookmarking.
- **Species Dossiers (`/species`, `/species/:slug`):** 26 species across flowering plants, trees, pollinators, birds, mammals, and fungi—featuring CC-licensed photography, taxonomy, habitat, distribution, conservation status, documented GloBI connections, and a personal Field Journal.
- **Ecological Relationship Network (`/explore`):** Interactive **Cytoscape.js** graph of documented biological interactions (`Pollination`, `Herbivory`, `Seed Dispersal`, `Host / Parasite`, `Mutualism`) with 1-hop neighborhood highlighting, filtering, zoom/fullscreen controls, and *Surprise Me*.
- **What If? Simulation (`/what-if`):** A 3-stage interactive experiment (**Select → Simulate → Discover**) that clones the ecological graph, removes a selected species, and calculates directly affected relationships, potentially affected organisms, and network connectivity changes.
- **Habitat Communities (`/communities`, `/communities/:slug`):** Six biome-based communities (*Pollinator Networks*, *Mangrove Ecosystems*, *Western Ghats*, *Temperate Woodlands*, *Grassland Biodiversity*, *Medicinal Plants*) connecting resident species and dispatches.

---

## Tech Stack

- **Frontend:** React, TypeScript, Vite, Tailwind CSS, React Router, Lucide Icons
- **Graph Visualization:** Cytoscape.js
- **Database & Backend:** Supabase (PostgreSQL with Row-Level Security)
- **Deployment:** Vercel

---

## Data Sources & Attribution

Scientific records and imagery are sourced from open biodiversity platforms:

- **GBIF** (`https://api.gbif.org/v1/`): Taxonomic hierarchy, taxon keys, and distribution summaries.
- **GloBI** (`https://api.globalbioticinteractions.org/`): Documented biotic interactions and evidence references.
- **iNaturalist** (`https://api.inaturalist.org/v1/`): Research-grade photography filtered to `CC0`, `CC-BY`, and `CC-BY-SA` licences with photographer attribution.
- **World Flora Online** (`https://www.worldfloraonline.org/`): Plant classification reference.

---

## Getting Started

### 1. Clone & Install

```bash
git clone <your-repo-url>
cd sylvan
npm install
```

### 2. Configure Supabase

1. Create a project at [supabase.com](https://supabase.com/).
2. Run the schema migration in `supabase/migrations/001_initial_schema.sql` using the Supabase SQL Editor.
3. Copy `.env.example` to `.env` and add your Supabase credentials:

```env
VITE_SUPABASE_URL=https://your-project-id.supabase.co
VITE_SUPABASE_ANON_KEY=your-anon-key-here
```

### 3. Run Locally

```bash
npm run dev
```

### 4. Build & Deploy

```bash
npm run build
```