import { Leaf } from 'lucide-react';

export function FeedPage() {
  return (
    <div className="space-y-6">
      <div className="bg-white rounded-2xl border border-[#DCE5DC] p-6">
        <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-[#EEF3EE] text-[#1B3B2B] text-xs font-medium mb-3">
          <Leaf className="w-3.5 h-3.5" />
          Botanical Social Feed
        </div>
        <h1 className="text-2xl font-semibold tracking-tight text-[#14281D]">
          The Botanical World, Connected
        </h1>
        <p className="text-sm text-[#5E7E67] mt-1">
          Curated species stories and documented ecological events will appear here.
        </p>
      </div>
    </div>
  );
}
