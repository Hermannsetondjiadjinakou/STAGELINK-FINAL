import { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import Sidebar from "../components/Sidebar";
import Topbar from "../components/Topbar";
import { getOffres, ajouterFavori, supprimerFavori, getFavoris } from "../api";
import {
  HiMagnifyingGlass,
  HiMapPin,
  HiClock,
  HiCalendar,
  HiBookmark,
  HiBookmarkSlash,
} from "react-icons/hi2";

function ListeOffres() {
  const navigate = useNavigate();
  const [offres, setOffres] = useState([]);
  const [favorisSet, setFavorisSet] = useState(new Set());
  const [recherche, setRecherche] = useState("");
  const [filtreSecteur, setFiltreSecteur] = useState("");
  const [filtreVille, setFiltreVille] = useState("");

  useEffect(() => {
    chargerOffres();
    chargerFavoris();
  }, []);

  const chargerOffres = async () => {
    try {
      const data = await getOffres();
      setOffres(Array.isArray(data) ? data : []);
    } catch (_) {}
  };

  const chargerFavoris = async () => {
    try {
      const favs = await getFavoris();
      if (Array.isArray(favs)) {
        setFavorisSet(new Set(favs.map((f) => f.offer_id)));
      }
    } catch (_) {}
  };

  const offresFiltrees = offres.filter((o) => {
    const matchRecherche = !recherche || o.title?.toLowerCase().includes(recherche.toLowerCase()) || o.company_name?.toLowerCase().includes(recherche.toLowerCase());
    const matchSecteur = !filtreSecteur || o.sector === filtreSecteur;
    const matchVille = !filtreVille || o.city === filtreVille;
    return matchRecherche && matchSecteur && matchVille;
  });

  const toggleFavori = async (e, id) => {
    e.stopPropagation();
    try {
      if (favorisSet.has(id)) {
        await supprimerFavori(id);
        setFavorisSet((prev) => { const next = new Set(prev); next.delete(id); return next; });
      } else {
        await ajouterFavori(id);
        setFavorisSet((prev) => new Set(prev).add(id));
      }
    } catch (_) {}
  };

  const secteurs = [...new Set(offres.map((o) => o.sector).filter(Boolean))];
  const villes = [...new Set(offres.map((o) => o.city).filter(Boolean))];

  return (
    <div className="flex min-h-screen bg-slate-100">
      <Sidebar role="etudiant" />
      <main className="ml-16 flex-1 flex flex-col">
        <Topbar titre="Offres de stage" />
        <div className="p-8 flex-1">
          <div className="bg-white border border-slate-200 rounded-xl p-4 mb-5 flex gap-3 flex-wrap items-center">
            <div className="flex-1 min-w-48 relative">
              <HiMagnifyingGlass className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
              <input
                type="text"
                placeholder="Rechercher un stage, une entreprise..."
                value={recherche}
                onChange={(e) => setRecherche(e.target.value)}
                className="w-full pl-9 pr-3 py-2.5 border border-slate-200 rounded-lg text-sm outline-none focus:border-blue-600 focus:ring-2 focus:ring-blue-50 bg-slate-50"
              />
            </div>
            <select value={filtreSecteur} onChange={(e) => setFiltreSecteur(e.target.value)} className="px-3 py-2.5 border border-slate-200 rounded-lg text-sm text-slate-600 outline-none focus:border-blue-600 bg-white">
              <option value="">Tous les secteurs</option>
              {secteurs.map((s) => <option key={s}>{s}</option>)}
            </select>
            <select value={filtreVille} onChange={(e) => setFiltreVille(e.target.value)} className="px-3 py-2.5 border border-slate-200 rounded-lg text-sm text-slate-600 outline-none focus:border-blue-600 bg-white">
              <option value="">Toutes les villes</option>
              {villes.map((v) => <option key={v}>{v}</option>)}
            </select>
          </div>

          <div className="flex items-center justify-between mb-4">
            <p className="text-sm text-slate-500">
              <span className="font-bold text-slate-900">{offresFiltrees.length}</span> offres disponibles
            </p>
          </div>

          <div className="grid grid-cols-3 gap-4 mb-6">
            {offresFiltrees.length === 0 && (
              <div className="col-span-3 text-center py-12 text-sm text-slate-400">
                Aucune offre trouvée.
              </div>
            )}
            {offresFiltrees.map((offre) => {
              const estFavori = favorisSet.has(offre.id);
              const estUrgent = offre.deadline && (() => {
                const parts = offre.deadline.split("/");
                if (parts.length !== 3) return false;
                const deadline = new Date(parts[2], parts[1] - 1, parts[0]);
                return deadline < new Date(Date.now() + 7 * 86400000);
              })();
              return (
                <div
                  key={offre.id}
                  onClick={() => navigate(`/offres/${offre.id}`)}
                  className="bg-white border border-slate-200 rounded-xl p-5 flex flex-col gap-3 hover:border-blue-300 hover:shadow-md transition cursor-pointer"
                >
                  <div className="flex items-start justify-between">
                    <div className="w-11 h-11 rounded-xl bg-slate-100 flex items-center justify-center text-sm font-bold text-slate-500 shrink-0">
                      {offre.company_name ? offre.company_name.slice(0, 2).toUpperCase() : "NA"}
                    </div>
                    <button
                      onClick={(e) => toggleFavori(e, offre.id)}
                      className={`transition p-1 rounded-lg ${estFavori ? "text-blue-600 bg-blue-50" : "text-slate-300 hover:text-blue-400 hover:bg-slate-50"}`}
                    >
                      {estFavori ? <HiBookmark className="w-5 h-5" /> : <HiBookmarkSlash className="w-5 h-5" />}
                    </button>
                  </div>

                  <div>
                    <p className="text-sm font-bold text-slate-900">{offre.title}</p>
                    <p className="text-xs text-slate-400 mt-0.5">{offre.company_name}</p>
                  </div>

                  <div className="flex flex-wrap gap-1.5">
                    {offre.city && <span className="text-xs px-2.5 py-1 bg-blue-50 text-blue-700 rounded-full flex items-center gap-1"><HiMapPin className="w-3 h-3" /> {offre.city}</span>}
                    {offre.duration && <span className="text-xs px-2.5 py-1 bg-slate-100 text-slate-600 rounded-full flex items-center gap-1"><HiClock className="w-3 h-3" /> {offre.duration} mois</span>}
                    {offre.niveau && <span className="text-xs px-2.5 py-1 bg-slate-100 text-slate-600 rounded-full">{offre.niveau}</span>}
                    {offre.type && <span className="text-xs px-2.5 py-1 bg-slate-100 text-slate-600 rounded-full">{offre.type}</span>}
                  </div>

                  <div className="flex items-center justify-between pt-3 border-t border-slate-100">
                    <p className={`text-xs flex items-center gap-1 ${estUrgent ? "text-red-500" : "text-slate-400"}`}>
                      <HiCalendar className="w-3 h-3" /> Expire le {offre.deadline || "N/A"}
                    </p>
                    <button
                      onClick={(e) => { e.stopPropagation(); navigate(`/offres/${offre.id}`); }}
                      className="text-xs font-semibold px-3 py-1.5 bg-blue-600 text-white rounded-md hover:bg-blue-700 transition"
                    >
                      Postuler
                    </button>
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

export default ListeOffres;
