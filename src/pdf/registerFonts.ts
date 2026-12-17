import { Font } from '@react-pdf/renderer';
import barlowRegularUrl from '../assets/fonts/Barlow-Regular.ttf?url';
import barlowSemiBoldUrl from '../assets/fonts/Barlow-SemiBold.ttf?url';
import barlowBoldUrl from '../assets/fonts/Barlow-Bold.ttf?url';
import sourceSansRegularUrl from '../assets/fonts/SourceSans3-Regular.ttf?url';
import sourceSansItalicUrl from '../assets/fonts/SourceSans3-Italic.ttf?url';
import sourceSansSemiBoldUrl from '../assets/fonts/SourceSans3-Semibold.ttf?url';
import sourceSansBoldUrl from '../assets/fonts/SourceSans3-Bold.ttf?url';

let fontsRegistered = false;

function resolveFontSrc(viteAssetUrl: string, fileName: string): string {
  // En Vitest (jsdom incluye window + process.versions.node) leer el archivo TTF local en disco
  if (typeof process !== 'undefined' && Boolean(process.versions?.node) && !viteAssetUrl.startsWith('http') && !viteAssetUrl.startsWith('data:') && !viteAssetUrl.startsWith('blob:')) {
    return `${process.cwd()}/src/assets/fonts/${fileName}`;
  }
  return viteAssetUrl;
}

export function ensurePdfFontsRegistered(): void {
  if (fontsRegistered) return;

  Font.register({
    family: 'Barlow',
    fonts: [
      { src: resolveFontSrc(barlowRegularUrl, 'Barlow-Regular.ttf'), fontWeight: 400 },
      { src: resolveFontSrc(barlowSemiBoldUrl, 'Barlow-SemiBold.ttf'), fontWeight: 600 },
      { src: resolveFontSrc(barlowBoldUrl, 'Barlow-Bold.ttf'), fontWeight: 700 },
    ],
  });

  Font.register({
    family: 'Source Sans 3',
    fonts: [
      { src: resolveFontSrc(sourceSansRegularUrl, 'SourceSans3-Regular.ttf'), fontWeight: 400 },
      {
        src: resolveFontSrc(sourceSansItalicUrl, 'SourceSans3-Italic.ttf'),
        fontWeight: 400,
        fontStyle: 'italic',
      },
      { src: resolveFontSrc(sourceSansSemiBoldUrl, 'SourceSans3-Semibold.ttf'), fontWeight: 600 },
      { src: resolveFontSrc(sourceSansBoldUrl, 'SourceSans3-Bold.ttf'), fontWeight: 700 },
    ],
  });

  // Evita cortes de guion automático en palabras con acentos en español
  Font.registerHyphenationCallback((word) => [word]);

  fontsRegistered = true;
}
