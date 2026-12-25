import { Compass } from 'lucide-react';

export function ExplorePage() {
  return (
    <div className="bg-white rounded-2xl border border-[#DCE5DC] p-6">
      <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-[#EEF3EE] text-[#1B3B2B] text-xs font-medium mb-3">
        <Compass className="w-3.5 h-3.5" />
        Ecological Relationship Network
      </div>
      <h1 className="text-2xl font-semibold tracking-tight text-[#14281D]">
        Explore Connections
      </h1>
      <p className="text-sm text-[#5E7E67] mt-1">
        Interactive Cytoscape.js network of pollination, herbivory, seed dispersal, and mutualism interactions.
      </p>
    </div>
  );
}
