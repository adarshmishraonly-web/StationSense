import { useEffect } from "react";
import { MapContainer, TileLayer, CircleMarker, Popup, useMap } from "react-leaflet";
import L from "leaflet";
import type { LFItem } from "@/types/stationsense";

function FitAll({ points }: { points: [number, number][] }) {
  const map = useMap();
  useEffect(() => {
    if (!points.length) return;
    if (points.length === 1) map.setView(points[0], 13);
    else map.fitBounds(L.latLngBounds(points), { padding: [40, 40] });
  }, [map, points]);
  return null;
}

export default function LostFoundMap({ items }: { items: LFItem[] }) {
  const valid = items.filter((i) => i.lat != null && i.lng != null);
  const points = valid.map((i) => [i.lat as number, i.lng as number] as [number, number]);
  const center: [number, number] = points[0] ?? [22.9734, 78.6569]; // India centroid

  return (
    <MapContainer center={center} zoom={5} scrollWheelZoom className="h-full w-full">
      <TileLayer
        attribution="&copy; OpenStreetMap"
        url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
      />
      <FitAll points={points} />
      {valid.map((i) => {
        const color = i.kind === "lost" ? "#dc2626" : "#16a34a";
        return (
          <CircleMarker
            key={i.id}
            center={[i.lat as number, i.lng as number]}
            radius={9}
            pathOptions={{ color, fillColor: color, fillOpacity: 0.85, weight: 2 }}
          >
            <Popup>
              <div className="space-y-0.5">
                <div className="font-semibold">{i.item_name}</div>
                <div className="text-xs uppercase tracking-wide opacity-60">
                  {i.item_type} · {i.status}
                </div>
                <div className="text-xs">
                  {i.station_name ?? "—"}
                  {i.platform ? ` · Platform ${i.platform}` : ""}
                </div>
                <div className="text-xs">{new Date(i.occurred_at).toLocaleString()}</div>
                <div className="text-xs">📞 {i.contact_info}</div>
              </div>
            </Popup>
          </CircleMarker>
        );
      })}
    </MapContainer>
  );
}
