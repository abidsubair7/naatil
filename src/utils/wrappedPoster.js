import { AVATARS } from '../components/AvatarGraphic';

export const POSTER_FORMATS = {
  story: { key: 'story', label: 'Instagram Story', width: 1080, height: 1920 },
  portrait: { key: 'portrait', label: 'Instagram Portrait', width: 1080, height: 1350 },
  square: { key: 'square', label: 'Square Post', width: 1080, height: 1080 },
};

function loadImage(src) {
  return new Promise((resolve) => {
    const img = new Image();
    img.crossOrigin = 'anonymous';
    img.onload = () => resolve(img);
    img.onerror = () => resolve(null);
    img.src = src;
  });
}

function fitText(ctx, text, maxWidth, fontWeight = '900', maxPx = 44, minPx = 22) {
  let size = maxPx;
  while (size >= minPx) {
    ctx.font = `${fontWeight} ${size}px "Plus Jakarta Sans", Arial, sans-serif`;
    if (ctx.measureText(text).width <= maxWidth) return size;
    size -= 2;
  }
  return minPx;
}

export async function renderWrappedPosterCanvas(wrappedData, formatKey = 'story') {
  const fmt = POSTER_FORMATS[formatKey] || POSTER_FORMATS.story;
  const { width, height } = fmt;
  const isSquare = formatKey === 'square';
  const isPortrait = formatKey === 'portrait';

  const canvas = document.createElement('canvas');
  canvas.width = width;
  canvas.height = height;
  const ctx = canvas.getContext('2d');

  // Primary Kerala dark green editorial backdrop
  ctx.fillStyle = '#124F40';
  ctx.fillRect(0, 0, width, height);

  // Subtle organic geometric circles
  ctx.fillStyle = 'rgba(255, 196, 0, 0.16)';
  ctx.beginPath();
  ctx.arc(width - 110, 140, 220, 0, Math.PI * 2);
  ctx.fill();

  ctx.fillStyle = 'rgba(245, 165, 208, 0.14)';
  ctx.beginPath();
  ctx.arc(110, height - 120, 240, 0, Math.PI * 2);
  ctx.fill();

  // Safe margin outer header
  const padX = 72;
  const topY = isSquare ? 42 : isPortrait ? 54 : 74;

  // Yellow year pill
  ctx.fillStyle = '#FFC700';
  ctx.beginPath();
  ctx.roundRect(padX, topY, 340, 54, 27);
  ctx.fill();
  ctx.fillStyle = '#151515';
  ctx.font = '900 22px "Plus Jakarta Sans", Arial, sans-serif';
  ctx.fillText(`KERALA WRAPPED ${wrappedData.year}`, padX + 28, topY + 35);

  ctx.fillStyle = 'rgba(255, 255, 255, 0.88)';
  ctx.font = '800 24px "Plus Jakarta Sans", Arial, sans-serif';
  ctx.textAlign = 'right';
  ctx.fillText('naatilevide.in', width - padX, topY + 35);
  ctx.textAlign = 'left';

  // Main Cream Card with balanced editorial proportions
  const cardX = padX;
  const cardY = isSquare ? 114 : isPortrait ? 132 : 160;
  const cardW = width - padX * 2;
  const heroH = isSquare ? 240 : isPortrait ? 330 : 520;
  const innerPad = isSquare ? 28 : 36;
  const heroX = cardX + innerPad;
  const heroY = cardY + innerPad;
  const heroW = cardW - innerPad * 2;
  const avatarR = isSquare ? 56 : isPortrait ? 68 : 88;
  const avatarCx = heroX + avatarR + 20;
  const avatarCy = heroY + heroH;

  const gridTop = avatarCy + (isSquare ? 96 : isPortrait ? 128 : 190);
  const gap = isSquare ? 18 : isPortrait ? 22 : 32;
  const cellW = (heroW - gap) / 2;
  const cellH = isSquare ? 134 : isPortrait ? 164 : 232;
  const bannerTopY = gridTop + cellH * 2 + gap + (isSquare ? 20 : isPortrait ? 26 : 36);
  const bannerH = isSquare ? 104 : isPortrait ? 122 : 152;
  const cardH = bannerTopY + bannerH + innerPad - cardY;

  // Hard offset shadow
  ctx.fillStyle = '#092B24';
  ctx.beginPath();
  ctx.roundRect(cardX + 14, cardY + 16, cardW, cardH, 50);
  ctx.fill();

  ctx.fillStyle = '#F7F5EF';
  ctx.beginPath();
  ctx.roundRect(cardX, cardY, cardW, cardH, 50);
  ctx.fill();
  ctx.lineWidth = 5.5;
  ctx.strokeStyle = '#151515';
  ctx.stroke();

  const avatarSrc = (AVATARS.find((a) => a.id === wrappedData.avatarId) || AVATARS[0]).src;
  const heroSrc = '/illustrations/hero-kerala.jpg';
  const [heroImg, avatarImg] = await Promise.all([loadImage(heroSrc), loadImage(avatarSrc)]);

  ctx.save();
  ctx.beginPath();
  ctx.roundRect(heroX, heroY, heroW, heroH, 36);
  ctx.clip();
  if (heroImg) {
    ctx.drawImage(heroImg, heroX, heroY, heroW, heroH);
  } else {
    ctx.fillStyle = '#C5D89D';
    ctx.fillRect(heroX, heroY, heroW, heroH);
  }
  const scrim = ctx.createLinearGradient(0, heroY + heroH * 0.45, 0, heroY + heroH);
  scrim.addColorStop(0, 'rgba(18, 75, 63, 0)');
  scrim.addColorStop(1, 'rgba(18, 75, 63, 0.72)');
  ctx.fillStyle = scrim;
  ctx.fillRect(heroX, heroY, heroW, heroH);
  ctx.restore();

  ctx.lineWidth = 4.5;
  ctx.strokeStyle = '#151515';
  ctx.beginPath();
  ctx.roundRect(heroX, heroY, heroW, heroH, 36);
  ctx.stroke();

  // Overlapping user avatar
  ctx.save();
  ctx.beginPath();
  ctx.arc(avatarCx, avatarCy, avatarR, 0, Math.PI * 2);
  ctx.closePath();
  ctx.clip();
  if (avatarImg) {
    ctx.drawImage(avatarImg, avatarCx - avatarR, avatarCy - avatarR, avatarR * 2, avatarR * 2);
  } else {
    ctx.fillStyle = '#124B3F';
    ctx.fillRect(avatarCx - avatarR, avatarCy - avatarR, avatarR * 2, avatarR * 2);
  }
  ctx.restore();

  ctx.lineWidth = 8;
  ctx.strokeStyle = '#F7F5EF';
  ctx.beginPath();
  ctx.arc(avatarCx, avatarCy, avatarR + 4, 0, Math.PI * 2);
  ctx.stroke();
  ctx.lineWidth = 4.5;
  ctx.strokeStyle = '#151515';
  ctx.beginPath();
  ctx.arc(avatarCx, avatarCy, avatarR, 0, Math.PI * 2);
  ctx.stroke();

  // Name & Personality next to avatar
  const nameX = avatarCx + avatarR + 28;
  const nameMaxW = cardX + cardW - innerPad - nameX;
  const nameSize = fitText(ctx, wrappedData.name, nameMaxW, '900', isSquare ? 46 : isPortrait ? 56 : 70, 28);
  ctx.fillStyle = '#151515';
  ctx.font = `900 ${nameSize}px "Plus Jakarta Sans", Arial, sans-serif`;
  ctx.fillText(wrappedData.name, nameX, avatarCy + (isSquare ? 42 : isPortrait ? 56 : 78));

  const personaText = `${wrappedData.personality?.name || 'Kerala Explorer'} · ${wrappedData.stats.topDistrict || wrappedData.homeDistrict || 'Kerala'}`;
  const personaSize = fitText(ctx, personaText.toUpperCase(), nameMaxW, '800', isSquare ? 20 : isPortrait ? 24 : 30, 15);
  ctx.fillStyle = '#F0784B';
  ctx.font = `800 ${personaSize}px "Plus Jakarta Sans", Arial, sans-serif`;
  ctx.fillText(personaText.toUpperCase(), nameX, avatarCy + (isSquare ? 72 : isPortrait ? 92 : 128));

  // 2x2 Bento Stat Cards (compact editorial rectangles)
  const exploredCount = wrappedData.stats.totalVerifiedExplored || wrappedData.stats.totalViewed || 0;
  const exploredLabel = wrappedData.stats.totalVerifiedExplored > 0 ? 'EXPLORED' : 'VIEWED';
  const bento = [
    {
      label: exploredLabel,
      value: `${exploredCount} ${exploredCount === 1 ? 'spot' : 'spots'}`,
      bg: '#F9A8D4',
      x: heroX,
      y: gridTop,
    },
    {
      label: 'SAVED',
      value: `${wrappedData.stats.totalSaved} ${wrappedData.stats.totalSaved === 1 ? 'place' : 'places'}`,
      bg: '#C5D89D',
      x: heroX + cellW + gap,
      y: gridTop,
    },
    {
      label: 'TOP DISTRICT',
      value: wrappedData.stats.topDistrict || 'Not set',
      bg: '#7DD3FC',
      x: heroX,
      y: gridTop + cellH + gap,
    },
    {
      label: 'TRAVEL SCORE',
      value: `${wrappedData.stats.totalXP} XP`,
      bg: '#FFC700',
      x: heroX + cellW + gap,
      y: gridTop + cellH + gap,
    },
  ];

  bento.forEach((b) => {
    ctx.fillStyle = '#151515';
    ctx.beginPath();
    ctx.roundRect(b.x + 8, b.y + 8, cellW, cellH, 32);
    ctx.fill();

    ctx.fillStyle = b.bg;
    ctx.beginPath();
    ctx.roundRect(b.x, b.y, cellW, cellH, 32);
    ctx.fill();
    ctx.lineWidth = 4.5;
    ctx.strokeStyle = '#151515';
    ctx.stroke();

    ctx.fillStyle = '#151515';
    ctx.font = `800 ${isSquare ? 18 : isPortrait ? 20 : 23}px "Plus Jakarta Sans", Arial, sans-serif`;
    ctx.fillText(b.label, b.x + 28, b.y + (isSquare ? 46 : isPortrait ? 54 : 68));

    const valSize = fitText(ctx, b.value, cellW - 52, '900', isSquare ? 34 : isPortrait ? 38 : 44, 22);
    ctx.font = `900 ${valSize}px "Plus Jakarta Sans", Arial, sans-serif`;
    ctx.fillText(b.value, b.x + 28, b.y + (isSquare ? 98 : isPortrait ? 118 : 154));
  });

  // Bottom Top Destination Banner inside card
  ctx.fillStyle = '#124B3F';
  ctx.beginPath();
  ctx.roundRect(heroX, bannerTopY, heroW, bannerH, 30);
  ctx.fill();

  ctx.fillStyle = '#FFC700';
  ctx.font = `800 ${isSquare ? 17 : isPortrait ? 20 : 24}px "Plus Jakarta Sans", Arial, sans-serif`;
  ctx.fillText('TOP DESTINATION', heroX + 34, bannerTopY + (isSquare ? 38 : isPortrait ? 46 : 56));

  const topPlaceName = wrappedData.stats.topDestination?.name || 'Discover Kerala';
  const topSize = fitText(ctx, topPlaceName, heroW - 68, '900', isSquare ? 32 : isPortrait ? 38 : 46, 22);
  ctx.fillStyle = '#FFFFFF';
  ctx.font = `900 ${topSize}px "Plus Jakarta Sans", Arial, sans-serif`;
  ctx.fillText(topPlaceName, heroX + 34, bannerTopY + (isSquare ? 82 : isPortrait ? 96 : 116));

  // Outer footer
  ctx.fillStyle = '#FFFFFF';
  ctx.font = `800 ${isSquare ? 22 : isPortrait ? 26 : 30}px "Plus Jakarta Sans", Arial, sans-serif`;
  ctx.textAlign = 'center';
  ctx.fillText('Discover Kerala & build yours at naatilevide.in', width / 2, height - (isSquare ? 24 : isPortrait ? 34 : 74));
  ctx.textAlign = 'left';

  return canvas;
}

export async function downloadWrappedPoster(wrappedData, formatKey = 'story', mimeType = 'image/png') {
  const canvas = await renderWrappedPosterCanvas(wrappedData, formatKey);
  const ext = mimeType === 'image/jpeg' ? 'jpg' : 'png';
  const safeName = (wrappedData.name || 'traveller').toLowerCase().replace(/[^a-z0-9]+/g, '-');
  const link = document.createElement('a');
  link.download = `naatilevide-wrapped-${wrappedData.year}-${formatKey}-${safeName}.${ext}`;
  link.href = canvas.toDataURL(mimeType, 0.94);
  link.click();
  return canvas;
}
