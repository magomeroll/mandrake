import React, { useState, useEffect, useCallback } from 'react';
import Header from './components/Header';
import DropZone from './components/DropZone';
import SettingsPanel from './components/SettingsPanel';
import { ImageFormat, ProcessedImage, ConversionSettings } from './types';
import { DEFAULT_QUALITY } from './constants';
import { readFileAsDataURL, convertImage, formatBytes, loadImage } from './utils/imageProcessor';
import { ArrowDownTrayIcon, ArrowPathIcon, TrashIcon } from '@heroicons/react/24/outline';

const App: React.FC = () => {
  const [isProcessing, setIsProcessing] = useState(false);
  const [processedImage, setProcessedImage] = useState<ProcessedImage | null>(null);
  const [settings, setSettings] = useState<ConversionSettings>({
    format: ImageFormat.WEBP,
    quality: DEFAULT_QUALITY,
    dimensions: { width: 0, height: 0 },
    maintainAspectRatio: true,
  });

  // Handle file upload
  const handleFileSelect = async (file: File) => {
    setIsProcessing(true);
    try {
      const originalUrl = await readFileAsDataURL(file);
      const img = await loadImage(originalUrl);
      
      const dimensions = { width: img.width, height: img.height };
      
      setSettings(prev => ({
        ...prev,
        dimensions: dimensions,
        maintainAspectRatio: true // Reset to true on new image
      }));

      // Initial conversion to display preview immediately
      const previewUrl = await convertImage(
        originalUrl,
        img.width,
        img.height,
        ImageFormat.WEBP,
        DEFAULT_QUALITY
      );

      setProcessedImage({
        originalUrl,
        previewUrl,
        originalSize: file.size,
        processedSize: 0, // Will be calculated after next effect
        originalDimensions: dimensions,
        name: file.name.split('.').slice(0, -1).join('.'),
      });

    } catch (error) {
      console.error("Errore caricamento immagine:", error);
      alert("Impossibile caricare l'immagine.");
    } finally {
      setIsProcessing(false);
    }
  };

  // Debounced re-conversion logic
  useEffect(() => {
    if (!processedImage) return;

    const timer = setTimeout(async () => {
      setIsProcessing(true);
      try {
        const newUrl = await convertImage(
          processedImage.originalUrl,
          settings.dimensions.width,
          settings.dimensions.height,
          settings.format,
          settings.quality
        );

        // Estimate size (Base64 length approx)
        // remove header data:image/xxx;base64,
        const base64Length = newUrl.length - (newUrl.indexOf(',') + 1);
        const sizeInBytes = Math.ceil((base64Length * 3) / 4); // rough conversion

        setProcessedImage(prev => prev ? ({
          ...prev,
          previewUrl: newUrl,
          processedSize: sizeInBytes
        }) : null);
      } catch (e) {
        console.error("Conversion error", e);
      } finally {
        setIsProcessing(false);
      }
    }, 500); // 500ms debounce

    return () => clearTimeout(timer);
  }, [
    settings.dimensions.width,
    settings.dimensions.height,
    settings.format,
    settings.quality,
    processedImage?.originalUrl // dependency only on ID or URL, not full object to avoid loops if structure changes
  ]);

  const handleDownload = () => {
    if (!processedImage) return;
    
    const link = document.createElement('a');
    link.href = processedImage.previewUrl;
    
    // Determine extension
    const extensions: Record<string, string> = {
      [ImageFormat.JPEG]: 'jpg',
      [ImageFormat.PNG]: 'png',
      [ImageFormat.WEBP]: 'webp',
      [ImageFormat.AVIF]: 'avif',
    };
    const ext = extensions[settings.format] || 'img';
    
    link.download = `${processedImage.name}_converted.${ext}`;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  const handleReset = () => {
    setProcessedImage(null);
    setSettings(prev => ({ ...prev, dimensions: { width: 0, height: 0 } }));
  };

  return (
    <div className="min-h-screen flex flex-col bg-slate-950">
      <Header />

      <main className="flex-grow max-w-7xl w-full mx-auto px-4 sm:px-6 lg:px-8 py-8">
        
        {!processedImage ? (
          <div className="h-[60vh] flex flex-col items-center justify-center animate-fade-in">
            <div className="w-full max-w-xl">
              <DropZone onFileSelect={handleFileSelect} />
              {isProcessing && (
                <div className="mt-4 text-center text-brand-400 animate-pulse">
                  Elaborazione in corso...
                </div>
              )}
            </div>
          </div>
        ) : (
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 h-full animate-fade-in">
            
            {/* Left: Preview Area */}
            <div className="lg:col-span-8 flex flex-col gap-4">
              <div className="bg-slate-900/50 border border-slate-800 rounded-2xl p-6 flex-grow flex flex-col items-center justify-center relative overflow-hidden min-h-[500px]">
                <div className="absolute inset-0 bg-[url('https://www.transparenttextures.com/patterns/dark-matter.png')] opacity-20 pointer-events-none"></div>
                
                {isProcessing && (
                  <div className="absolute top-4 right-4 z-20 bg-slate-900/80 backdrop-blur px-3 py-1 rounded-full border border-brand-500/30 flex items-center gap-2">
                    <ArrowPathIcon className="w-4 h-4 text-brand-400 animate-spin" />
                    <span className="text-xs text-brand-200">Aggiornamento...</span>
                  </div>
                )}

                <div className="relative z-10 max-w-full max-h-full shadow-2xl rounded-lg overflow-hidden">
                  <img 
                    src={processedImage.previewUrl} 
                    alt="Preview" 
                    className="max-w-full max-h-[600px] object-contain mx-auto"
                  />
                </div>

                <div className="absolute bottom-6 left-0 right-0 flex justify-center gap-8 text-sm font-medium text-slate-300 bg-slate-950/60 backdrop-blur py-2">
                  <div className="flex flex-col items-center">
                     <span className="text-xs text-slate-500 uppercase tracking-wider">Originale</span>
                     <span>{formatBytes(processedImage.originalSize)}</span>
                  </div>
                  <div className="w-px bg-slate-700"></div>
                  <div className="flex flex-col items-center">
                     <span className="text-xs text-slate-500 uppercase tracking-wider">Stimato</span>
                     <span className={processedImage.processedSize < processedImage.originalSize ? "text-green-400" : "text-yellow-400"}>
                        {formatBytes(processedImage.processedSize)}
                     </span>
                  </div>
                </div>
              </div>
            </div>

            {/* Right: Settings & Actions */}
            <div className="lg:col-span-4 flex flex-col gap-4">
              <SettingsPanel 
                settings={settings} 
                originalDimensions={processedImage.originalDimensions}
                onSettingsChange={setSettings} 
              />

              <div className="bg-slate-900/50 rounded-2xl border border-slate-800 p-6 space-y-4">
                 <button
                    onClick={handleDownload}
                    disabled={isProcessing}
                    className="w-full bg-brand-600 hover:bg-brand-500 text-white font-bold py-4 px-6 rounded-xl shadow-lg shadow-brand-600/20 flex items-center justify-center gap-2 transition-all disabled:opacity-50 disabled:cursor-not-allowed transform hover:-translate-y-0.5"
                 >
                    <ArrowDownTrayIcon className="w-6 h-6" />
                    Scarica Immagine
                 </button>

                 <button
                    onClick={handleReset}
                    className="w-full bg-slate-800 hover:bg-slate-700 text-slate-300 font-semibold py-3 px-6 rounded-xl flex items-center justify-center gap-2 transition-all"
                 >
                    <TrashIcon className="w-5 h-5" />
                    Converti un'altra
                 </button>
              </div>
            </div>

          </div>
        )}
      </main>
    </div>
  );
};

export default App;
