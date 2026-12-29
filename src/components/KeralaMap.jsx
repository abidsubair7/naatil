import { useEffect, useRef } from 'react';

function escapeHTML(value) {
  return String(value).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
}

const CATEGORY_COLORS = {
  'Hill Station': '#5cc8f2',
  Waterfall: '#3bb2d0',
  Beach: '#f4c842',
  Nature: '#6bd164',
  Heritage: '#f272b6',
  Historical: '#f272b6',
  Museum: '#f272b6',
  Park: '#6bd164',
  Viewpoint: '#5cc8f2',
  Religious: '#f4c842',
};

export default function KeralaMap({ places, userCoordinates, onSelectPlace }) {
  const mapContainerRef = useRef(null);
  const mapInstanceRef = useRef(null);
  const markersLayerRef = useRef(null);

  useEffect(() => {
    const container = mapContainerRef.current;
    if (!container) return;

    if (!window.L) {
      container.innerHTML = 'Map library could not load. Please check your internet connection.';
      return;
    }

    if (mapInstanceRef.current) {
      mapInstanceRef.current.remove();
      mapInstanceRef.current = null;
    }

    const map = window.L.map(container, { scrollWheelZoom: true, zoomControl: true }).setView([10.35, 76.35], 8);
    map.zoomControl?.setPosition('topright');
    mapInstanceRef.current = map;

    window.L.tileLayer(
      'https://server.arcgisonline.com/ArcGIS/rest/services/World_Street_Map/MapServer/tile/{z}/{y}/{x}',
      {
        maxZoom: 19,
        attribution: 'Tiles &copy; Esri — OpenStreetMap contributors',
      }
    ).addTo(map);

    markersLayerRef.current = window.L.layerGroup().addTo(map);

    const t = setTimeout(() => map.invalidateSize(), 250);
    return () => {
      clearTimeout(t);
      if (mapInstanceRef.current) {
        mapInstanceRef.current.remove();
        mapInstanceRef.current = null;
      }
    };
  }, []);

  useEffect(() => {
    const map = mapInstanceRef.current;
    const layer = markersLayerRef.current;
    if (!map || !layer || !window.L) return;

    layer.clearLayers();

    places.forEach((p) => {
      const bg = CATEGORY_COLORS[p.category] || '#f0784b';
      const pinIcon = window.L.divIcon({
        className: 'custom-pin',
        html: `<div style="width:20px;height:20px;background:${bg};border:2.5px solid #fff;border-radius:50%;box-shadow:0 3px 10px rgba(0,0,0,.22);display:grid;place-items:center;"><div style="width:6px;height:6px;border-radius:50%;background:#15171a;"></div></div>`,
        iconSize: [20, 20],
        iconAnchor: [10, 10],
      });

      const marker = window.L.marker([p.lat, p.lng], { icon: pinIcon }).addTo(layer);
      marker.bindTooltip(`${escapeHTML(p.name)} · ${escapeHTML(p.district)}`, {
        direction: 'right',
        offset: [10, 0],
      });
      marker.on('click', () => {
        if (onSelectPlace) onSelectPlace(p.id);
      });
    });

    if (userCoordinates) {
      const userPin = window.L.divIcon({
        className: 'user-pin',
        html: `<div style="display:flex;align-items:center;gap:5px;transform:translate(-12px,-12px);"><div style="width:24px;height:24px;background:#e5e7eb;border:2.5px solid #fff;border-radius:50%;box-shadow:0 3px 10px rgba(0,0,0,.22);display:grid;place-items:center;"><div style="width:11px;height:11px;border-radius:50%;background:#2563eb;"></div></div><span style="background:#15171a;color:#fff;padding:2px 8px;border-radius:999px;font-size:10px;font-weight:700;white-space:nowrap;">You</span></div>`,
        iconSize: [24, 24],
        iconAnchor: [12, 12],
      });
      window.L.marker([userCoordinates.latitude, userCoordinates.longitude], { icon: userPin }).addTo(layer);
      map.setView([userCoordinates.latitude, userCoordinates.longitude], 10, { animate: true });
    }
  }, [places, userCoordinates, onSelectPlace]);

  return <div id="keralaMap" ref={mapContainerRef} role="application" aria-label="Map of Kerala destinations" />;
}
