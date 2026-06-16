import { useState, useEffect } from "react";
import Sidebar from "../components/Sidebar";
import Topbar from "../components/Topbar";
import { getOffres, supprimerOffreAdmin } from "../api";
import { HiBriefcase, HiTrash, HiMapPin } from "react-icons/hi2";

function AdminOffres() {
  const [offres, setOffres] = useState([]);

  useEffect(() => {
    getOffres().then((d) => setOffres(Array.isArray(d) ? d : [])).catch(() => {});
  }, []);

  const handleSupprimer = async (id) => {
    try {
      await supprimerOffreAdmin(id);
      setOffres((prev) => prev.filter((o) => o.id !== id));
    } catch (_) {}
  };

  return (
    <div className="flex min-h-screen bg-slate-100">
      <Sidebar role="admin" />
      <main className="ml-16 flex-1 flex flex-col">
        <Topbar titre="Offres de stage" />
        <div className="p-8 flex-1">
          <div className="bg-white border border-slate-200 rounded-xl overflow-hidden">
            {offres.length === 0 && <div className="px-5 py-12 text-center text-sm text-slate-400">Aucune offre.</div>}
            {offres.map((o) => (
              <div key={o.id} className="px-5 py-4 border-b border-slate-50 flex items-center gap-3 last:border-b-0 hover:bg-slate-50 transition">
                <HiBriefcase className="w-5 h-5 text-slate-400 shrink-0" />
                <div className="flex-1 min-w-0">
                  <p className="text-sm font-semibold text-slate-800">{o.title}</p>
                  <p className="text-xs text-slate-400 mt-0.5 flex items-center gap-2">
                    <HiMapPin className="w-3 h-3" /> {o.company_name} &middot; {o.city} &middot; {o.sector}
                  </p>
                </div>
                <span className={`text-xs font-semibold px-2.5 py-1 rounded-full shrink-0 ${o.status === "active" ? "bg-green-100 text-green-700" : "bg-slate-100 text-slate-500"}`}>
                  {o.status}
                </span>
                <button onClick={() => handleSupprimer(o.id)} className="p-1.5 text-red-400 hover:bg-red-50 rounded-md transition" title="Supprimer">
                  <HiTrash className="w-4 h-4" />
                </button>
              </div>
            ))}
          </div>
        </div>
      </main>
    </div>
  );
}

export default AdminOffres;
