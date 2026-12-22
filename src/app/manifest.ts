import type { MetadataRoute } from 'next';

export default function manifest(): MetadataRoute.Manifest {
  return {
    name: 'greyscale it. — Cinema & Pixel Studio',
    short_name: 'greyscale it.',
    description:
      'Turn any photo, GIF, short clip, or live camera feed into surreal Hollywood-inspired monochrome & pixel art.',
    start_url: '/',
    display: 'standalone',
    background_color: '#F4F3EF',
    theme_color: '#141414',
    orientation: 'portrait-primary',
    icons: [
      {
        src: '/icon-192.png',
        sizes: '192x192',
        type: 'image/png',
        purpose: 'any',
      },
      {
        src: '/icon-512.png',
        sizes: '512x512',
        type: 'image/png',
        purpose: 'maskable',
      },
    ],
  };
}
