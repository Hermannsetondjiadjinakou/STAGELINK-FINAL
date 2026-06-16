import { useState, useEffect } from "react";
import Sidebar from "../components/Sidebar";
import Topbar from "../components/Topbar";
import { getFavoris, supprimerFavori } from "../api";
import { HiBookmark, HiArrowRight, HiTrash, HiMapPin } from "react-icons/hi2";
import { useNavigate } from "react-router-dom";

function Favoris() {
  const navigate = useNavigate();
  const [favoris, setFavoris] = useState([]);

  useEffect(() => { charger(); }, []);

  const charger = async () => {
    try {
      const data = await getFavoris();
      setFavoris(Array.isArray(data) ? data : []);
    } catch (_) {}
  };

  const handleSupprimer = async (offerId) => {
    try {
      await supprimerFavori(offerId);
      setFavoris((prev) => prev.filter((f) => f.offer_id !== offerId));
    } catch (_) {}
  };

  return (
    <div className="flex min-h-screen bg-slate-100">
      <Sidebar role="etudiant" />
      <main className="ml-16 flex-1 flex flex-col">
        <Topbar titre="Offres sauvegardées" />
        <div className="p-8 flex-1">
          <div className="bg-white border border-slate-200 rounded-xl overflow-hidden">
            {favoris.length === 0 && (
              <div className="px-5 py-12 text-center text-sm text-slate-400">Aucune offre sauvegardée.</div>
            )}
            {favoris.map((f) => (
              <div key={f.saved_id} className="px-5 py-4 border-b border-slate-50 flex items-center gap-3 last:border-b-0 hover:bg-slate-50 transition">
                <HiBookmark className="w-5 h-5 text-blue-500 shrink-0" />
                <div className="flex-1 min-w-0">
                  <p className="text-sm font-semibold text-slate-800">{f.title}</p>
                  <p className="text-xs text-slate-400 mt-0.5 flex items-center gap-1">
                    <HiMapPin className="w-3 h-3" /> {f.company_name} &middot; {f.city}
                  </p>
                </div>
                <button onClick={() => navigate(`/offres/${f.offer_id}`)} className="text-xs font-medium border border-blue-200 bg-blue-50 text-blue-600 px-3 py-1 rounded-md hover:bg-blue-100 transition flex items-center gap-1">
                  Postuler <HiArrowRight className="w-3 h-3" />
                </button>
                <button onClick={() => handleSupprimer(f.offer_id)} className="text-slate-400 hover:text-red-500 transition p-1" title="Retirer des favoris">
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

export default Favoris;
