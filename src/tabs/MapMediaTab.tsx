import React, { useEffect, useRef, useState } from 'react';
import L from 'leaflet';
import { MapPin, Video, Download, Trash2, Footprints, ImagePlus } from 'lucide-react';
import { useApp } from '@/state/AppContext';
import { GlassCard, SectionTitle, Badge } from '@/components/ui';
import type { GpsStop, MediaItem, MediaType } from '@/lib/dayreel';
import { localizeMeta } from '@/lib/format';
import { getAllMediaItems, mediaStoreAvailable } from '@/lib/mediaStore';

const MAX_VIDEO_SECONDS = 60;

function DayTrailMap({ stops }: { stops: GpsStop[] }) {
  const containerRef = useRef<HTMLDivElement>(null);
  const mapRef = useRef<L.Map | null>(null);
  const layerRef = useRef<L.LayerGroup | null>(null);

  useEffect(() => {
    if (!containerRef.current || mapRef.current) return;
    const map = L.map(containerRef.current, {
      center: [37.7849, -122.4094],
      zoom: 13,
      zoomControl: false,
      attributionControl: false,
    });
    L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png', { maxZoom: 19 }).addTo(map);
    L.control.zoom({ position: 'bottomright' }).addTo(map);
    L.control.attribution({ position: 'bottomleft' }).addAttribution('© OpenStreetMap').addTo(map);
    layerRef.current = L.layerGroup().addTo(map);
    mapRef.current = map;
    return () => {
      map.remove();
      mapRef.current = null;
      layerRef.current = null;
    };
  }, []);

  useEffect(() => {
    const map = mapRef.current;
    const layer = layerRef.current;
    if (!map || !layer) return;
    layer.clearLayers();
    if (stops.length === 0) return;
    const coords = stops.map((s) => [s.lat, s.lng] as [number, number]);
    if (coords.length > 1) {
      L.polyline(coords, { color: '#2dd4a0', weight: 3, opacity: 0.7, dashArray: '6 8' }).addTo(layer);
    }
    stops.forEach((s, i) => {
      const marker = L.circleMarker([s.lat, s.lng], {
        radius: i === stops.length - 1 ? 8 : 6,
        color: i === stops.length - 1 ? '#4ee9bf' : '#2dd4a0',
        weight: 2,
        fillColor: '#0b0e17',
        fillOpacity: 0.9,
      }).addTo(layer);
      marker.bindPopup(
        `<strong>${s.name}</strong><br/><span style="font-size:11px">${s.time} · ${s.source === 'device' ? 'logged on device' : 'sample'}</span>`,
      );
    });
    map.fitBounds(L.latLngBounds(coords), { padding: [40, 40], maxZoom: 15 });
  }, [stops]);

  return <div ref={containerRef} className="h-72 w-full rounded-2xl overflow-hidden border border-white/10" />;
}

function LogStopButton() {
  const { addStop, state } = useApp();
  const [status, setStatus] = useState<'idle' | 'locating' | 'ok' | 'fallback'>('idle');

  const log = () => {
    setStatus('locating');
    const fallback = () => {
      const base = state.stops[state.stops.length - 1];
      const jitter = () => (Math.random() - 0.5) * 0.008;
      const stop: GpsStop = {
        id: `s${Date.now()}`,
        name: 'New stop (approx.)',
        lat: (base?.lat ?? 37.7749) + jitter(),
        lng: (base?.lng ?? -122.4194) + jitter(),
        time: new Date().toTimeString().slice(0, 5),
        source: 'sample',
      };
      addStop(stop);
      setStatus('fallback');
      setTimeout(() => setStatus('idle'), 2500);
    };
    if (!('geolocation' in navigator)) {
      fallback();
      return;
    }
    navigator.geolocation.getCurrentPosition(
      (pos) => {
        addStop({
          id: `s${Date.now()}`,
          name: 'Current location',
          lat: pos.coords.latitude,
          lng: pos.coords.longitude,
          time: new Date().toTimeString().slice(0, 5),
          source: 'device',
        });
        setStatus('ok');
        setTimeout(() => setStatus('idle'), 2500);
      },
      fallback,
      { timeout: 8000, maximumAge: 30000 },
    );
  };

  return (
    <div>
      <button
        onClick={log}
        disabled={status === 'locating'}
        className="w-full flex items-center justify-center gap-2 rounded-xl bg-mint-500 py-3 text-sm font-bold text-ink-950 transition-all hover:bg-mint-400 active:scale-[0.98] disabled:opacity-60"
      >
        <MapPin size={16} />
        {status === 'locating' ? 'Locating…' : status === 'fallback' ? 'Logged approximate stop' : status === 'ok' ? 'Stop logged!' : 'Log Current Stop'}
      </button>
      {status === 'fallback' && (
        <p className="mt-2 text-[11px] text-sun-400">Location unavailable — logged a sample stop near your trail instead.</p>
      )}
    </div>
  );
}

// Read a video file's duration; resolve null when it cannot be determined.
function probeVideoSeconds(file: File): Promise<number | null> {
  return new Promise((resolve) => {
    const url = URL.createObjectURL(file);
    const v = document.createElement('video');
    v.preload = 'metadata';
    const done = (secs: number | null) => {
      URL.revokeObjectURL(url);
      resolve(secs);
    };
    v.onloadedmetadata = () => done(Number.isFinite(v.duration) ? v.duration : null);
    v.onerror = () => done(null);
    v.src = url;
    setTimeout(() => done(null), 4000);
  });
}

function MediaVault() {
  const { state, addMedia, removeMedia, clearAllMedia } = useApp();
  const photos = state.media.filter((m) => m.type === 'photo');
  const videos = state.media.filter((m) => m.type === 'video');
  const photosLeft = 3 - photos.length;
  const videosLeft = 2 - videos.length;
  const fileRef = useRef<HTMLInputElement>(null);
  const pendingType = useRef<MediaType>('photo');
  const [confirmClear, setConfirmClear] = useState(false);
  const [notice, setNotice] = useState<string | null>(null);
  const [items, setItems] = useState<MediaItem[]>([]);

  // Hydrate playable data from IndexedDB whenever the metadata list changes.
  useEffect(() => {
    let cancelled = false;
    getAllMediaItems()
      .then((all) => {
        if (!cancelled) setItems(all);
      })
      .catch(() => undefined);
    return () => {
      cancelled = true;
    };
  }, [state.media]);

  const showNotice = (msg: string) => {
    setNotice(msg);
    setTimeout(() => setNotice(null), 3500);
  };

  const pick = (type: MediaType) => {
    if (type === 'photo' ? photosLeft <= 0 : videosLeft <= 0) return;
    pendingType.current = type;
    if (fileRef.current) {
      fileRef.current.accept = type === 'photo' ? 'image/*' : 'video/*';
      if (type === 'video') {
        // camera capture without artificial length limits; we enforce 60s after pick
        fileRef.current.setAttribute('capture', 'environment');
      } else {
        fileRef.current.setAttribute('capture', 'environment');
      }
      fileRef.current.click();
    }
  };

  const onFile = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    e.target.value = '';
    if (!file) return;
    const type = pendingType.current;

    if (type === 'video') {
      const secs = await probeVideoSeconds(file);
      if (secs !== null && secs > MAX_VIDEO_SECONDS) {
        showNotice(`That clip is ${Math.round(secs)}s — video slots hold up to ${MAX_VIDEO_SECONDS} seconds. Trim it and try again.`);
        return;
      }
      if (file.size > 25 * 1024 * 1024) {
        showNotice('That video is too large to store on-device (over 25 MB). Try a shorter clip.');
        return;
      }
    } else if (file.size > 12 * 1024 * 1024) {
      showNotice('That photo is too large to store on-device (over 12 MB). Try a smaller one.');
      return;
    }

    const reader = new FileReader();
    reader.onload = () => {
      const dataUrl = typeof reader.result === 'string' ? reader.result : '';
      if (!dataUrl) return;
      const item: MediaItem = {
        id: `m${Date.now()}`,
        type,
        dataUrl,
        name: file.name,
        createdAt: Date.now(),
      };
      const ok = addMedia(item);
      if (!ok) showNotice(`No ${type} slots left today.`);
      else if (!mediaStoreAvailable()) showNotice('Saved for this session only — device storage is unavailable.');
    };
    reader.onerror = () => showNotice('Could not read that file. Try a different one.');
    reader.readAsDataURL(file);
  };

  const download = async (id: string) => {
    const item = items.find((m) => m.id === id);
    if (!item) return;
    const a = document.createElement('a');
    a.href = item.dataUrl;
    a.download = item.name || `dayreel-${item.type}-${item.id}`;
    a.click();
  };

  return (
    <div className="space-y-3">
      <input ref={fileRef} type="file" className="hidden" onChange={(e) => void onFile(e)} />
      {notice && (
        <div className="rounded-xl border border-sun-400/30 bg-sun-400/10 px-3.5 py-2.5 text-xs text-sun-400">{notice}</div>
      )}
      <div className="grid grid-cols-2 gap-2">
        <button
          onClick={() => pick('photo')}
          disabled={photosLeft <= 0}
          className="flex flex-col items-center gap-1.5 rounded-2xl border border-white/10 bg-white/[0.05] py-4 text-white transition-all hover:bg-white/10 active:scale-[0.98] disabled:opacity-35"
        >
          <ImagePlus size={20} className="text-mint-300" />
          <span className="text-xs font-semibold">Add Photo</span>
          <span className="text-[10px] text-white/45">{photosLeft} of 3 slots left</span>
        </button>
        <button
          onClick={() => pick('video')}
          disabled={videosLeft <= 0}
          className="flex flex-col items-center gap-1.5 rounded-2xl border border-white/10 bg-white/[0.05] py-4 text-white transition-all hover:bg-white/10 active:scale-[0.98] disabled:opacity-35"
        >
          <Video size={20} className="text-sky-450" />
          <span className="text-xs font-semibold">Add Video</span>
          <span className="text-[10px] text-white/45">{videosLeft} of 2 slots left · max {MAX_VIDEO_SECONDS}s</span>
        </button>
      </div>

      {state.media.length > 0 && (
        <div className="grid grid-cols-2 gap-2">
          {state.media.map((meta) => {
            const item = items.find((m) => m.id === meta.id);
            return (
              <GlassCard key={meta.id} className="overflow-hidden animate-pop">
                <div className="relative h-28 bg-ink-800">
                  {item?.dataUrl ? (
                    item.type === 'photo' ? (
                      <img src={item.dataUrl} alt={item.name} className="h-full w-full object-cover" />
                    ) : (
                      <video src={item.dataUrl} className="h-full w-full object-cover" muted playsInline />
                    )
                  ) : (
                    <div className="flex h-full w-full items-center justify-center text-[10px] text-white/35">
                      {item ? 'loading…' : 'missing'}
                    </div>
                  )}
                  <span className="absolute left-1.5 top-1.5 rounded-full bg-black/60 px-1.5 py-0.5 text-[9px] font-semibold text-white backdrop-blur">
                    {meta.type === 'photo' ? 'PHOTO' : 'VIDEO'}
                  </span>
                </div>
                <div className="flex items-center justify-between px-2 py-1.5">
                  <button
                    onClick={() => void download(meta.id)}
                    className="flex items-center gap-1 rounded-lg px-2 py-1 text-[10px] font-semibold text-white/60 hover:bg-white/10 hover:text-white transition-colors"
                  >
                    <Download size={11} /> Export
                  </button>
                  <button
                    onClick={() => removeMedia(meta.id)}
                    className="flex items-center gap-1 rounded-lg px-2 py-1 text-[10px] font-semibold text-rose-450/80 hover:bg-rose-450/10 hover:text-rose-450 transition-colors"
                  >
                    <Trash2 size={11} /> Delete
                  </button>
                </div>
              </GlassCard>
            );
          })}
        </div>
      )}

      {state.media.length > 0 && (
        <button
          onClick={() => {
            if (confirmClear) {
              clearAllMedia();
              setConfirmClear(false);
            } else {
              setConfirmClear(true);
              setTimeout(() => setConfirmClear(false), 3000);
            }
          }}
          className={`w-full rounded-xl border py-2.5 text-xs font-semibold transition-all active:scale-[0.98] ${
            confirmClear
              ? 'border-rose-450/50 bg-rose-450/15 text-rose-450'
              : 'border-white/10 bg-white/[0.04] text-white/60 hover:bg-white/10'
          }`}
        >
          {confirmClear ? 'Tap again to confirm — this clears today’s media' : 'Clear All Daily Media'}
        </button>
      )}
      <p className="px-1 text-[10px] text-white/40">
        Media is stored privately on this device only (IndexedDB). Nothing is uploaded.
      </p>
    </div>
  );
}

export default function MapMediaTab() {
  const { state } = useApp();
  return (
    <div className="space-y-5 px-4 pt-3 pb-4">
      <div className="flex items-center gap-2 px-1">
        <Footprints size={16} className="text-mint-300" />
        <h1 className="text-lg font-bold text-white">Day Trail</h1>
        <Badge tone="info">{state.stops.length} stops</Badge>
      </div>

      <DayTrailMap stops={state.stops} />
      <LogStopButton />

      <div>
        <SectionTitle right={<span className="text-[11px] text-white/40">3 photos · 2 videos max</span>}>
          Daily Media Vault
        </SectionTitle>
        <MediaVault />
      </div>
    </div>
  );
}
