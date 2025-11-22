import { ImageFormat } from './types';

export const SUPPORTED_FORMATS = [
  { label: 'WebP (Consigliato)', value: ImageFormat.WEBP },
  { label: 'AVIF (Nuova Gen)', value: ImageFormat.AVIF },
  { label: 'JPEG', value: ImageFormat.JPEG },
  { label: 'PNG', value: ImageFormat.PNG },
];

export const DEFAULT_QUALITY = 0.85;

export const FILE_TYPES_ACCEPT = {
  'image/*': ['.jpeg', '.jpg', '.png', '.webp', '.avif', '.gif', '.bmp', '.tiff']
};
