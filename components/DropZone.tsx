import React, { useRef, useState } from 'react';
import { ArrowUpTrayIcon } from '@heroicons/react/24/outline';

interface DropZoneProps {
  onFileSelect: (file: File) => void;
}

const DropZone: React.FC<DropZoneProps> = ({ onFileSelect }) => {
  const [isDragOver, setIsDragOver] = useState(false);
  const inputRef = useRef<HTMLInputElement>(null);

  const handleDragOver = (e: React.DragEvent) => {
    e.preventDefault();
    setIsDragOver(true);
  };

  const handleDragLeave = (e: React.DragEvent) => {
    e.preventDefault();
    setIsDragOver(false);
  };

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault();
    setIsDragOver(false);
    const files = e.dataTransfer.files;
    if (files && files.length > 0) {
      validateAndPassFile(files[0]);
    }
  };

  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = e.target.files;
    if (files && files.length > 0) {
      validateAndPassFile(files[0]);
    }
  };

  const validateAndPassFile = (file: File) => {
    if (file.type.startsWith('image/')) {
      onFileSelect(file);
    } else {
      alert('Per favore seleziona un file immagine valido.');
    }
  };

  return (
    <div
      className={`
        relative group cursor-pointer
        border-2 border-dashed rounded-2xl p-12
        transition-all duration-300 ease-in-out
        flex flex-col items-center justify-center text-center
        ${isDragOver 
          ? 'border-brand-500 bg-brand-500/10 shadow-[0_0_30px_rgba(59,130,246,0.2)]' 
          : 'border-slate-700 hover:border-slate-500 bg-slate-900/50 hover:bg-slate-800/50'}
      `}
      onDragOver={handleDragOver}
      onDragLeave={handleDragLeave}
      onDrop={handleDrop}
      onClick={() => inputRef.current?.click()}
    >
      <input
        type="file"
        ref={inputRef}
        className="hidden"
        accept="image/*"
        onChange={handleInputChange}
      />
      
      <div className={`
        p-4 rounded-full mb-4 transition-colors duration-300
        ${isDragOver ? 'bg-brand-500 text-white' : 'bg-slate-800 text-slate-400 group-hover:text-brand-400'}
      `}>
        <ArrowUpTrayIcon className="h-8 w-8" />
      </div>
      
      <h3 className="text-lg font-semibold text-slate-200 mb-2">
        Carica la tua immagine
      </h3>
      <p className="text-sm text-slate-400 max-w-xs mx-auto">
        Trascina qui il file o clicca per sfogliare.
        <br />
        <span className="text-xs text-slate-500 mt-2 block">JPG, PNG, WebP, AVIF supportati</span>
      </p>
    </div>
  );
};

export default DropZone;
