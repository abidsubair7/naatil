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

export async function renderTravelerCardCanvas({
  name = 'Traveller',
  avatarId = 'avatar-1',
  homeDistrict = 'Kerala',
  personalityName = 'Kerala Explorer',
  totalXP = 0,
  savedCount = 0,
  verifiedCount = 0,
  districtsCount = 0,
  badgesCount = 0,
  year = 2026,
}) {
  const width = 900;
  const height = 1220;
  const canvas = document.createElement('canvas');
  canvas.width = width;
  canvas.height = height;
  const ctx = canvas.getContext('2d');

  // Soft outer backdrop + white collector frame
  ctx.fillStyle = '#EBF2ED';
  ctx.fillRect(0, 0, width, height);

  const fx = 36;
  const fy = 36;
  const fw = width - 72;
  const fh = height - 72;

  ctx.fillStyle = '#FFFFFF';
  ctx.beginPath();
  ctx.roundRect(fx, fy, fw, fh, 56);
  ctx.fill();

  const ix = fx + 14;
  const iy = fy + 14;
  const iw = fw - 28;
  const ih = fh - 28;

  ctx.save();
  ctx.beginPath();
  ctx.roundRect(ix, iy, iw, ih, 44);
  ctx.clip();

  // Sky gradient
  const sky = ctx.createLinearGradient(ix, iy, ix + iw, iy + ih * 0.6);
  sky.addColorStop(0, '#0F5A4A');
  sky.addColorStop(0.55, '#1E3A5F');
  sky.addColorStop(1, '#FF7548');
  ctx.fillStyle = sky;
  ctx.fillRect(ix, iy, iw, ih);

  // Sun glow + orb
  const sunGlow = ctx.createRadialGradient(ix + iw * 0.72, iy + 205, 10, ix + iw * 0.72, iy + 205, 250);
  sunGlow.addColorStop(0, 'rgba(255, 224, 102, 0.92)');
  sunGlow.addColorStop(0.45, 'rgba(255, 117, 72, 0.42)');
  sunGlow.addColorStop(1, 'rgba(255, 117, 72, 0)');
  ctx.fillStyle = sunGlow;
  ctx.fillRect(ix, iy, iw, 520);

  ctx.fillStyle = '#FFC400';
  ctx.beginPath();
  ctx.arc(ix + iw * 0.72, iy + 195, 58, 0, Math.PI * 2);
  ctx.fill();

  // Twinkling stars
  [
    [120, 120, 3.5],
    [290, 95, 3],
    [470, 140, 4],
    [680, 105, 3],
  ].forEach(([sx, sy, sr]) => {
    ctx.fillStyle = 'rgba(255,255,255,0.75)';
    ctx.beginPath();
    ctx.arc(ix + sx, iy + sy, sr, 0, Math.PI * 2);
    ctx.fill();
  });

  // Layered misty Kerala hills
  ctx.fillStyle = 'rgba(42, 157, 143, 0.45)';
  ctx.beginPath();
  ctx.moveTo(ix, iy + 360);
  ctx.bezierCurveTo(ix + 160, iy + 240, ix + 340, iy + 310, ix + 520, iy + 270);
  ctx.bezierCurveTo(ix + 680, iy + 230, ix + 760, iy + 290, ix + iw, iy + 250);
  ctx.lineTo(ix + iw, iy + ih);
  ctx.lineTo(ix, iy + ih);
  ctx.closePath();
  ctx.fill();

  ctx.fillStyle = 'rgba(29, 105, 82, 0.85)';
  ctx.beginPath();
  ctx.moveTo(ix, iy + 430);
  ctx.bezierCurveTo(ix + 210, iy + 335, ix + 400, iy + 440, ix + 610, iy + 375);
  ctx.bezierCurveTo(ix + 730, iy + 335, ix + 790, iy + 370, ix + iw, iy + 350);
  ctx.lineTo(ix + iw, iy + ih);
  ctx.lineTo(ix, iy + ih);
  ctx.closePath();
  ctx.fill();

  // Stylized Palm Silhouette on Right
  ctx.save();
  ctx.strokeStyle = '#081C18';
  ctx.fillStyle = '#081C18';
  ctx.lineWidth = 12;
  ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.moveTo(ix + iw - 90, iy + 390);
  ctx.quadraticCurveTo(ix + iw - 110, iy + 290, ix + iw - 140, iy + 205);
  ctx.stroke();
  const px = ix + iw - 140;
  const py = iy + 205;
  [
    [-75, 25, -40, 12],
    [-60, -35, -25, -18],
    [70, -15, 35, -8],
    [80, 45, 42, 16],
  ].forEach(([dx, dy, cx1, cy1]) => {
    ctx.beginPath();
    ctx.moveTo(px, py);
    ctx.quadraticCurveTo(px + cx1, py + cy1, px + dx, py + dy);
    ctx.quadraticCurveTo(px + cx1 * 0.6, py + cy1 + 14, px, py + 10);
    ctx.fill();
  });
  ctx.restore();

  // Miniature Kerala Houseboat
  const bx = ix + 455;
  const by = iy + 368;
  ctx.fillStyle = '#F0784B';
  ctx.beginPath();
  ctx.moveTo(bx, by);
  ctx.lineTo(bx + 135, by);
  ctx.lineTo(bx + 116, by + 24);
  ctx.lineTo(bx + 19, by + 24);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = '#FFC400';
  ctx.beginPath();
  ctx.moveTo(bx + 24, by);
  ctx.quadraticCurveTo(bx + 67, by - 34, bx + 110, by);
  ctx.closePath();
  ctx.fill();

  // Dark frosted bottom scrim
  const scrim = ctx.createLinearGradient(0, iy + 280, 0, iy + ih);
  scrim.addColorStop(0, 'rgba(9, 19, 22, 0)');
  scrim.addColorStop(0.42, 'rgba(9, 19, 22, 0.88)');
  scrim.addColorStop(1, '#091316');
  ctx.fillStyle = scrim;
  ctx.fillRect(ix, iy, iw, ih);

  // Top Rank & Year Pills
  const level = Math.floor((Number(totalXP) || 0) / 100) + 1;
  const titles = ['Wanderer', 'Trailblazer', 'Pathfinder', 'Coast Seeker', 'Kerala Legend'];
  const rankTitle = titles[Math.min(level - 1, titles.length - 1)];
  const xpProgress = (Number(totalXP) || 0) % 100;

  ctx.font = '900 20px "Plus Jakarta Sans", Arial, sans-serif';
  const rankText = `LV.${level} · ${rankTitle.toUpperCase()}`;
  const rankW = Math.max(220, ctx.measureText(rankText).width + 44);
  ctx.fillStyle = '#FFC400';
  ctx.beginPath();
  ctx.roundRect(ix + 36, iy + 36, rankW, 48, 24);
  ctx.fill();
  ctx.fillStyle = '#151515';
  ctx.fillText(rankText, ix + 58, iy + 67);

  ctx.font = '800 19px "Plus Jakarta Sans", Arial, sans-serif';
  const yearText = `NAATILEVIDE · ${year}`;
  const yearW = ctx.measureText(yearText).width + 72;
  ctx.fillStyle = 'rgba(9, 19, 22, 0.72)';
  ctx.beginPath();
  ctx.roundRect(ix + iw - 36 - yearW, iy + 36, yearW, 48, 24);
  ctx.fill();
  ctx.fillStyle = '#4ADE80';
  ctx.beginPath();
  ctx.arc(ix + iw - 36 - yearW + 26, iy + 60, 7, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#FFFFFF';
  ctx.fillText(yearText, ix + iw - 36 - yearW + 44, iy + 67);

  // Avatar with gradient ring
  const avatarSrc = (AVATARS.find((a) => a.id === avatarId) || AVATARS[0]).src;
  const avatarImg = await loadImage(avatarSrc);
  const ax = ix + 132;
  const ay = iy + 350;
  const ar = 88;
  ctx.save();
  ctx.beginPath();
  ctx.arc(ax, ay, ar, 0, Math.PI * 2);
  ctx.clip();
  if (avatarImg) ctx.drawImage(avatarImg, ax - ar, ay - ar, ar * 2, ar * 2);
  else {
    ctx.fillStyle = '#124B3F';
    ctx.fillRect(ax - ar, ay - ar, ar * 2, ar * 2);
  }
  ctx.restore();
  const ringGrad = ctx.createLinearGradient(ax - ar, ay - ar, ax + ar, ay + ar);
  ringGrad.addColorStop(0, '#FFC400');
  ringGrad.addColorStop(0.5, '#FF7548');
  ringGrad.addColorStop(1, '#7DD3F7');
  ctx.lineWidth = 8;
  ctx.strokeStyle = ringGrad;
  ctx.beginPath();
  ctx.arc(ax, ay, ar + 4, 0, Math.PI * 2);
  ctx.stroke();

  // Name & Subtitle
  const nameSize = fitText(ctx, name || 'Traveller', iw - 88, '900', 64, 34);
  ctx.fillStyle = '#FFFFFF';
  ctx.font = `900 ${nameSize}px "Plus Jakarta Sans", Arial, sans-serif`;
  ctx.fillText(name || 'Traveller', ix + 44, iy + 520);

  ctx.fillStyle = 'rgba(255,255,255,0.75)';
  ctx.font = '600 30px "Plus Jakarta Sans", Arial, sans-serif';
  ctx.fillText(homeDistrict === 'All' ? 'Kerala Explorer' : `${homeDistrict}, Kerala`, ix + 44, iy + 566);

  // Personality Pill
  ctx.font = '800 24px "Plus Jakarta Sans", Arial, sans-serif';
  const pLabel = `✦  ${personalityName}`;
  const pW = Math.min(iw - 190, ctx.measureText(pLabel).width + 52);
  ctx.fillStyle = 'rgba(255,255,255,0.14)';
  ctx.beginPath();
  ctx.roundRect(ix + 44, iy + 602, pW, 58, 29);
  ctx.fill();
  ctx.fillStyle = '#FFFFFF';
  ctx.fillText(pLabel, ix + 68, iy + 639);

  ctx.fillStyle = 'rgba(255,255,255,0.14)';
  ctx.beginPath();
  ctx.roundRect(ix + 44 + pW + 16, iy + 602, 86, 58, 29);
  ctx.fill();
  ctx.fillStyle = '#FFFFFF';
  ctx.fillText(`+${badgesCount || districtsCount}`, ix + 44 + pW + 38, iy + 639);

  // XP Progress Bar
  const barX = ix + 44;
  const barY = iy + 694;
  const barW = iw - 260;
  ctx.fillStyle = 'rgba(255,255,255,0.15)';
  ctx.beginPath();
  ctx.roundRect(barX, barY, barW, 12, 6);
  ctx.fill();
  const fillGrad = ctx.createLinearGradient(barX, barY, barX + barW, barY);
  fillGrad.addColorStop(0, '#FFC400');
  fillGrad.addColorStop(1, '#FF7548');
  ctx.fillStyle = fillGrad;
  ctx.beginPath();
  ctx.roundRect(barX, barY, Math.max(40, (barW * Math.max(12, xpProgress)) / 100), 12, 6);
  ctx.fill();
  ctx.fillStyle = 'rgba(255,255,255,0.68)';
  ctx.font = '700 21px "Plus Jakarta Sans", Arial, sans-serif';
  ctx.fillText(`${100 - xpProgress} XP to Lv.${level + 1}`, barX + barW + 20, barY + 12);

  // 3-Column Stats with dividers
  const statsY = iy + 810;
  const cols = [
    { val: `★ ${verifiedCount}`, lbl: 'visited', x: ix + iw * 0.18 },
    { val: `${savedCount}`, lbl: 'saved', x: ix + iw * 0.5 },
    { val: `${totalXP} XP`, lbl: 'score', x: ix + iw * 0.82 },
  ];
  ctx.strokeStyle = 'rgba(255,255,255,0.14)';
  ctx.lineWidth = 2;
  [ix + iw * 0.34, ix + iw * 0.66].forEach((dx) => {
    ctx.beginPath();
    ctx.moveTo(dx, statsY - 38);
    ctx.lineTo(dx, statsY + 46);
    ctx.stroke();
  });
  ctx.textAlign = 'center';
  cols.forEach((c) => {
    ctx.fillStyle = '#FFFFFF';
    ctx.font = '800 40px "Plus Jakarta Sans", Arial, sans-serif';
    ctx.fillText(c.val, c.x, statsY);
    ctx.fillStyle = 'rgba(255,255,255,0.68)';
    ctx.font = '600 24px "Plus Jakarta Sans", Arial, sans-serif';
    ctx.fillText(c.lbl, c.x, statsY + 42);
  });

  // Footer Stamp
  ctx.fillStyle = 'rgba(255,255,255,0.95)';
  ctx.beginPath();
  ctx.roundRect(ix + 44, iy + ih - 122, iw - 88, 76, 38);
  ctx.fill();
  ctx.fillStyle = '#151515';
  ctx.font = '900 25px "Plus Jakarta Sans", Arial, sans-serif';
  ctx.fillText('Discover Kerala · naatilevide.in/wrapped/2026', ix + iw / 2, iy + ih - 76);
  ctx.textAlign = 'left';

  ctx.restore();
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
