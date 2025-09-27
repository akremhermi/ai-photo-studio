
import React from 'react';
import { CameraIcon } from './icons';

const Header: React.FC = () => {
  return (
    <header className="bg-dark-card border-b border-dark-border shadow-md">
      <div className="container mx-auto px-4 md:px-8 py-4 flex items-center gap-4">
        <CameraIcon className="w-8 h-8 text-brand-purple" />
        <h1 className="text-2xl md:text-3xl font-bold tracking-tight text-light-text">
          AI Photo Studio
        </h1>
      </div>
    </header>
  );
};

export default Header;
