export enum ImageFormat {
  JPEG = 'image/jpeg',
  PNG = 'image/png',
  WEBP = 'image/webp',
  AVIF = 'image/avif',
}

export interface ImageDimensions {
  width: number;
  height: number;
}

export interface ConversionSettings {
  format: ImageFormat;
  quality: number; // 0 to 1
  dimensions: ImageDimensions;
  maintainAspectRatio: boolean;
}

export interface ProcessedImage {
  originalUrl: string;
  previewUrl: string;
  originalSize: number;
  processedSize: number; // estimate
  originalDimensions: ImageDimensions;
  name: string;
}
