"use client";
import { useEffect, useRef } from "react";
import "leaflet/dist/leaflet.css";

type Pin = { slug: string; name: string; city: string; state: string; latitude: number | null; longitude: number | null };

/** Mapa interativo das comunidades. A lista de igrejas ao lado é a alternativa acessível. */
export function ChurchMap({ churches, height = 520, zoom }: { churches: Pin[]; height?: number; zoom?: number }) {
  const ref = useRef<HTMLDivElement>(null);
  useEffect(() => {
    let map: import("leaflet").Map | undefined;
    let cancelled = false;
    (async () => {
      const L = await import("leaflet");
      if (cancelled || !ref.current) return;
      const pins = churches.filter((c) => c.latitude != null && c.longitude != null);
      map = L.map(ref.current, { scrollWheelZoom: false, attributionControl: true });
      L.tileLayer("https://{s}.basemaps.cartocdn.com/light_all/{z}/{x}/{y}{r}.png", {
        attribution: '&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> &copy; <a href="https://carto.com/">CARTO</a>',
        maxZoom: 18,
      }).addTo(map);
      const icon = L.divIcon({
        className: "",
        html: '<span style="display:block;width:22px;height:22px;border-radius:50% 50% 50% 0;transform:rotate(-45deg);background:linear-gradient(135deg,#2BB6D8,#7D71E3,#E815E3);border:3px solid #fff;box-shadow:0 2px 6px rgba(0,0,0,.35)"></span>',
        iconSize: [22, 22],
        iconAnchor: [11, 22],
      });
      const markers = pins.map((c) => {
        const m = L.marker([c.latitude!, c.longitude!], { icon, title: c.name, alt: c.name, keyboard: true });
        const el = document.createElement("div");
        el.innerHTML = `<strong style="font-size:15px"></strong><br/><span></span><br/><a style="color:#5F2F8C;font-weight:600">Conhecer a igreja →</a>`;
        el.querySelector("strong")!.textContent = c.name;
        el.querySelector("span")!.textContent = `${c.city} · ${c.state}`;
        el.querySelector("a")!.setAttribute("href", `/igrejas/${c.slug}`);
        m.bindPopup(el);
        return m.addTo(map!);
      });
      if (zoom && pins[0]) {
        map.setView([pins[0].latitude!, pins[0].longitude!], zoom);
      } else {
        const brazil = pins.filter((p) => p.longitude! < -30);
        const group = L.featureGroup(brazil.length ? markers.filter((_, i) => pins[i].longitude! < -30) : markers);
        if (markers.length) map.fitBounds(group.getBounds().pad(0.25));
        else map.setView([-14.2, -51.9], 4);
      }
    })();
    return () => {
      cancelled = true;
      map?.remove();
    };
  }, [churches, zoom]);

  return (
    <div
      ref={ref}
      style={{ height }}
      className="w-full overflow-hidden rounded-3xl border border-sand-200 bg-sand-100"
      role="region"
      aria-label="Mapa com a localização das comunidades ICM"
    />
  );
}
