import { useState, useEffect } from "react";
import Sidebar from "../components/Sidebar";
import Topbar from "../components/Topbar";
import { candidaturesRecues, changerStatut } from "../api";
import { HiUsers, HiDocumentText, HiEnvelope } from "react-icons/hi2";

const badgeMap = {
  pending: { label: "En attente", couleur: "bg-yellow-100 text-yellow-700" },
  interview: { label: "Entretien", couleur: "bg-sky-100 text-sky-700" },
  accepted: { label: "Accepté", couleur: "bg-green-100 text-green-700" },
  rejected: { label: "Refusé", couleur: "bg-red-100 text-red-600" },
};

function CandidaturesRecues() {
  const [candidatures, setCandidatures] = useState([]);

  useEffect(() => { charger(); }, []);

  const charger = async () => {
    try {
      const data = await candidaturesRecues();
      setCandidatures(Array.isArray(data) ? data : []);
    } catch (_) {}
  };

  const handleStatut = async (id, statut) => {
    try {
      await changerStatut(id, statut, "");
      charger();
    } catch (_) {}
  };

  return (
    <div className="flex min-h-screen bg-slate-100">
      <Sidebar role="recruteur" />
      <main className="ml-16 flex-1 flex flex-col">
        <Topbar titre="Candidatures reçues" />
        <div className="p-8 flex-1">
          <div className="bg-white border border-slate-200 rounded-xl overflow-hidden">
            {candidatures.length === 0 && (
              <div className="px-5 py-12 text-center text-sm text-slate-400">Aucune candidature reçue.</div>
            )}
            {candidatures.map((c) => {
              const badge = badgeMap[c.status] || badgeMap.pending;
              const initials = (c.student_name || "").split(" ").map((n) => n[0]).join("").slice(0, 2);
              return (
                <div key={c.id} className="px-5 py-4 border-b border-slate-50 flex items-center gap-3 last:border-b-0 hover:bg-slate-50 transition">
                  <div className="w-9 h-9 rounded-full bg-blue-100 flex items-center justify-center text-blue-700 text-xs font-bold shrink-0">
                    {initials}
                  </div>
                  <div className="flex-1 min-w-0">
                    <p className="text-sm font-semibold text-slate-800">{c.student_name}</p>
                    <p className="text-xs text-slate-400 mt-0.5 flex items-center gap-2">
                      <HiDocumentText className="w-3 h-3" /> {c.offer_title}
                      {c.filiere && <><HiUsers className="w-3 h-3 ml-1" /> {c.filiere}</>}
                    </p>
                    {c.cv_path && (
                      <a href={c.cv_path} target="_blank" rel="noreferrer" className="text-xs text-blue-600 mt-1 inline-flex items-center gap-1 hover:underline">
                        <HiDocumentText className="w-3 h-3" /> Voir CV
                      </a>
                    )}
                  </div>
                  <div className="flex items-center gap-2 shrink-0">
                    <select
                      value={c.status}
                      onChange={(e) => handleStatut(c.id, e.target.value)}
                      className="text-xs border border-slate-200 rounded-md px-1.5 py-1 bg-white text-slate-600 outline-none focus:border-blue-600"
                    >
                      <option value="pending">En attente</option>
                      <option value="interview">Entretien</option>
                      <option value="accepted">Accepter</option>
                      <option value="rejected">Refuser</option>
                    </select>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </main>
    </div>
  );
}

export default CandidaturesRecues;
