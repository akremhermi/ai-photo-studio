import React, { useState, useRef } from 'react';
import ReactDOM from 'react-dom';
import ReactCrop, { centerCrop, makeAspectCrop, type Crop, type PixelCrop } from 'react-image-crop';

interface CropModalProps {
  imageSrc: string;
  onCropComplete: (file: File) => void;
  onCancel: () => void;
  originalFileName: string;
  originalFileType: string;
}

function getCroppedImg(image: HTMLImageElement, crop: PixelCrop, fileName: string, fileType: string): Promise<File> {
  const canvas = document.createElement('canvas');
  const scaleX = image.naturalWidth / image.width;
  const scaleY = image.naturalHeight / image.height;
  canvas.width = crop.width;
  canvas.height = crop.height;
  const ctx = canvas.getContext('2d');

  if (!ctx) {
    return Promise.reject(new Error('Could not get canvas context'));
  }

  const pixelRatio = window.devicePixelRatio;
  canvas.width = crop.width * pixelRatio;
  canvas.height = crop.height * pixelRatio;
  ctx.setTransform(pixelRatio, 0, 0, pixelRatio, 0, 0);
  ctx.imageSmoothingQuality = 'high';

  ctx.drawImage(
    image,
    crop.x * scaleX,
    crop.y * scaleY,
    crop.width * scaleX,
    crop.height * scaleY,
    0,
    0,
    crop.width,
    crop.height
  );

  return new Promise((resolve, reject) => {
    canvas.toBlob((blob) => {
      if (!blob) {
        reject(new Error('Canvas toBlob failed'));
        return;
      }
      const file = new File([blob], fileName, { type: fileType });
      resolve(file);
    }, fileType);
  });
}


const CropModal: React.FC<CropModalProps> = ({ imageSrc, onCropComplete, onCancel, originalFileName, originalFileType }) => {
  const [crop, setCrop] = useState<Crop>();
  const [completedCrop, setCompletedCrop] = useState<PixelCrop>();
  const imgRef = useRef<HTMLImageElement>(null);

  function onImageLoad(e: React.SyntheticEvent<HTMLImageElement>) {
    const { width, height } = e.currentTarget;
    const initialCrop = centerCrop(
      makeAspectCrop(
        {
          unit: '%',
          width: 90,
        },
        1,
        width,
        height
      ),
      width,
      height
    );
    setCrop(initialCrop);
  }

  const handleCrop = async () => {
    if (completedCrop?.width && completedCrop?.height && imgRef.current) {
      try {
        const croppedImageFile = await getCroppedImg(imgRef.current, completedCrop, originalFileName, originalFileType);
        onCropComplete(croppedImageFile);
      } catch (e) {
        console.error(e);
      }
    }
  };

  return ReactDOM.createPortal(
    <div className="fixed inset-0 bg-black/80 z-50 flex items-center justify-center p-4" aria-modal="true" role="dialog">
      <div className="bg-dark-card rounded-xl shadow-2xl p-6 border border-dark-border max-w-2xl w-full flex flex-col">
        <h2 className="text-xl font-bold mb-4 text-light-text flex-shrink-0">Crop Your Image</h2>
        <div className="flex-grow min-h-0 flex items-center justify-center mb-4 bg-gray-900/50 rounded-lg p-2">
          <ReactCrop
            crop={crop}
            onChange={(_, percentCrop) => setCrop(percentCrop)}
            onComplete={(c) => setCompletedCrop(c)}
            aspect={1}
            minWidth={100}
            minHeight={100}
          >
            <img
              ref={imgRef}
              alt="Crop me"
              src={imageSrc}
              onLoad={onImageLoad}
              style={{ maxHeight: '60vh', objectFit: 'contain' }}
            />
          </ReactCrop>
        </div>
        <div className="flex justify-end gap-4 flex-shrink-0">
          <button
            onClick={onCancel}
            className="bg-gray-600 text-white font-bold py-2 px-5 rounded-lg hover:bg-gray-500 transition-colors duration-200"
          >
            Cancel
          </button>
          <button
            onClick={handleCrop}
            disabled={!completedCrop?.width || !completedCrop?.height}
            className="bg-brand-purple text-white font-bold py-2 px-5 rounded-lg hover:bg-purple-700 transition-colors duration-200 disabled:bg-gray-600 disabled:cursor-not-allowed"
          >
            Crop Image
          </button>
        </div>
      </div>
    </div>,
    document.body
  );
};

export default CropModal;