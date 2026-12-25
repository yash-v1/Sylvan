import { useState, type FormEvent } from 'react';
import { PlusCircle, X } from 'lucide-react';
import { getAllSpecies } from '../../lib/data';
import type { PostType } from '../../types/botanica';

interface CreatePostModalProps {
  onCreate: (data: {
    species_id: string;
    community_id: string | null;
    post_type: PostType;
    caption: string;
    scientific_fact: string | null;
  }) => void;
}

export function CreatePostModal({ onCreate }: CreatePostModalProps) {
  const [open, setOpen] = useState(false);
  const speciesList = getAllSpecies();

  const [speciesId, setSpeciesId] = useState(speciesList[0]?.id ?? '');
  const [postType, setPostType] = useState<PostType>('anthropomorphic');
  const [caption, setCaption] = useState('');
  const [scientificFact, setScientificFact] = useState('');

  function handleSubmit(e: FormEvent) {
    e.preventDefault();
    if (!speciesId || !caption.trim()) return;
    onCreate({
      species_id: speciesId,
      community_id: null,
      post_type: postType,
      caption: caption.trim(),
      scientific_fact: scientificFact.trim() || null,
    });
    setCaption('');
    setScientificFact('');
    setOpen(false);
  }

  if (!open) {
    return (
      <button
        type="button"
        onClick={() => setOpen(true)}
        className="w-full bg-white rounded-2xl border border-[#DCE5DC] p-4 flex items-center justify-between text-left hover:border-[#5E7E67] transition-colors"
      >
        <span className="text-sm text-[#5E7E67]">
          Share a botanical story or ecological note…
        </span>
        <span className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-full bg-[#1B3B2B] text-white text-xs font-medium">
          <PlusCircle className="w-3.5 h-3.5" />
          New Post
        </span>
      </button>
    );
  }

  return (
    <form
      onSubmit={handleSubmit}
      className="bg-white rounded-2xl border border-[#1B3B2B] p-5 space-y-4 shadow-sm"
    >
      <div className="flex items-center justify-between">
        <h2 className="text-sm font-semibold text-[#14281D]">
          Create a Botanical Post
        </h2>
        <button
          type="button"
          onClick={() => setOpen(false)}
          className="p-1 rounded-lg text-[#5E7E67] hover:bg-[#EEF3EE]"
          aria-label="Close composer"
        >
          <X className="w-4 h-4" />
        </button>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
        <div>
          <label className="text-[11px] font-medium text-[#5E7E67] block mb-1">
            Species
          </label>
          <select
            value={speciesId}
            onChange={(e) => setSpeciesId(e.target.value)}
            className="w-full px-3 py-2 rounded-xl bg-[#F7F6F2] border border-[#DCE5DC] text-xs text-[#14281D]"
          >
            {speciesList.map((s) => (
              <option key={s.id} value={s.id}>
                {s.common_name} ({s.scientific_name})
              </option>
            ))}
          </select>
        </div>

        <div>
          <label className="text-[11px] font-medium text-[#5E7E67] block mb-1">
            Post Style
          </label>
          <select
            value={postType}
            onChange={(e) => setPostType(e.target.value as PostType)}
            className="w-full px-3 py-2 rounded-xl bg-[#F7F6F2] border border-[#DCE5DC] text-xs text-[#14281D]"
          >
            <option value="anthropomorphic">Story Caption (Anthropomorphic)</option>
            <option value="educational">Ecological Note (Scientific)</option>
          </select>
        </div>
      </div>

      <div>
        <label className="text-[11px] font-medium text-[#5E7E67] block mb-1">
          Caption
        </label>
        <textarea
          rows={2}
          required
          value={caption}
          onChange={(e) => setCaption(e.target.value)}
          placeholder="Write a caption from the species' perspective or share an ecological insight…"
          className="w-full px-3.5 py-2.5 rounded-xl bg-[#F7F6F2] border border-[#DCE5DC] text-sm text-[#14281D] focus:outline-none focus:border-[#1B3B2B]"
        />
      </div>

      <div>
        <label className="text-[11px] font-medium text-[#5E7E67] block mb-1">
          Scientific Context (Optional)
        </label>
        <input
          type="text"
          value={scientificFact}
          onChange={(e) => setScientificFact(e.target.value)}
          placeholder="Add a factual ecological note to ground this post…"
          className="w-full px-3.5 py-2 rounded-xl bg-[#F7F6F2] border border-[#DCE5DC] text-xs text-[#14281D] focus:outline-none focus:border-[#1B3B2B]"
        />
      </div>

      <div className="flex justify-end gap-2">
        <button
          type="button"
          onClick={() => setOpen(false)}
          className="px-4 py-2 rounded-full text-xs font-medium text-[#5E7E67] hover:bg-[#EEF3EE]"
        >
          Cancel
        </button>
        <button
          type="submit"
          className="px-5 py-2 rounded-full bg-[#1B3B2B] text-white hover:bg-[#254F3A] text-xs font-medium"
        >
          Publish Post
        </button>
      </div>
    </form>
  );
}
