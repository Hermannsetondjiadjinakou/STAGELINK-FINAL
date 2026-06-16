import { useState, useEffect } from "react";
import Sidebar from "../components/Sidebar";
import Topbar from "../components/Topbar";
import { mesCandidatures, retirerCandidature } from "../api";
import { HiDocumentText, HiTrash, HiClock, HiEye, HiCheck, HiXMark } from "react-icons/hi2";

const badgeMap = {
  pending: { label: "En attente", couleur: "bg-yellow-100 text-yellow-700" },
  interview: { label: "Entretien", couleur: "bg-sky-100 text-sky-700" },
  accepted: { label: "Accepté", couleur: "bg-green-100 text-green-700" },
  rejected: { label: "Refusé", couleur: "bg-red-100 text-red-600" },
};

function MesCandidatures() {
  const [candidatures, setCandidatures] = useState([]);

  useEffect(() => { charger(); }, []);

  const charger = async () => {
    try {
      const data = await mesCandidatures();
      setCandidatures(Array.isArray(data) ? data : []);
    } catch (_) {}
  };

  const handleRetirer = async (id) => {
    try {
      await retirerCandidature(id);
      setCandidatures((prev) => prev.filter((c) => c.id !== id));
    } catch (_) {}
  };

  return (
    <div className="flex min-h-screen bg-slate-100">
      <Sidebar role="etudiant" />
      <main className="ml-16 flex-1 flex flex-col">
        <Topbar titre="Mes candidatures" />
        <div className="p-8 flex-1">
          <div className="bg-white border border-slate-200 rounded-xl overflow-hidden">
            {candidatures.length === 0 && (
              <div className="px-5 py-12 text-center text-sm text-slate-400">Aucune candidature pour le moment.</div>
            )}
            {candidatures.map((c) => {
              const badge = badgeMap[c.status] || badgeMap.pending;
              return (
                <div key={c.id} className="px-5 py-4 border-b border-slate-50 flex items-center gap-3 last:border-b-0 hover:bg-slate-50 transition">
                  <div className="w-9 h-9 rounded-lg bg-slate-100 flex items-center justify-center text-xs font-bold text-slate-500 shrink-0">
                    {(c.company_name || "").slice(0, 2).toUpperCase()}
                  </div>
                  <div className="flex-1 min-w-0">
                    <p className="text-sm font-semibold text-slate-800">{c.offer_title}</p>
                    <p className="text-xs text-slate-400 mt-0.5">{c.company_name}</p>
                  </div>
                  <span className={`text-xs font-semibold px-2.5 py-1 rounded-full shrink-0 ${badge.couleur}`}>{badge.label}</span>
                  {c.status === "pending" && (
                    <button onClick={() => handleRetirer(c.id)} className="text-slate-400 hover:text-red-500 transition p-1" title="Retirer">
                      <HiTrash className="w-4 h-4" />
                    </button>
                  )}
                </div>
              );
            })}
          </div>
        </div>
      </main>
    </div>
  );
}

export default MesCandidatures;
