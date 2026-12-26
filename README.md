# Sylvan

> *"Where every species has a story."*

Sylvan is a web-based social network and interactive biodiversity explorer for the botanical world. It combines a modern editorial social experience with real taxonomic records and documented ecological interactions.

**Live Demo:** [https://sylvansocial.vercel.app](https://sylvansocial.vercel.app)

---

## Screenshots

### Field Dispatches & Today's Discovery
![Sylvan Field Dispatches](docs/screenshots/feed.jpg)

### Ecological Relationship Network
![Sylvan Ecological Network](docs/screenshots/explore.jpg)

### What If? — Species Removal Simulation
![Sylvan What If Simulation](docs/screenshots/what-if.jpg)

### Biomes & Communities (Light Mode)
![Sylvan Biomes and Communities](docs/screenshots/communities.jpg)

### Species Dossiers (Light Mode)
![Sylvan Species Dossiers](docs/screenshots/species.jpg)

---

## User Walkthrough

Sylvan uses a **floating capsule navigation bar** at the bottom of the screen (you can dock it to the top using the `↑` / `↓` button, press `/` anywhere to search, or toggle Light/Dark mode in the top-right header).

1. **Start on Field Dispatches (`/`)**
   - Browse curated *Story Voice* captions and *Field Notes*—expand **Scientific context** on any post to read the underlying ecological facts, or click **Compose** to publish your own dispatch.
   - Use the right rail to jump into **Today's Discovery** or launch **What If?**.

2. **Inspect a Species Dossier (`/species` & `/species/:slug`)**
   - Open **Species** (sprout icon) or click any organism name to view its photograph, ecological role, documented GloBI connections, and expandable **Taxonomic Classification**, **Distribution & Sources**, and personal **Field Journal**.

3. **Explore the Ecological Network (`/explore`)**
   - Open **Explore** (compass icon) to pan and zoom through the 26-species network.
   - Click any node (or press **Surprise Me**) to highlight its 1-hop connections and open the side inspector. Use **Filters** to isolate interaction types (`Pollination`, `Herbivory`, `Seed Dispersal`, `Mutualism`).

4. **Run a What If? Experiment (`/what-if`)**
   - Open **What If** (flask icon), pick any species from the selector or graph, and click **Simulate**.
   - Sylvan clones the graph, removes that node, highlights severed relationships in coral/dashed lines, and reports affected organisms and network connectivity changes.

5. **Browse Biomes & Communities (`/communities`)**
   - Open **Communities** (users icon) to explore six habitat biomes (*Pollinator Networks*, *Mangrove Ecosystems*, *Western Ghats*, *Temperate Woodlands*, *Grassland Biodiversity*, *Medicinal Plants*), join biomes, and view resident taxa.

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
git clone https://github.com/yash-v1/Sylvan.git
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