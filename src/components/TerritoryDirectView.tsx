import { useEffect, useState } from "react";
import { MapPinned, Navigation, LogOut, ArrowLeft } from "lucide-react";
import { rpc } from "../lib/client";
import { geometryReferencePoint, type TerritoryMapContext } from "../lib/territoryMap";
import { directShape, type TerritoryDirectRoute } from "../lib/territoryDirectLink";
import TerritoryMapCanvas from "./TerritoryMapCanvas";
import "./TerritoryMapPanel.css";

export default function TerritoryDirectView({ route, today, onLogout }: { route: TerritoryDirectRoute; today: string; onLogout: () => void }) {
  const [data, setData] = useState<TerritoryMapContext | null>(null);
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(true);
  useEffect(() => {
    let live = true;
    const load = async () => {
      try {
        const next = await rpc<TerritoryMapContext>("get_territory_map");
        if (live) { setData(next); setError(""); }
      } catch {
        if (live) { setData(null); setError("No se pudo consultar el territorio. Verifica tu acceso y conexión."); }
      } finally { if (live) setLoading(false); }
    };
    void load();
    const timer = window.setInterval(() => void load(), 30000);
    window.addEventListener("focus", load);
    return () => { live = false; window.clearInterval(timer); window.removeEventListener("focus", load); };
  }, [route.slug]);
  const territory = data?.territories.find((t) => t.active && t.territory_number === route.number);
  const original = territory && data?.shapes.find((s) => s.territory_id === territory.id && !s.deleted_at);
  const shape = original ? directShape(original, route) : null;
  const point = shape ? geometryReferencePoint(shape.geometry) : null;
  const destination = point ? "https://www.google.com/maps/dir/?api=1&destination=" + point[1].toFixed(7) + "," + point[0].toFixed(7) : "";
  return (
    <main style={{ maxWidth: 900, margin: "0 auto", padding: 16 }}>
      <section className="panel">
        <p><MapPinned size={19} /> MONTERRICO · MAPA DE TERRITORIOS</p>
        <h1>Territorio {route.label}</h1>
        {territory?.description && <p>{territory.description}</p>}
        {loading ? <p role="status">Cargando ubicación…</p> : error ? <p role="alert">{error}</p> : !territory || !shape ? <p role="alert">Este territorio o sector no tiene límites vigentes identificables. Consulta al responsable de territorios.</p> : (
          <>
            <TerritoryMapCanvas key={route.slug} territories={[territory]} shapes={[shape]} today={today} colorMode="assignment" selected={territory.id} onSelect={() => {}} fitKey={0} focusKey={0} streets={true} showPartLabels={true} editLabels={null} editParts={null} currentPart={0} onAddPoint={() => {}} onMovePoint={() => {}} />
            <p>{shape.geometry.coordinates.length} parte(s) geográfica(s) · {shape.review_status === "verified" ? "Límites revisados" : "Límites pendientes de revisión"}</p>
            <p><a className="secondary map-google-link" href={destination} target="_blank" rel="noopener noreferrer"><Navigation size={18} /> Cómo llegar con Google Maps</a></p>
            <p>El destino es un punto de referencia del territorio, no necesariamente su entrada.</p>
          </>
        )}
        <p><a href={import.meta.env.BASE_URL}><ArrowLeft size={16} /> Volver al sistema</a></p>
        <button className="secondary" onClick={onLogout}><LogOut size={16} /> Cerrar sesión</button>
      </section>
    </main>
  );
}
