import React from 'react';

export interface ResponsiveImageSpec {
  stem: string;
  widths: number[];
  width: number;
  height: number;
  fallbackWidth?: number;
}

/**
 * Exact intrinsic dimensions and pre-generated WebP/JPEG variants in /book/opt/.
 * Original source files in /book/ remain completely untouched.
 */
export const BOOK_IMAGE_SPECS: Record<string, ResponsiveImageSpec> = {
  'mohammed-afhaan-portrait': {
    stem: 'mohammed-afhaan-portrait',
    widths: [360, 640, 960],
    width: 1152,
    height: 864,
    fallbackWidth: 640,
  },
  'stamp-portrait-suit': {
    stem: 'stamp-portrait-suit',
    widths: [160, 320],
    width: 896,
    height: 1120,
    fallbackWidth: 320,
  },
  'stamp-hill-profile': {
    stem: 'stamp-hill-profile',
    widths: [160, 320],
    width: 864,
    height: 1152,
    fallbackWidth: 320,
  },
  'stamp-mirror-hoodie': {
    stem: 'stamp-mirror-hoodie',
    widths: [160, 320],
    width: 864,
    height: 1152,
    fallbackWidth: 320,
  },
  'stamp-forest-hoodie': {
    stem: 'stamp-forest-hoodie',
    widths: [160, 320],
    width: 864,
    height: 1152,
    fallbackWidth: 320,
  },
  'stamp-mirror-chair': {
    stem: 'stamp-mirror-chair',
    widths: [160, 320],
    width: 864,
    height: 1152,
    fallbackWidth: 320,
  },
  'stamp-hill-looking-down': {
    stem: 'stamp-hill-looking-down',
    widths: [160, 320],
    width: 864,
    height: 1152,
    fallbackWidth: 320,
  },
  airnexus: {
    stem: 'airnexus',
    widths: [520, 1024],
    width: 1024,
    height: 473,
    fallbackWidth: 520,
  },
  'industrial-emission-monitoring': {
    stem: 'industrial-emission-monitoring',
    widths: [520, 1024],
    width: 1024,
    height: 475,
    fallbackWidth: 520,
  },
  'smart-resume-analyzer': {
    stem: 'smart-resume-analyzer',
    widths: [520, 1024],
    width: 1024,
    height: 682,
    fallbackWidth: 520,
  },
  'technova-finalist-preview': {
    stem: 'technova-finalist-preview',
    widths: [560, 1120],
    width: 3360,
    height: 2560,
    fallbackWidth: 560,
  },
};

export function specKeyFromSrc(src?: string): string | null {
  if (!src) return null;
  const match = /\/book\/([^/.]+)\.(png|jpe?g)$/i.exec(src);
  return match && BOOK_IMAGE_SPECS[match[1]] ? match[1] : null;
}

interface OptimizedPictureProps {
  specKey: string;
  alt: string;
  className?: string;
  sizes: string;
  loading?: 'eager' | 'lazy';
  decoding?: 'sync' | 'async' | 'auto';
  fetchPriority?: 'high' | 'low' | 'auto';
}

export const OptimizedPicture: React.FC<OptimizedPictureProps> = ({
  specKey,
  alt,
  className,
  sizes,
  loading = 'lazy',
  decoding = 'async',
  fetchPriority,
}) => {
  const spec = BOOK_IMAGE_SPECS[specKey];
  if (!spec) return null;

  const webpSrcSet = spec.widths
    .map((w) => `/book/opt/${spec.stem}-${w}.webp ${w}w`)
    .join(', ');
  const jpgSrcSet = spec.widths
    .map((w) => `/book/opt/${spec.stem}-${w}.jpg ${w}w`)
    .join(', ');
  const fallback = `/book/opt/${spec.stem}-${spec.fallbackWidth ?? spec.widths[0]}.jpg`;

  // Use lowercase attribute name compatibility cleanly via spread for React 18
  const priorityProps = fetchPriority
    ? ({ fetchpriority: fetchPriority } as React.ImgHTMLAttributes<HTMLImageElement>)
    : {};

  return (
    <picture>
      <source type="image/webp" srcSet={webpSrcSet} sizes={sizes} />
      <source type="image/jpeg" srcSet={jpgSrcSet} sizes={sizes} />
      <img
        src={fallback}
        alt={alt}
        className={className}
        width={spec.width}
        height={spec.height}
        loading={loading}
        decoding={decoding}
        {...priorityProps}
      />
    </picture>
  );
};
