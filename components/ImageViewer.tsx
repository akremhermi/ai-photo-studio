import React, { useState, useEffect } from 'react';
import type { EditedImageResult } from '../types';
import { DownloadIcon } from './icons';

interface ImageViewerProps {
  originalImage: File | null;
  editedImageResult: EditedImageResult | null;
  isLoading: boolean;
  selectedFilterCss?: string;
}

const ImageDisplay: React.FC<{ title: string; imageUrl: string | null; alt: string; isLoading?: boolean; filterCss?: string }> = ({ title, imageUrl, alt, isLoading, filterCss }) => (
    <div className="w-full">
        <h3 className="text-lg font-semibold text-center mb-2 text-medium-text">{title}</h3>
        <div className="aspect-square w-full bg-dark-card border border-dark-border rounded-xl flex items-center justify-center overflow-hidden">
            {imageUrl ? (
                <img src={imageUrl} alt={alt} className="w-full h-full object-contain transition-all duration-300" style={{ filter: filterCss }} />
            ) : (
                <div className="text-medium-text p-4 text-center">{isLoading ? 'Processing...' : `Your ${title.toLowerCase()} image will appear here`}</div>
            )}
        </div>
    </div>
);

const ImageViewer: React.FC<ImageViewerProps> = ({ originalImage, editedImageResult, isLoading, selectedFilterCss }) => {
  const [originalImageUrl, setOriginalImageUrl] = useState<string | null>(null);

  useEffect(() => {
    if (!originalImage) {
      setOriginalImageUrl(null);
      return;
    }
    const objectUrl = URL.createObjectURL(originalImage);
    setOriginalImageUrl(objectUrl);

    return () => URL.revokeObjectURL(objectUrl);
  }, [originalImage]);

  const handleDownload = () => {
    if (!editedImageResult?.imageDataUrl) return;

    const link = document.createElement('a');
    link.href = editedImageResult.imageDataUrl;
    const extension = editedImageResult.mimeType?.split('/')[1] || 'png';
    link.download = `edited-image.${extension}`;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  const hasContent = originalImage || editedImageResult || isLoading;

  if (!hasContent) {
    return (
       <div className="w-full h-full bg-dark-card border border-dark-border rounded-xl flex items-center justify-center p-8 text-center">
            <div className="text-medium-text">
                <h2 className="text-2xl font-bold text-light-text mb-2">Welcome to the AI Photo Studio</h2>
                <p>Upload an image and write a prompt to start editing.</p>
            </div>
       </div>
    );
  }

  return (
    <div className="flex flex-col gap-4 h-full w-full">
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4 flex-grow">
        <ImageDisplay
          title="Original"
          imageUrl={originalImageUrl}
          alt="Original image"
          filterCss={selectedFilterCss}
        />
        <ImageDisplay
          title="Edited"
          imageUrl={editedImageResult?.imageDataUrl}
          alt="Edited image"
          isLoading={isLoading && !editedImageResult}
        />
      </div>
       {(editedImageResult?.textResponse || editedImageResult?.imageDataUrl) && (
        <div className="bg-dark-card border border-dark-border rounded-xl p-4 flex flex-col sm:flex-row items-center justify-between gap-4">
            {editedImageResult.textResponse && (
                <p className="text-medium-text text-sm flex-grow">
                    <strong className="text-light-text">AI Response:</strong> {editedImageResult.textResponse}
                </p>
            )}
            <div className="w-full sm:w-auto flex-shrink-0">
                {editedImageResult.imageDataUrl && (
                <button
                    onClick={handleDownload}
                    className="flex items-center justify-center gap-2 bg-brand-purple text-white font-bold py-2 px-4 rounded-lg hover:bg-purple-700 transition-colors duration-200 w-full"
                >
                    <DownloadIcon className="w-5 h-5" />
                    Download
                </button>
                )}
            </div>
        </div>
       )}
    </div>
  );
};

export default ImageViewer;
