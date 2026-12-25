import { FlaskConical } from 'lucide-react';

export function WhatIfPage() {
  return (
    <div className="bg-white rounded-2xl border border-[#DCE5DC] p-6">
      <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-[#F4EDE4] text-[#8C6239] text-xs font-medium mb-3">
        <FlaskConical className="w-3.5 h-3.5" />
        Species Removal Simulation
      </div>
      <h1 className="text-2xl font-semibold tracking-tight text-[#14281D]">
        What If a Species Disappeared?
      </h1>
      <p className="text-sm text-[#5E7E67] mt-1">
        Graph-based exploration of documented relationships affected when a species is removed from the network.
      </p>
    </div>
  );
}
