import { useState, useEffect } from "react";
import Sidebar from "../components/Sidebar";
import Topbar from "../components/Topbar";
import { getOffres, pauseOffre, supprimerOffre } from "../api";
import { HiBriefcase, HiMapPin, HiClock, HiPause, HiPlay, HiTrash } from "react-icons/hi2";

function MesOffres() {
  const [offres, setOffres] = useState([]);

  useEffect(() => { charger(); }, []);

  const charger = async () => {
    try {
      const data = await getOffres({ my: true });
      setOffres(Array.isArray(data) ? data : []);
    } catch (_) {}
  };

  const handlePause = async (id) => {
    try {
      await pauseOffre(id);
      charger();
    } catch (_) {}
  };

  const handleSupprimer = async (id) => {
    try {
      await supprimerOffre(id);
      setOffres((prev) => prev.filter((o) => o.id !== id));
    } catch (_) {}
  };

  return (
    <div className="flex min-h-screen bg-slate-100">
      <Sidebar role="recruteur" />
      <main className="ml-16 flex-1 flex flex-col">
        <Topbar titre="Mes offres" />
        <div className="p-8 flex-1">
          <div className="bg-white border border-slate-200 rounded-xl overflow-hidden">
            {offres.length === 0 && (
              <div className="px-5 py-12 text-center text-sm text-slate-400">Aucune offre publiée.</div>
            )}
            {offres.map((o) => (
              <div key={o.id} className="px-5 py-4 border-b border-slate-50 flex items-center gap-3 last:border-b-0 hover:bg-slate-50 transition">
                <div className="flex-1 min-w-0">
                  <p className="text-sm font-semibold text-slate-800">{o.title}</p>
                  <div className="flex items-center gap-3 mt-1 text-xs text-slate-400">
                    <span className="flex items-center gap-1"><HiMapPin className="w-3 h-3" /> {o.city}</span>
                    <span className="flex items-center gap-1"><HiClock className="w-3 h-3" /> {o.duration} mois</span>
                    <span>{o.applications_count || 0} candidature(s)</span>
                  </div>
                </div>
                <div className="flex items-center gap-2 shrink-0">
                  <span className={`text-xs font-semibold px-2.5 py-1 rounded-full ${o.status === "active" ? "bg-green-100 text-green-700" : "bg-slate-100 text-slate-500"}`}>
                    {o.status === "active" ? "Active" : "En pause"}
                  </span>
                  <button onClick={() => handlePause(o.id)} className="w-7 h-7 rounded-md border border-slate-200 flex items-center justify-center text-xs text-slate-500 hover:bg-slate-50" title={o.status === "active" ? "Mettre en pause" : "Activer"}>
                    {o.status === "active" ? <HiPause className="w-3.5 h-3.5" /> : <HiPlay className="w-3.5 h-3.5" />}
                  </button>
                  <button onClick={() => handleSupprimer(o.id)} className="w-7 h-7 rounded-md border border-slate-200 flex items-center justify-center text-xs text-red-400 hover:bg-red-50" title="Supprimer">
                    <HiTrash className="w-3.5 h-3.5" />
                  </button>
                </div>
              </div>
            ))}
          </div>
        </div>
      </main>
    </div>
  );
}

export default MesOffres;
