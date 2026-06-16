import { useState, useEffect } from "react";
import Sidebar from "../components/Sidebar";
import Topbar from "../components/Topbar";
import { getAllEntreprises, validerEntreprise, rejeterEntreprise } from "../api";
import { HiBuildingOffice, HiCheck, HiXMark, HiMapPin } from "react-icons/hi2";

function AdminEntreprises() {
  const [entreprises, setEntreprises] = useState([]);
  const [filtre, setFiltre] = useState("all");

  useEffect(() => { charger(); }, []);

  const charger = async () => {
    try {
      const data = await getAllEntreprises();
      setEntreprises(Array.isArray(data) ? data : []);
    } catch (_) {}
  };

  const handleValider = async (id) => {
    try { await validerEntreprise(id); charger(); } catch (_) {}
  };
  const handleRejeter = async (id) => {
    try { await rejeterEntreprise(id); charger(); } catch (_) {}
  };

  const filtrées = entreprises.filter((e) => {
    if (filtre === "pending") return !e.validated;
    if (filtre === "validated") return e.validated;
    return true;
  });

  return (
    <div className="flex min-h-screen bg-slate-100">
      <Sidebar role="admin" />
      <main className="ml-16 flex-1 flex flex-col">
        <Topbar titre="Gestion des entreprises" />
        <div className="p-8 flex-1">
          <div className="flex gap-2 mb-4">
            {[{ val: "all", label: "Toutes" }, { val: "pending", label: "En attente" }, { val: "validated", label: "Validées" }].map((f) => (
              <button key={f.val} onClick={() => setFiltre(f.val)} className={`px-3 py-1.5 text-xs font-semibold rounded-lg transition ${filtre === f.val ? "bg-blue-600 text-white" : "bg-white border border-slate-200 text-slate-600 hover:border-blue-300"}`}>{f.label}</button>
            ))}
          </div>
          <div className="bg-white border border-slate-200 rounded-xl overflow-hidden">
            {filtrées.length === 0 && <div className="px-5 py-12 text-center text-sm text-slate-400">Aucune entreprise trouvée.</div>}
            {filtrées.map((e) => (
              <div key={e.id} className="px-5 py-4 border-b border-slate-50 flex items-center gap-3 last:border-b-0 hover:bg-slate-50 transition">
                <div className="w-10 h-10 rounded-lg bg-slate-100 flex items-center justify-center text-xs font-bold text-slate-500 shrink-0">
                  {(e.company_name || "").slice(0, 2).toUpperCase()}
                </div>
                <div className="flex-1 min-w-0">
                  <p className="text-sm font-semibold text-slate-800">{e.company_name}</p>
                  <p className="text-xs text-slate-400 mt-0.5 flex items-center gap-2">
                    <HiMapPin className="w-3 h-3" /> {e.city} &middot; {e.sector} &middot; {e.email}
                  </p>
                </div>
                <span className={`text-xs font-semibold px-2.5 py-1 rounded-full shrink-0 ${e.validated ? "bg-green-100 text-green-700" : "bg-yellow-100 text-yellow-700"}`}>
                  {e.validated ? "Validée" : "En attente"}
                </span>
                {!e.validated && (
                  <div className="flex gap-1 shrink-0">
                    <button onClick={() => handleValider(e.id)} className="p-1.5 bg-green-100 text-green-700 rounded-md hover:bg-green-200 transition"><HiCheck className="w-4 h-4" /></button>
                    <button onClick={() => handleRejeter(e.id)} className="p-1.5 bg-red-100 text-red-600 rounded-md hover:bg-red-200 transition"><HiXMark className="w-4 h-4" /></button>
                  </div>
                )}
              </div>
            ))}
          </div>
        </div>
      </main>
    </div>
  );
}

export default AdminEntreprises;
