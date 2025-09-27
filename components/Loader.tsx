
import React from 'react';

const Loader: React.FC = () => {
  return (
    <div className="absolute inset-0 bg-black/50 flex flex-col items-center justify-center z-10 rounded-xl">
      <div className="w-16 h-16 border-4 border-brand-purple border-t-transparent rounded-full animate-spin"></div>
      <p className="mt-4 text-xl font-semibold text-white">Editing your photo...</p>
    </div>
  );
};

export default Loader;
