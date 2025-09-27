import React, { useState, useEffect } from 'react';
import ImageUploader from './ImageUploader';
import { MagicWandIcon } from './icons';
import type { Filter } from '../types';

interface ControlPanelProps {
  onImageSelect: (file: File) => void;
  originalImage: File | null;
  prompt: string;
  setPrompt: (prompt: string) => void;
  onSubmit: () => void;
  isLoading: boolean;
  filters: Filter[];
  selectedFilter: Filter | null;
  onSelectFilter: (filter: Filter | null) => void;
  onRecrop: () => void;
}

const ControlPanel: React.FC<ControlPanelProps> = ({
  onImageSelect,
  originalImage,
  prompt,
  setPrompt,
  onSubmit,
  isLoading,
  filters,
  selectedFilter,
  onSelectFilter,
  onRecrop,
}) => {
  const [previewUrl, setPreviewUrl] = useState<string | null>(null);

  useEffect(() => {
    if (!originalImage) {
      setPreviewUrl(null);
      return;
    }
    const objectUrl = URL.createObjectURL(originalImage);
    setPreviewUrl(objectUrl);
    return () => URL.revokeObjectURL(objectUrl);
  }, [originalImage]);

  return (
    <div className="bg-dark-card p-6 rounded-xl shadow-lg border border-dark-border h-full flex flex-col gap-6">
      <ImageUploader onImageSelect={onImageSelect} image={originalImage} filterCss={selectedFilter?.css} />
      
      {originalImage && (
        <div className="mt-[-1rem]">
          <label className="block text-sm font-medium text-medium-text mb-2">
            2. Adjust Crop
          </label>
           <button
            onClick={onRecrop}
            className="w-full text-sm bg-gray-700 text-light-text font-semibold py-2 px-4 rounded-lg hover:bg-gray-600 transition-colors duration-200"
          >
            Re-crop Image
          </button>
        </div>
      )}

      <div>
        <label className="block text-sm font-medium text-medium-text mb-2">
          {originalImage ? '3.' : '2.'} Apply a Filter (Optional)
        </label>
        <div className="grid grid-cols-4 gap-2 text-center">
          <button
            onClick={() => onSelectFilter(null)}
            disabled={!originalImage}
            className={`relative group rounded-md overflow-hidden transition-all duration-200 disabled:opacity-50 disabled:cursor-not-allowed ${!selectedFilter ? 'ring-2 ring-brand-purple' : 'ring-2 ring-transparent hover:ring-gray-500'}`}
          >
            <div className="flex items-center justify-center aspect-square bg-gray-700">
              <span className="text-sm font-semibold text-light-text">None</span>
            </div>
          </button>
          {filters.map((filter) => (
            <button
              key={filter.name}
              onClick={() => onSelectFilter(filter)}
              disabled={!originalImage}
              className={`relative group rounded-md overflow-hidden transition-all duration-200 disabled:opacity-50 disabled:cursor-not-allowed ${selectedFilter?.name === filter.name ? 'ring-2 ring-brand-purple' : 'ring-2 ring-transparent hover:ring-gray-500'}`}
            >
              {previewUrl ? (
                <img src={previewUrl} alt={filter.name} style={{ filter: filter.css }} className="w-full aspect-square object-cover" />
              ) : (
                <div className="w-full aspect-square bg-gray-700"></div>
              )}
              <div className="absolute inset-0 bg-black/50 opacity-0 group-hover:opacity-100 transition-opacity duration-200 flex items-center justify-center">
                 <span className="text-xs text-white font-bold drop-shadow-md">{filter.name}</span>
              </div>
            </button>
          ))}
        </div>
      </div>

      <div>
        <label htmlFor="prompt" className="block text-sm font-medium text-medium-text mb-2">
           {originalImage ? '4.' : '3.'} Describe your edit
        </label>
        <textarea
          id="prompt"
          rows={4}
          className="w-full bg-gray-800 border border-dark-border rounded-lg p-3 text-light-text focus:ring-2 focus:ring-brand-purple focus:border-brand-purple transition duration-200 resize-none placeholder:text-gray-500"
          placeholder="e.g., 'Add a wizard hat' or 'Change the background'"
          value={prompt}
          onChange={(e) => setPrompt(e.target.value)}
          disabled={isLoading}
        />
      </div>

      <button
        onClick={onSubmit}
        disabled={isLoading || !originalImage}
        className="w-full flex items-center justify-center gap-3 bg-brand-purple text-white font-bold py-3 px-4 rounded-lg hover:bg-purple-700 transition-all duration-300 disabled:bg-gray-600 disabled:cursor-not-allowed transform hover:scale-105 disabled:scale-100 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-offset-dark-card focus:ring-brand-purple"
      >
        {isLoading ? (
          <>
            <div className="w-5 h-5 border-2 border-white border-t-transparent rounded-full animate-spin"></div>
            <span>Generating...</span>
          </>
        ) : (
          <>
            <MagicWandIcon className="w-6 h-6" />
            <span>Generate Edit</span>
          </>
        )}
      </button>
    </div>
  );
};

export default ControlPanel;