import { useEffect, useRef, useState } from 'react';

function drawStoryCanvas(canvas, name, place) {
  const ctx = canvas.getContext('2d');
  const w = canvas.width;
  const h = canvas.height;
  const rounded = (x, y, width, height, radius, fill) => {
    ctx.fillStyle = fill;
    ctx.beginPath();
    ctx.roundRect(x, y, width, height, radius);
    ctx.fill();
  };
  const pill = (text, x, y, angle, color, textColor) => {
    ctx.save();
    ctx.translate(x, y);
    ctx.rotate(angle);
    ctx.font = '800 25px Arial, sans-serif';
    const width = ctx.measureText(text).width + 44;
    rounded(-width / 2, -25, width, 50, 25, color);
    ctx.fillStyle = textColor;
    ctx.textAlign = 'center';
    ctx.fillText(text, 0, 9);
    ctx.restore();
  };

  const gradient = ctx.createLinearGradient(0, 0, w, h);
  gradient.addColorStop(0, '#7b22ff');
  gradient.addColorStop(0.56, '#7428e9');
  gradient.addColorStop(1, '#5314b9');
  ctx.fillStyle = gradient;
  ctx.fillRect(0, 0, w, h);

  ctx.strokeStyle = 'rgba(213,155,255,.28)';
  ctx.lineWidth = 12;
  ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.moveTo(30, 650);
  ctx.bezierCurveTo(170, 420, 360, 580, 260, 820);
  ctx.bezierCurveTo(130, 1110, 60, 1250, 300, 1370);
  ctx.stroke();
  ctx.beginPath();
  ctx.moveTo(760, 40);
  ctx.bezierCurveTo(1030, 160, 800, 370, 1010, 520);
  ctx.bezierCurveTo(1150, 620, 910, 750, 760, 660);
  ctx.stroke();

  ctx.fillStyle = 'rgba(255,255,255,.2)';
  for (let i = 0; i < 16; i++) {
    ctx.beginPath();
    ctx.arc(90 + (i % 4) * 34, 350 + Math.floor(i / 4) * 34, 5, 0, Math.PI * 2);
    ctx.fill();
  }

  pill('HILL STATIONS', 180, 330, -0.35, '#f3c45d', '#12332b');
  pill('WATERFALLS', 875, 145, 0.18, '#ef7651', '#fff');
  pill('BEACH DAYS', 810, 285, 0.32, '#f5f6ef', '#12332b');
  pill('HIDDEN GEMS', 925, 500, -0.22, '#f3c45d', '#12332b');
  pill('KERALA', 180, 1090, 0.28, '#ef7651', '#fff');

  ctx.textAlign = 'left';
  rounded(72, 58, 116, 116, 28, '#103f37');
  ctx.fillStyle = '#fff';
  ctx.font = '900 68px Arial, sans-serif';
  ctx.fillText('n.', 96, 140);
  ctx.fillStyle = '#f17c58';
  ctx.beginPath();
  ctx.arc(170, 78, 10, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#f5f6ef';
  ctx.font = '900 54px Arial, sans-serif';
  ctx.fillText('naatilevide', 220, 137);
  ctx.fillStyle = '#f17c58';
  ctx.font = '900 47px Arial, sans-serif';
  ctx.fillText('?', 552, 137);

  ctx.fillStyle = '#fff';
  ctx.font = '900 78px Arial, sans-serif';
  ctx.textAlign = 'center';
  ctx.fillText('DISCOVER', w / 2, 370);
  ctx.fillStyle = '#eaff45';
  ctx.fillText('KERALA', w / 2, 455);
  ctx.font = '700 28px Arial, sans-serif';
  ctx.fillStyle = 'rgba(255,255,255,.9)';
  ctx.fillText('Find your next place.', w / 2, 515);

  const phoneX = 255;
  const phoneY = 610;
  const phoneW = 570;
  const phoneH = 930;
  rounded(phoneX + 14, phoneY + 22, phoneW, phoneH, 68, 'rgba(20,5,55,.35)');
  rounded(phoneX, phoneY, phoneW, phoneH, 68, '#16121f');
  rounded(phoneX + 20, phoneY + 22, phoneW - 40, phoneH - 44, 50, '#f4f0ff');
  rounded(phoneX + 196, phoneY + 24, 178, 42, 22, '#16121f');

  ctx.fillStyle = '#4c1c93';
  ctx.textAlign = 'left';
  ctx.font = '900 28px Arial, sans-serif';
  ctx.fillText('naatilevide?', phoneX + 54, phoneY + 125);
  ctx.fillStyle = '#8c77aa';
  ctx.font = '600 18px Arial, sans-serif';
  ctx.fillText('Explore Kerala', phoneX + 54, phoneY + 157);
  rounded(phoneX + 48, phoneY + 190, phoneW - 96, 68, 22, '#e9e2ff');
  ctx.fillStyle = '#6e5d8d';
  ctx.font = '500 21px Arial, sans-serif';
  ctx.fillText('Search places...', phoneX + 88, phoneY + 232);

  ctx.fillStyle = '#241040';
  ctx.font = '900 36px Arial, sans-serif';
  ctx.fillText('Places worth', phoneX + 48, phoneY + 350);
  ctx.fillText('the journey.', phoneX + 48, phoneY + 395);

  rounded(phoneX + 48, phoneY + 725, 220, 58, 18, '#eaff45');
  ctx.fillStyle = '#241040';
  ctx.font = '800 20px Arial, sans-serif';
  ctx.fillText('Save places', phoneX + 90, phoneY + 761);

  ctx.fillStyle = '#fff';
  ctx.textAlign = 'center';
  ctx.font = '700 25px Arial, sans-serif';
  ctx.fillText('Explore', phoneX + 115, phoneY + 855);
  ctx.fillText('Map', phoneX + 285, phoneY + 855);
  ctx.fillText('Saved', phoneX + 450, phoneY + 855);

  const fitFont = (text, maxWidth, startSize, minSize) => {
    let size = startSize;
    do {
      ctx.font = '900 ' + size + 'px Arial, sans-serif';
      size -= 2;
    } while (size > minSize && ctx.measureText(text).width > maxWidth);
    return ctx.font;
  };

  ctx.textAlign = 'left';
  ctx.fillStyle = '#fff';
  ctx.font = '700 28px Arial, sans-serif';
  ctx.fillText('MY FAVOURITE PLACE', 88, 1660);
  ctx.fillStyle = '#eaff45';
  fitFont((place || 'Your favourite place').toUpperCase(), 900, 78, 42);
  ctx.fillText((place || 'Your favourite place').toUpperCase(), 88, 1750);
  ctx.fillStyle = '#fff';
  fitFont(name || 'Your name', 900, 54, 30);
  ctx.fillText(name || 'Your name', 88, 1835);
  ctx.font = '900 32px Arial, sans-serif';
  ctx.fillText('naatilevide.in', 88, 1890);

  rounded(phoneX + 48, phoneY + 435, phoneW - 96, 250, 30, '#6e29de');
  ctx.fillStyle = '#eaff45';
  ctx.font = '900 30px Arial, sans-serif';
  ctx.fillText((place || 'KANTHALLOOR').slice(0, 16).toUpperCase(), phoneX + 78, phoneY + 505);
  ctx.fillStyle = '#fff';
  ctx.font = '600 20px Arial, sans-serif';
  ctx.fillText('Your favourite place', phoneX + 78, phoneY + 545);
}

export default function StoryPromo() {
  const canvasRef = useRef(null);
  const nameRef = useRef(null);
  const placeRef = useRef(null);
  const [nameInput, setNameInput] = useState('');
  const [placeInput, setPlaceInput] = useState('');
  const [generatedName, setGeneratedName] = useState('');
  const [status, setStatus] = useState('Enter your name and favourite place to create your personalised Story.');

  useEffect(() => {
    if (canvasRef.current) {
      drawStoryCanvas(canvasRef.current, 'your name', '');
    }
  }, []);

  const handleSubmit = (event) => {
    event.preventDefault();
    const cleanName = nameInput.trim().replace(/\s+/g, ' ');
    const cleanPlace = placeInput.trim().replace(/\s+/g, ' ');
    if (!cleanName || !cleanPlace) {
      (cleanName ? placeRef.current : nameRef.current)?.focus();
      return;
    }
    setGeneratedName(cleanName);
    if (canvasRef.current) {
      drawStoryCanvas(canvasRef.current, cleanName, cleanPlace);
    }
    setStatus('Your personalised Story is ready to download or share.');
  };

  const handleDownload = () => {
    if (!generatedName || !canvasRef.current) return;
    const link = document.createElement('a');
    link.download = `naatilevide-story-${generatedName.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/(^-|-$)/g, '') || 'promotion'}.png`;
    link.href = canvasRef.current.toDataURL('image/png');
    link.click();
    setStatus('Image downloaded. Open Instagram and add it to your Story.');
  };

  const handleShare = () => {
    if (!generatedName || !canvasRef.current) return;
    canvasRef.current.toBlob(async (blob) => {
      const file = new File([blob], 'naatilevide-instagram-story.png', { type: 'image/png' });
      if (navigator.share && (!navigator.canShare || navigator.canShare({ files: [file] }))) {
        try {
          await navigator.share({
            title: 'Share NaatilEvide.in',
            text: 'Discover beautiful places across Kerala.',
            files: [file],
          });
          setStatus('Share sheet opened. Choose Instagram to continue your Story.');
        } catch (error) {
          if (error.name !== 'AbortError') {
            setStatus('Sharing is unavailable here. Use Download image instead.');
          }
        }
      } else {
        handleDownload();
        setStatus('Direct sharing is unavailable on this browser, so the image was downloaded instead.');
      }
    }, 'image/png');
  };

  return (
    <section id="storyPromotion">
      <div className="app-card">
        <h3>Promote NaatilEvide.in</h3>
        <p>
          Enter your name and create a ready-to-share 9:16 Instagram Story. Review it before sharing — nothing is
          posted automatically.
        </p>
        <div className="app-grid-2" style={{ alignItems: 'start' }}>
          <form id="storyPromoForm" onSubmit={handleSubmit}>
            <label className="app-field" htmlFor="storyPromoName">
              Your name
              <input
                ref={nameRef}
                id="storyPromoName"
                type="text"
                maxLength={42}
                autoComplete="name"
                placeholder="Enter your name"
                value={nameInput}
                onChange={(e) => setNameInput(e.target.value)}
                required
              />
            </label>
            <label className="app-field" htmlFor="storyPromoPlace">
              Favourite place in Kerala
              <input
                ref={placeRef}
                id="storyPromoPlace"
                type="text"
                maxLength={48}
                placeholder="e.g. Munnar, Varkala or Wayanad"
                value={placeInput}
                onChange={(e) => setPlaceInput(e.target.value)}
                required
              />
            </label>
            <div style={{ display: 'flex', flexWrap: 'wrap', gap: '8px', marginBottom: '10px' }}>
              <button className="btn-pill-dark" type="submit" id="generateStoryPromo">
                Generate story →
              </button>
              <button
                className="btn-pill-light"
                type="button"
                id="downloadStoryPromo"
                disabled={!generatedName}
                onClick={handleDownload}
              >
                Download
              </button>
              <button
                className="btn-pill-light"
                type="button"
                id="shareStoryPromo"
                disabled={!generatedName}
                onClick={handleShare}
              >
                Share ↗
              </button>
            </div>
            <p id="storyPromoStatus" role="status" aria-live="polite" style={{ fontSize: '12px', margin: 0 }}>
              {status}
            </p>
          </form>
          <div style={{ textAlign: 'center' }}>
            <canvas
              ref={canvasRef}
              className="app-story-canvas"
              id="storyPromoCanvas"
              width={1080}
              height={1920}
              aria-label="Instagram Story preview"
            />
            <span style={{ fontSize: '11px', color: 'var(--app-muted)', fontWeight: 600 }}>
              Instagram Story 9:16 · 1080 × 1920
            </span>
          </div>
        </div>
      </div>
    </section>
  );
}
