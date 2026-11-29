import { useState, useEffect, useRef } from 'react';
import { Check, LocateFixed, MapPin, Search } from 'lucide-react';
import L from 'leaflet';
import 'leaflet/dist/leaflet.css';

/**
 * LocationPickerMap — Shared Burnished Copper GPS & Map Pin Picker component.
 */
export default function LocationPickerMap({
  lat,
  lng,
  onChange,
  locationConfirmed,
  onConfirmSource,
  pinLabel = 'Your Shop',
}) {
  const mapContainerRef = useRef(null);
  const mapRef = useRef(null);
  const markerRef = useRef(null);
  const onChangeRef = useRef(onChange);
  const onConfirmSourceRef = useRef(onConfirmSource);

  useEffect(() => {
    onChangeRef.current = onChange;
    onConfirmSourceRef.current = onConfirmSource;
  }, [onChange, onConfirmSource]);

  const [detecting, setDetecting] = useState(false);
  const [searchText, setSearchText] = useState('');
  const [searching, setSearching] = useState(false);
  const [statusMessage, setStatusMessage] = useState('');
  const [searchError, setSearchError] = useState('');
  const [showManualCoords, setShowManualCoords] = useState(false);

  const numericLat = Number(lat) || 22.6847;
  const numericLng = Number(lng) || 75.8639;

  useEffect(() => {
    if (!mapContainerRef.current || mapRef.current) return;

    const map = L.map(mapContainerRef.current, {
      center: [22.6847, 75.8639],
      zoom: 16,
      scrollWheelZoom: true,
    });

    L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png', {
      attribution: '&copy; OpenStreetMap contributors',
      maxZoom: 19,
    }).addTo(map);

    const pinIcon = L.divIcon({
      className: '',
      html: '<div style="display:flex;align-items:center;justify-content:center;width:36px;height:36px;border-radius:9999px;background:#F97316;color:#110F0E;border:3px solid #fff;box-shadow:0 4px 12px rgba(0,0,0,0.45);font-weight:800;font-size:14px;">●</div>',
      iconSize: [36, 36],
      iconAnchor: [18, 18],
    });

    const marker = L.marker([22.6847, 75.8639], {
      icon: pinIcon,
      draggable: true,
    }).addTo(map);

    marker.on('dragend', () => {
      const pos = marker.getLatLng();
      onChangeRef.current(pos.lat.toFixed(6), pos.lng.toFixed(6));
      if (onConfirmSourceRef.current) onConfirmSourceRef.current('map');
      setStatusMessage('Map pin moved!');
    });

    map.on('click', (e) => {
      const nextLat = e.latlng.lat.toFixed(6);
      const nextLng = e.latlng.lng.toFixed(6);
      marker.setLatLng(e.latlng);
      onChangeRef.current(nextLat, nextLng);
      if (onConfirmSourceRef.current) onConfirmSourceRef.current('map');
      setStatusMessage('Pin placed on map!');
    });

    mapRef.current = map;
    markerRef.current = marker;

    return () => {
      map.remove();
      mapRef.current = null;
      markerRef.current = null;
    };
  }, []);

  useEffect(() => {
    const map = mapRef.current;
    const marker = markerRef.current;
    if (!map || !marker) return;
    if (Number.isNaN(numericLat) || Number.isNaN(numericLng)) return;

    marker.setLatLng([numericLat, numericLng]);
    map.panTo([numericLat, numericLng]);
  }, [numericLat, numericLng]);

  function handleUseCurrentGps() {
    if (!navigator.geolocation) {
      setSearchError('GPS location is not supported on this device. Please tap or drag the pin on the map.');
      return;
    }
    setDetecting(true);
    setSearchError('');
    setStatusMessage('');
    navigator.geolocation.getCurrentPosition(
      (pos) => {
        onChange(pos.coords.latitude.toFixed(6), pos.coords.longitude.toFixed(6));
        if (onConfirmSource) onConfirmSource('gps');
        setStatusMessage('GPS location locked!');
        setDetecting(false);
      },
      () => {
        setSearchError('Could not read GPS permission. You can tap or drag the pin on the map instead.');
        setDetecting(false);
      },
      { enableHighAccuracy: true, timeout: 8000 }
    );
  }

  async function handleSearchPlace() {
    const q = searchText.trim();
    if (!q) return;
    setSearching(true);
    setSearchError('');
    setStatusMessage('');
    try {
      const resp = await fetch(
        `https://nominatim.openstreetmap.org/search?format=json&limit=1&q=${encodeURIComponent(q)}`
      );
      const data = await resp.json();
      if (Array.isArray(data) && data.length > 0) {
        const hit = data[0];
        const nextLat = Number(hit.lat).toFixed(6);
        const nextLng = Number(hit.lon).toFixed(6);
        onChange(nextLat, nextLng);
        if (onConfirmSource) onConfirmSource('map');
        setStatusMessage('Found area on map — drag the pin to your exact shop.');
        if (mapRef.current) {
          mapRef.current.setView([Number(nextLat), Number(nextLng)], 16);
        }
      } else {
        setSearchError('Could not find that street or landmark. Drag the copper pin directly on the map.');
      }
    } catch {
      setSearchError('Area lookup failed. Drag the pin or tap Use Current GPS.');
    } finally {
      setSearching(false);
    }
  }

  return (
    <div className="bg-[#181513] rounded-2xl border border-white/15 overflow-hidden shadow-lg">
      {/* Header Action Bar */}
      <div className="p-4 sm:p-5 bg-[#14110F] border-b border-white/10 space-y-3.5">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div>
            <p className="text-sm sm:text-base font-bold text-[#FAF7F5] inline-flex items-center gap-2">
              <MapPin className="w-4 h-4 text-[#FB923C]" />
              <span>{pinLabel} Location &amp; GPS Pin</span>
            </p>
            <p className="text-xs text-[#A8A29E] mt-0.5">
              {locationConfirmed === 'gps'
                ? 'Live phone GPS locked'
                : locationConfirmed === 'map'
                ? 'Custom pin placed on map'
                : locationConfirmed === 'manual'
                ? 'Exact coordinates entered'
                : 'Tap GPS, search your street, or drag the copper pin onto your exact shop.'}
            </p>
          </div>

          <button
            type="button"
            onClick={handleUseCurrentGps}
            disabled={detecting}
            className="min-h-[44px] px-4 py-2 rounded-xl bg-[#F97316] hover:bg-[#FB923C] text-[#110F0E] font-extrabold text-xs sm:text-sm inline-flex items-center justify-center gap-2 cursor-pointer transition shrink-0 disabled:opacity-50"
          >
            <LocateFixed className="w-4 h-4" />
            <span>{detecting ? 'Detecting GPS...' : 'Use Current GPS'}</span>
          </button>
        </div>

        {/* Street / Landmark Search */}
        <div className="flex gap-2">
          <div className="relative flex-1">
            <Search className="w-4 h-4 text-[#78716C] absolute left-3.5 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              value={searchText}
              onChange={(e) => setSearchText(e.target.value)}
              onKeyDown={(e) => {
                if (e.key === 'Enter') {
                  e.preventDefault();
                  handleSearchPlace();
                }
              }}
              placeholder="Jump map to street/area (e.g. Bholaram Ustad Marg, Indore)"
              className="w-full min-h-[44px] pl-10 pr-3.5 py-2 bg-[#181513] border border-white/15 rounded-xl text-sm font-medium text-[#FAF7F5] placeholder-[#78716C] focus:outline-none focus:border-[#F97316]"
            />
          </div>
          <button
            type="button"
            onClick={handleSearchPlace}
            disabled={searching || !searchText.trim()}
            className="min-h-[44px] px-4 py-2 bg-white/[0.06] border border-white/15 text-[#FAF7F5] hover:border-[#F97316]/60 hover:text-[#FB923C] rounded-xl text-xs sm:text-sm font-bold cursor-pointer disabled:opacity-50 transition"
          >
            {searching ? 'Finding...' : 'Find on Map'}
          </button>
        </div>

        {statusMessage && (
          <p className="text-xs font-bold text-emerald-300 inline-flex items-center gap-1">
            <Check className="w-3.5 h-3.5" />
            <span>{statusMessage}</span>
          </p>
        )}
        {searchError && <p className="text-xs font-semibold text-rose-300">{searchError}</p>}
      </div>

      {/* Interactive Leaflet Map */}
      <div ref={mapContainerRef} className="w-full h-64 sm:h-72 z-0" />

      {/* Footer Coordinates + Manual Entry Toggle */}
      <div className="px-4 py-3 bg-[#14110F] border-t border-white/10 space-y-3">
        <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
          <span className="font-mono font-bold text-[#FB923C]">
            {numericLat.toFixed(4)}° N, {numericLng.toFixed(4)}° E
          </span>
          <button
            type="button"
            onClick={() => setShowManualCoords((prev) => !prev)}
            className="text-[#FB923C] font-bold underline cursor-pointer"
          >
            {showManualCoords ? 'Hide exact coordinates' : 'Enter exact Latitude / Longitude manually'}
          </button>
        </div>

        {showManualCoords && (
          <div className="grid grid-cols-2 gap-3 pt-1">
            <div>
              <label className="block text-xs font-bold text-[#A8A29E] mb-1">Latitude</label>
              <input
                type="number"
                step="any"
                value={lat}
                onChange={(e) => {
                  onChange(e.target.value, lng);
                  if (onConfirmSource) onConfirmSource('manual');
                }}
                required
                className="w-full min-h-[42px] px-3 py-2 bg-[#181513] border border-white/15 text-[#FAF7F5] rounded-xl text-sm font-bold focus:outline-none focus:border-[#F97316]"
              />
            </div>
            <div>
              <label className="block text-xs font-bold text-[#A8A29E] mb-1">Longitude</label>
              <input
                type="number"
                step="any"
                value={lng}
                onChange={(e) => {
                  onChange(lat, e.target.value);
                  if (onConfirmSource) onConfirmSource('manual');
                }}
                required
                className="w-full min-h-[42px] px-3 py-2 bg-[#181513] border border-white/15 text-[#FAF7F5] rounded-xl text-sm font-bold focus:outline-none focus:border-[#F97316]"
              />
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
