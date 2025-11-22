import React from 'react';
import { ConversionSettings, ImageFormat, ImageDimensions } from '../types';
import { SUPPORTED_FORMATS } from '../constants';
import { LockClosedIcon, LockOpenIcon } from '@heroicons/react/24/outline';

interface SettingsPanelProps {
  settings: ConversionSettings;
  originalDimensions: ImageDimensions;
  onSettingsChange: (newSettings: ConversionSettings) => void;
}

const SettingsPanel: React.FC<SettingsPanelProps> = ({
  settings,
  originalDimensions,
  onSettingsChange,
}) => {
  const handleDimensionChange = (
    e: React.ChangeEvent<HTMLInputElement>,
    dimension: 'width' | 'height'
  ) => {
    const value = parseInt(e.target.value) || 0;
    const newDimensions = { ...settings.dimensions, [dimension]: value };

    if (settings.maintainAspectRatio && originalDimensions.width > 0) {
      const ratio = originalDimensions.width / originalDimensions.height;
      if (dimension === 'width') {
        newDimensions.height = Math.round(value / ratio);
      } else {
        newDimensions.width = Math.round(value * ratio);
      }
    }

    onSettingsChange({ ...settings, dimensions: newDimensions });
  };

  const toggleAspectRatio = () => {
    // Se stiamo attivando il blocco, ricalcoliamo l'altezza in base alla larghezza attuale
    let newDimensions = { ...settings.dimensions };
    if (!settings.maintainAspectRatio) {
       const ratio = originalDimensions.width / originalDimensions.height;
       newDimensions.height = Math.round(newDimensions.width / ratio);
    }

    onSettingsChange({
      ...settings,
      dimensions: newDimensions,
      maintainAspectRatio: !settings.maintainAspectRatio,
    });
  };

  const isLossless = settings.format === ImageFormat.PNG;

  return (
    <div className="bg-slate-900/50 rounded-2xl border border-slate-800 p-6 h-full">
      <h2 className="text-xl font-semibold text-white mb-6 flex items-center gap-2">
        Impostazioni
      </h2>

      <div className="space-y-8">
        {/* Formato */}
        <div className="space-y-3">
          <label className="text-sm font-medium text-slate-300 uppercase tracking-wider">Formato Output</label>
          <div className="grid grid-cols-2 gap-3">
            {SUPPORTED_FORMATS.map((fmt) => (
              <button
                key={fmt.value}
                onClick={() => onSettingsChange({ ...settings, format: fmt.value })}
                className={`
                  px-4 py-3 rounded-xl text-sm font-medium transition-all
                  ${settings.format === fmt.value
                    ? 'bg-brand-600 text-white shadow-lg shadow-brand-600/20 ring-1 ring-brand-400'
                    : 'bg-slate-800 text-slate-400 hover:bg-slate-700 hover:text-slate-200'}
                `}
              >
                {fmt.label}
              </button>
            ))}
          </div>
        </div>

        {/* Ridimensionamento */}
        <div className="space-y-3">
          <div className="flex items-center justify-between">
            <label className="text-sm font-medium text-slate-300 uppercase tracking-wider">Dimensioni (px)</label>
            <button
              onClick={toggleAspectRatio}
              className="text-slate-400 hover:text-brand-400 transition-colors p-1"
              title={settings.maintainAspectRatio ? "Sblocca proporzioni" : "Blocca proporzioni"}
            >
              {settings.maintainAspectRatio ? (
                <LockClosedIcon className="w-5 h-5" />
              ) : (
                <LockOpenIcon className="w-5 h-5" />
              )}
            </button>
          </div>
          
          <div className="flex items-center gap-4">
            <div className="relative w-full">
              <input
                type="number"
                value={settings.dimensions.width}
                onChange={(e) => handleDimensionChange(e, 'width')}
                className="w-full bg-slate-800 border border-slate-700 rounded-lg px-3 py-2 text-slate-200 focus:ring-2 focus:ring-brand-500 focus:border-transparent outline-none text-center"
                placeholder="W"
              />
              <span className="absolute right-3 top-2.5 text-xs text-slate-500 pointer-events-none">W</span>
            </div>
            <span className="text-slate-500">×</span>
            <div className="relative w-full">
              <input
                type="number"
                value={settings.dimensions.height}
                onChange={(e) => handleDimensionChange(e, 'height')}
                className="w-full bg-slate-800 border border-slate-700 rounded-lg px-3 py-2 text-slate-200 focus:ring-2 focus:ring-brand-500 focus:border-transparent outline-none text-center"
                placeholder="H"
              />
              <span className="absolute right-3 top-2.5 text-xs text-slate-500 pointer-events-none">H</span>
            </div>
          </div>
          
          <div className="text-xs text-slate-500 text-center">
            Originale: {originalDimensions.width} × {originalDimensions.height}
          </div>
        </div>

        {/* Qualità */}
        {!isLossless && (
          <div className="space-y-3">
            <div className="flex justify-between items-center">
              <label className="text-sm font-medium text-slate-300 uppercase tracking-wider">Qualità</label>
              <span className={`text-sm font-bold ${
                settings.quality > 0.8 ? 'text-green-400' : settings.quality > 0.5 ? 'text-yellow-400' : 'text-red-400'
              }`}>
                {Math.round(settings.quality * 100)}%
              </span>
            </div>
            <input
              type="range"
              min="0.1"
              max="1"
              step="0.01"
              value={settings.quality}
              onChange={(e) => onSettingsChange({ ...settings, quality: parseFloat(e.target.value) })}
              className="w-full h-2 bg-slate-700 rounded-lg appearance-none cursor-pointer accent-brand-500"
            />
            <p className="text-xs text-slate-500">
              Valori più alti aumentano la dimensione del file.
            </p>
          </div>
        )}
      </div>
    </div>
  );
};

export default SettingsPanel;
