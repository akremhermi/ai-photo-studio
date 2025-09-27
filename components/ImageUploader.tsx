import React, { useState, useEffect, useRef, useCallback } from 'react';
import { UploadIcon } from './icons';

interface ImageUploaderProps {
  onImageSelect: (file: File) => void;
  image: File | null;
  filterCss?: string;
}

const ImageUploader: React.FC<ImageUploaderProps> = ({ onImageSelect, image, filterCss }) => {
  const [previewUrl, setPreviewUrl] = useState<string | null>(null);
  const inputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    if (!image) {
      setPreviewUrl(null);
      return;
    }
    const objectUrl = URL.createObjectURL(image);
    setPreviewUrl(objectUrl);

    return () => URL.revokeObjectURL(objectUrl);
  }, [image]);
  
  const handleFileChange = (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (file) {
      onImageSelect(file);
    }
  };

  const handleClick = () => {
    inputRef.current?.click();
  };

  const handleDragOver = useCallback((event: React.DragEvent<HTMLDivElement>) => {
    event.preventDefault();
  }, []);

  const handleDrop = useCallback((event: React.DragEvent<HTMLDivElement>) => {
    event.preventDefault();
    const file = event.dataTransfer.files?.[0];
    if (file && file.type.startsWith('image/')) {
        onImageSelect(file);
    }
  }, [onImageSelect]);

  return (
    <div>
       <label className="block text-sm font-medium text-medium-text mb-2">
          1. Upload an image
        </label>
      <div
        className="relative w-full h-48 bg-gray-800 border-2 border-dashed border-dark-border rounded-lg flex flex-col items-center justify-center text-center cursor-pointer hover:border-brand-purple transition-colors duration-200 group"
        onClick={handleClick}
        onDragOver={handleDragOver}
        onDrop={handleDrop}
      >
        <input
          type="file"
          ref={inputRef}
          onChange={handleFileChange}
          accept="image/png, image/jpeg, image/webp"
          className="hidden"
        />
        {previewUrl ? (
          <img 
            src={previewUrl} 
            alt="Preview" 
            className="w-full h-full object-contain rounded-lg p-1 transition-all duration-300" 
            style={{ filter: filterCss }}
          />
        ) : (
          <div className="flex flex-col items-center justify-center text-medium-text">
            <UploadIcon className="w-10 h-10 mb-2 text-gray-500 group-hover:text-brand-purple transition-colors duration-200"/>
            <p className="font-semibold">Click to upload or drag & drop</p>
            <p className="text-xs">PNG, JPG, or WEBP</p>
          </div>
        )}
      </div>
    </div>
  );
};

export default ImageUploader;
