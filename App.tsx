import React, { useState, useCallback, useMemo } from 'react';
import Header from './components/Header';
import ControlPanel from './components/ControlPanel';
import ImageViewer from './components/ImageViewer';
import { editImageWithPrompt } from './services/geminiService';
import type { EditedImageResult, Filter } from './types';
import Loader from './components/Loader';
import CropModal from './components/CropModal';

const filters: Filter[] = [
  { name: 'Grayscale', css: 'grayscale(100%)' },
  { name: 'Sepia', css: 'sepia(100%)' },
  { name: 'Invert', css: 'invert(100%)' },
  { name: 'Contrast', css: 'contrast(200%)' },
  { name: 'Saturate', css: 'saturate(2)' },
  { name: 'Vintage', css: 'sepia(60%) contrast(110%) brightness(90%)' },
];

const applyFilterToImage = (imageFile: File, filterCss: string): Promise<File> => {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = (event) => {
      if (!event.target?.result) {
        return reject(new Error('FileReader did not return a result.'));
      }
      const img = new Image();
      img.onload = () => {
        const canvas = document.createElement('canvas');
        canvas.width = img.width;
        canvas.height = img.height;
        const ctx = canvas.getContext('2d');
        if (!ctx) {
          return reject(new Error('Could not get canvas context'));
        }
        ctx.filter = filterCss;
        ctx.drawImage(img, 0, 0);
        canvas.toBlob((blob) => {
          if (!blob) {
            return reject(new Error('Canvas toBlob failed'));
          }
          const newFile = new File([blob], imageFile.name, { type: imageFile.type });
          resolve(newFile);
        }, imageFile.type);
      };
      img.onerror = (err) => reject(err);
      img.src = event.target.result as string;
    };
    reader.onerror = (err) => reject(err);
    reader.readAsDataURL(imageFile);
  });
};


const App: React.FC = () => {
  const [rawImage, setRawImage] = useState<File | null>(null);
  const [croppedImage, setCroppedImage] = useState<File | null>(null);
  const [prompt, setPrompt] = useState<string>('');
  const [editedImageResult, setEditedImageResult] = useState<EditedImageResult | null>(null);
  const [isLoading, setIsLoading] = useState<boolean>(false);
  const [error, setError] = useState<string>('');
  const [selectedFilter, setSelectedFilter] = useState<Filter | null>(null);
  const [isCropping, setIsCropping] = useState<boolean>(false);

  const rawImageUrl = useMemo(() => {
    if (rawImage) {
      return URL.createObjectURL(rawImage);
    }
    return null;
  }, [rawImage]);

  const handleImageSelect = (file: File) => {
    setRawImage(file);
    setCroppedImage(null);
    setEditedImageResult(null);
    setSelectedFilter(null);
    setError('');
    setIsCropping(true);
  };
  
  const handleCropComplete = (newCroppedImage: File) => {
    setCroppedImage(newCroppedImage);
    setIsCropping(false);
  };
  
  const handleCropCancel = () => {
    setIsCropping(false);
    if (!croppedImage) {
      setRawImage(null);
    }
  };

  const handleRecrop = () => {
    if (rawImage) {
      setIsCropping(true);
    }
  };


  const handleSubmit = useCallback(async () => {
    if (!croppedImage) {
      setError('Please upload and crop an image first.');
      return;
    }
    if (!prompt.trim()) {
      setError('Please enter an editing prompt.');
      return;
    }

    setIsLoading(true);
    setError('');
    setEditedImageResult(null);

    try {
      const imageToProcess = selectedFilter
        ? await applyFilterToImage(croppedImage, selectedFilter.css)
        : croppedImage;
        
      const result = await editImageWithPrompt(imageToProcess, prompt);
      setEditedImageResult(result);
    } catch (err) {
      console.error(err);
      setError(err instanceof Error ? err.message : 'An unknown error occurred.');
    } finally {
      setIsLoading(false);
    }
  }, [croppedImage, prompt, selectedFilter]);

  return (
    <div className="min-h-screen bg-dark-bg text-light-text font-sans flex flex-col">
      <Header />
      <main className="flex-grow container mx-auto p-4 md:p-8 flex flex-col lg:flex-row gap-8">
        <div className="lg:w-1/3 flex-shrink-0">
          <ControlPanel
            onImageSelect={handleImageSelect}
            originalImage={croppedImage}
            onRecrop={handleRecrop}
            prompt={prompt}
            setPrompt={setPrompt}
            onSubmit={handleSubmit}
            isLoading={isLoading}
            filters={filters}
            selectedFilter={selectedFilter}
            onSelectFilter={setSelectedFilter}
          />
        </div>
        <div className="lg:w-2/3 flex-grow flex flex-col">
          {error && (
            <div className="bg-red-900/50 border border-red-700 text-red-300 px-4 py-3 rounded-lg mb-4" role="alert">
              <strong className="font-bold">Error: </strong>
              <span className="block sm:inline">{error}</span>
            </div>
          )}
          {isLoading && <Loader />}
          <ImageViewer
            originalImage={croppedImage}
            editedImageResult={editedImageResult}
            isLoading={isLoading}
            selectedFilterCss={selectedFilter?.css}
          />
        </div>
      </main>
       {isCropping && rawImageUrl && (
        <CropModal 
          imageSrc={rawImageUrl}
          onCropComplete={handleCropComplete}
          onCancel={handleCropCancel}
          originalFileName={rawImage?.name || 'image.png'}
          originalFileType={rawImage?.type || 'image/png'}
        />
      )}
    </div>
  );
};

export default App;