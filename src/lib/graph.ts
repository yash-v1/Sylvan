import type { EcologicalInteraction, InteractionType, Species } from '../types/botanica';

export interface GraphData {
  nodes: Species[];
  edges: EcologicalInteraction[];
}

export interface WhatIfSimulationResult {
  removedSpecies: Species;
  affectedInteractions: EcologicalInteraction[];
  affectedOrganisms: Species[];
  affectedTypes: Record<InteractionType, number>;
  baselineComponents: number;
  remainingComponents: number;
  newlyIsolatedSpecies: Species[];
}

/**
 * Counts connected components in an undirected view of the ecological network.
 */
export function countConnectedComponents(
  nodeIds: string[],
  edges: EcologicalInteraction[]
): number {
  if (nodeIds.length === 0) return 0;

  const adj = new Map<string, Set<string>>();
  for (const id of nodeIds) {
    adj.set(id, new Set());
  }
  for (const e of edges) {
    if (e.target_species_id && adj.has(e.source_species_id) && adj.has(e.target_species_id)) {
      adj.get(e.source_species_id)!.add(e.target_species_id);
      adj.get(e.target_species_id)!.add(e.source_species_id);
    }
  }

  const visited = new Set<string>();
  let components = 0;

  for (const startId of nodeIds) {
    if (visited.has(startId)) continue;
    components += 1;
    const queue = [startId];
    visited.add(startId);

    while (queue.length > 0) {
      const curr = queue.shift()!;
      for (const neighbor of adj.get(curr) ?? []) {
        if (!visited.has(neighbor)) {
          visited.add(neighbor);
          queue.push(neighbor);
        }
      }
    }
  }

  return components;
}

/**
 * Returns 1-hop neighbor IDs for a given species in the interaction list.
 */
export function getNeighborIds(
  speciesId: string,
  edges: EcologicalInteraction[]
): Set<string> {
  const neighbors = new Set<string>();
  for (const e of edges) {
    if (e.source_species_id === speciesId && e.target_species_id) {
      neighbors.add(e.target_species_id);
    } else if (e.target_species_id === speciesId) {
      neighbors.add(e.source_species_id);
    }
  }
  return neighbors;
}

/**
 * Runs a deterministic graph-copy simulation removing one species
 * and computing documented relationships directly affected.
 */
export function simulateSpeciesRemoval(
  speciesId: string,
  allSpecies: Species[],
  allInteractions: EcologicalInteraction[]
): WhatIfSimulationResult | null {
  const target = allSpecies.find((s) => s.id === speciesId);
  if (!target) return null;

  const speciesMap = new Map(allSpecies.map((s) => [s.id, s]));

  // 1. Copy node & edge lists
  const copiedNodeIds = allSpecies.map((s) => s.id);
  const copiedEdges = [...allInteractions];
  const baselineComponents = countConnectedComponents(copiedNodeIds, copiedEdges);

  // 2. Identify direct connections of the selected species
  const affectedInteractions = copiedEdges.filter(
    (e) => e.source_species_id === speciesId || e.target_species_id === speciesId
  );

  // 3. Remove selected species & its direct edges from the simulated graph
  const remainingNodeIds = copiedNodeIds.filter((id) => id !== speciesId);
  const remainingEdges = copiedEdges.filter(
    (e) => e.source_species_id !== speciesId && e.target_species_id !== speciesId
  );

  // 4. Identify affected organisms & interaction type counts
  const affectedOrganismIds = new Set<string>();
  const affectedTypes: Record<InteractionType, number> = {
    pollination: 0,
    herbivory: 0,
    seed_dispersal: 0,
    host_parasite: 0,
    mutualism: 0,
  };

  for (const edge of affectedInteractions) {
    affectedTypes[edge.interaction_type] += 1;
    if (edge.source_species_id !== speciesId) {
      affectedOrganismIds.add(edge.source_species_id);
    }
    if (edge.target_species_id && edge.target_species_id !== speciesId) {
      affectedOrganismIds.add(edge.target_species_id);
    }
  }

  const affectedOrganisms = Array.from(affectedOrganismIds)
    .map((id) => speciesMap.get(id))
    .filter((s): s is Species => Boolean(s));

  // 5. Identify newly isolated species (degree > 0 before, degree === 0 after)
  const remainingDegree = new Map<string, number>();
  for (const id of remainingNodeIds) remainingDegree.set(id, 0);
  for (const e of remainingEdges) {
    if (e.target_species_id && remainingDegree.has(e.source_species_id) && remainingDegree.has(e.target_species_id)) {
      remainingDegree.set(e.source_species_id, (remainingDegree.get(e.source_species_id) ?? 0) + 1);
      remainingDegree.set(e.target_species_id, (remainingDegree.get(e.target_species_id) ?? 0) + 1);
    }
  }

  const newlyIsolatedSpecies = affectedOrganisms.filter(
    (org) => (remainingDegree.get(org.id) ?? 0) === 0
  );

  const remainingComponents = countConnectedComponents(remainingNodeIds, remainingEdges);

  return {
    removedSpecies: target,
    affectedInteractions,
    affectedOrganisms,
    affectedTypes,
    baselineComponents,
    remainingComponents,
    newlyIsolatedSpecies,
  };
}
