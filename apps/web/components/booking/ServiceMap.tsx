"use client";

import { useEffect, useRef, useState } from "react";
import MyLocationIcon from "@mui/icons-material/MyLocation";
import { addressPin, Pin } from "@/lib/location";

type MapFrame = Window & {
  setPin: (latitude: number, longitude: number, accuracy?: number) => void;
  focusArea: (pincode: string) => void;
};

export function ServiceMap({ initial, area, onChange }: {
  initial?: Pin | null;
  area?: string;
  onChange: (pin: Pin | null) => void;
}) {
  const frame = useRef<HTMLIFrameElement>(null);
  const [mounted, setMounted] = useState(false);
  const [ready, setReady] = useState(false);
  const [waiting, setWaiting] = useState(false);
  const [error, setError] = useState("");
  const request = useRef(0);

  useEffect(() => {
    function receive(event: MessageEvent) {
      if (event.origin !== window.location.origin || event.source !== frame.current?.contentWindow ||
          event.data?.type !== "homies-pin") return;
      ++request.current;
      setWaiting(false);
      setError("");
      onChange(addressPin(event.data.value));
    }
    window.addEventListener("message", receive);
    setMounted(true);
    return () => window.removeEventListener("message", receive);
  }, [onChange]);

  function load() {
    const map = frame.current?.contentWindow as MapFrame;
    if (!map?.setPin) { setError("Map unavailable. Reload to try again."); return; }
    setReady(true);
    if (initial) map.setPin(initial.latitude, initial.longitude);
    else if (area && area !== "211001") map.focusArea(area);
  }

  function locate() {
    if (!navigator.geolocation || !window.isSecureContext) {
      setError("GPS requires HTTPS or localhost. Tap the map instead.");
      return;
    }
    const id = ++request.current;
    setWaiting(true);
    setError("");
    navigator.geolocation.getCurrentPosition(({ coords }) => {
      if (id !== request.current || !frame.current) return;
      setWaiting(false);
      (frame.current.contentWindow as MapFrame).setPin(coords.latitude, coords.longitude, coords.accuracy);
    }, () => {
      if (id !== request.current) return;
      setWaiting(false);
      setError("Location unavailable. Tap the map or enable location access.");
    }, { enableHighAccuracy: true, timeout: 15000, maximumAge: 0 });
  }

  return (
    <div className="space-y-2">
      <button type="button" onClick={locate} disabled={!ready || waiting}
        className="flex items-center gap-2 py-2 text-sm font-bold text-primary hover:text-primary-deep disabled:opacity-60">
        <MyLocationIcon fontSize="small" /> {waiting ? "Locating…" : "Use my location"}
      </button>
      {error && <p role="alert" className="text-sm text-red-700">{error}</p>}
      {mounted && <iframe ref={frame} onLoad={load} title="Service location map" src="/osm/map.html"
        className="block h-[clamp(280px,42vh,410px)] w-full rounded-xl border border-slate-200" />}
    </div>
  );
}
