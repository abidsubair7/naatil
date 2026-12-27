import { useEffect, useRef } from 'react';

const TOUR_STOPS = [
  { lat: 10.217, lng: 77.206, color: '#2563eb' },
  { lat: 10.0889, lng: 77.0595, color: '#f0784b' },
  { lat: 9.88, lng: 77.02, color: '#124b3f' },
  { lat: 9.6862, lng: 76.9052, color: '#ffffff', border: '#15171a' },
];

export default function MiniRouteMap() {
  const containerRef = useRef(null);
  const mapRef = useRef(null);

  useEffect(() => {
    const el = containerRef.current;
    if (!el || !window.L) return;

    if (mapRef.current) {
      mapRef.current.remove();
      mapRef.current = null;
    }

    const map = window.L.map(el, {
      zoomControl: false,
      attributionControl: false,
      dragging: false,
      scrollWheelZoom: false,
      doubleClickZoom: false,
      boxZoom: false,
      keyboard: false,
      tap: false,
    });
    mapRef.current = map;

    window.L.tileLayer(
      'https://server.arcgisonline.com/ArcGIS/rest/services/World_Street_Map/MapServer/tile/{z}/{y}/{x}',
      { maxZoom: 18 }
    ).addTo(map);

    const latlngs = TOUR_STOPS.map((s) => [s.lat, s.lng]);
    window.L.polyline(latlngs, {
      color: '#15171a',
      weight: 3,
      lineCap: 'round',
      lineJoin: 'round',
    }).addTo(map);

    TOUR_STOPS.forEach((s) => {
      const borderColor = s.border || '#ffffff';
      const icon = window.L.divIcon({
        className: 'mini-stop-pin',
        html: `<div style="width:12px;height:12px;border-radius:50%;background:${s.color};border:2.5px solid ${borderColor};box-shadow:0 2px 5px rgba(0,0,0,.25);"></div>`,
        iconSize: [12, 12],
        iconAnchor: [6, 6],
      });
      window.L.marker([s.lat, s.lng], { icon, interactive: false }).addTo(map);
    });

    map.fitBounds(latlngs, { padding: [16, 16] });
    const t = setTimeout(() => map.invalidateSize(), 200);

    return () => {
      clearTimeout(t);
      if (mapRef.current) {
        mapRef.current.remove();
        mapRef.current = null;
      }
    };
  }, []);

  return <div ref={containerRef} className="mini-route-map" aria-hidden="true" />;
}
