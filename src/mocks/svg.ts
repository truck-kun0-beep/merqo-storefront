import type { ImageAsset } from '../api/schemas';

function encodeSvg(svg: string): string {
  return `data:image/svg+xml;charset=utf-8,${encodeURIComponent(svg.trim())}`;
}

export function makeLogoSvg(): ImageAsset {
  const svg = `
    <svg xmlns="http://www.w3.org/2000/svg" width="180" height="44" viewBox="0 0 180 44" fill="none">
      <rect width="44" height="44" rx="10" fill="#111827"/>
      <path d="M12 27C15 21 20 17 28 17C31 17 33 18 33 21C33 24 29 27 22 27H12Z" fill="#0f766e"/>
      <path d="M11 30H33" stroke="#ffffff" stroke-width="2.5" stroke-linecap="round"/>
      <text x="54" y="28" font-family="system-ui, sans-serif" font-size="18" font-weight="700" fill="#111827">KICKS DHAKA</text>
    </svg>
  `;
  const url = encodeSvg(svg);
  return { url, thumbUrl: url };
}

export function makeShoeImage(
  title: string,
  category: string,
  palette: { bg: string; primary: string; accent: string },
  angle: 'side' | 'detail' | 'sole' = 'side',
): ImageAsset {
  const safeTitle = title.replace(/&/g, '&amp;').replace(/</g, '&lt;').slice(0, 24);
  const safeCat = category.toUpperCase().replace(/&/g, '&amp;');
  const shape =
    angle === 'side'
      ? `<path d="M90 250 C115 205, 165 180, 215 190 C245 196, 270 220, 310 232 C328 237, 336 250, 330 264 L84 264 C78 264, 82 256, 90 250 Z" fill="${palette.primary}"/>
         <path d="M84 264 H332 C334 276, 326 284, 314 284 H92 C82 284, 78 275, 84 264 Z" fill="${palette.accent}"/>
         <path d="M165 198 L205 224 M185 192 L220 218" stroke="#ffffff" stroke-width="4" stroke-linecap="round" opacity="0.8"/>`
      : angle === 'detail'
        ? `<circle cx="200" cy="215" r="76" fill="${palette.primary}" opacity="0.16"/>
           <rect x="115" y="175" width="170" height="80" rx="28" fill="${palette.primary}"/>
           <path d="M135 215 H265" stroke="${palette.accent}" stroke-width="10" stroke-linecap="round"/>`
        : `<ellipse cx="200" cy="215" rx="115" ry="44" fill="${palette.accent}"/>
           <path d="M115 215 H285 M145 190 V240 M200 182 V248 M255 190 V240" stroke="#ffffff" stroke-width="4" stroke-linecap="round" opacity="0.7"/>`;

  const svg = `
    <svg xmlns="http://www.w3.org/2000/svg" width="400" height="400" viewBox="0 0 400 400">
      <rect width="400" height="400" fill="${palette.bg}"/>
      <text x="28" y="42" font-family="system-ui, sans-serif" font-size="13" font-weight="600" letter-spacing="1.5" fill="${palette.primary}" opacity="0.75">${safeCat}</text>
      ${shape}
      <text x="28" y="360" font-family="system-ui, sans-serif" font-size="16" font-weight="600" fill="#111827">${safeTitle}</text>
    </svg>
  `;
  const url = encodeSvg(svg);
  return { url, thumbUrl: url };
}

export function makeHeroSlideSvg(
  title: string,
  subtitle: string,
  bg: string,
  accent: string,
  mobile = false,
): string {
  const width = mobile ? 640 : 1280;
  const height = mobile ? 520 : 480;
  const safeTitle = title.replace(/&/g, '&amp;').replace(/</g, '&lt;');
  const safeSub = subtitle.replace(/&/g, '&amp;').replace(/</g, '&lt;');
  const svg = `
    <svg xmlns="http://www.w3.org/2000/svg" width="${width}" height="${height}" viewBox="0 0 ${width} ${height}">
      <rect width="${width}" height="${height}" fill="${bg}"/>
      <circle cx="${width * 0.78}" cy="${height * 0.48}" r="${mobile ? 150 : 190}" fill="${accent}" opacity="0.22"/>
      <path d="M${width * 0.62} ${height * 0.56} C${width * 0.68} ${height * 0.38}, ${width * 0.78} ${height * 0.36}, ${width * 0.88} ${height * 0.52} L${width * 0.9} ${height * 0.62} H${width * 0.6} Z" fill="${accent}" opacity="0.85"/>
      <text x="48" y="${mobile ? 110 : 150}" font-family="system-ui, sans-serif" font-size="14" font-weight="700" letter-spacing="2" fill="${accent}">MERQO TEST STORE</text>
      <text x="48" y="${mobile ? 165 : 210}" font-family="system-ui, sans-serif" font-size="${mobile ? 34 : 46}" font-weight="800" fill="#ffffff">${safeTitle}</text>
      <text x="48" y="${mobile ? 210 : 258}" font-family="system-ui, sans-serif" font-size="${mobile ? 18 : 22}" fill="#e5e7eb">${safeSub}</text>
    </svg>
  `;
  return encodeSvg(svg);
}

export function makeBannerSvg(title: string, bg: string, accent: string): string {
  const safeTitle = title.replace(/&/g, '&amp;').replace(/</g, '&lt;');
  const svg = `
    <svg xmlns="http://www.w3.org/2000/svg" width="1200" height="240" viewBox="0 0 1200 240">
      <rect width="1200" height="240" rx="16" fill="${bg}"/>
      <circle cx="1060" cy="120" r="140" fill="${accent}" opacity="0.22"/>
      <text x="56" y="108" font-family="system-ui, sans-serif" font-size="14" font-weight="700" letter-spacing="2" fill="${accent}">SEASONAL OFFER</text>
      <text x="56" y="152" font-family="system-ui, sans-serif" font-size="34" font-weight="800" fill="#ffffff">${safeTitle}</text>
    </svg>
  `;
  return encodeSvg(svg);
}
