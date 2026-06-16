import { useState, useEffect } from "react";
import Sidebar from "../components/Sidebar";
import Topbar from "../components/Topbar";
import { getMe, mesCandidatures, getFavoris, retirerCandidature } from "../api";
import {
  HiDocumentText,
  HiClock,
  HiEye,
  HiBookmark,
  HiPencil,
  HiTrash,
  HiArrowRight,
  HiEnvelope,
  HiPhone,
  HiAcademicCap,
} from "react-icons/hi2";

function DashboardEtudiant() {
  const [user, setUser] = useState(null);
  const [candidatures, setCandidatures] = useState([]);
  const [favoris, setFavoris] = useState([]);

  useEffect(() => {
    const stored = localStorage.getItem("user");
    if (stored) setUser(JSON.parse(stored));
    chargerDonnees();
  }, []);

  const chargerDonnees = async () => {
    try {
      const [cands, favs] = await Promise.all([
        mesCandidatures().catch(() => ({ candidatures: [] })),
        getFavoris().catch(() => []),
      ]);
      setCandidatures(Array.isArray(cands) ? cands : []);
      setFavoris(Array.isArray(favs) ? favs : []);
    } catch (_) {}
    try {
      const me = await getMe();
      setUser(me.user || me);
      localStorage.setItem("user", JSON.stringify(me.user || me));
    } catch (_) {}
  };

  const stats = [
    { label: "Candidatures envoyées", valeur: candidatures.length, icon: HiDocumentText, bg: "bg-blue-50", color: "text-blue-600" },
    { label: "En attente", valeur: candidatures.filter((c) => c.status === "pending").length, icon: HiClock, bg: "bg-yellow-50", color: "text-yellow-600" },
    { label: "En cours d'examen", valeur: candidatures.filter((c) => c.status === "interview").length, icon: HiEye, bg: "bg-sky-50", color: "text-sky-600" },
    { label: "Offres sauvegardées", valeur: favoris.length, icon: HiBookmark, bg: "bg-purple-50", color: "text-purple-600" },
  ];

  const getBadgeStatut = (status) => {
    const map = {
      pending: { label: "En attente", couleur: "bg-yellow-100 text-yellow-700" },
      interview: { label: "Entretien", couleur: "bg-sky-100 text-sky-700" },
      accepted: { label: "Accepté", couleur: "bg-green-100 text-green-700" },
      rejected: { label: "Refusé", couleur: "bg-red-100 text-red-600" },
    };
    return map[status] || { label: status, couleur: "bg-slate-100 text-slate-600" };
  };

  const handleRetirer = async (id) => {
    try {
      await retirerCandidature(id);
      setCandidatures((prev) => prev.filter((c) => c.id !== id));
    } catch (_) {}
  };

  const nom = user?.name || "Étudiant";
  const initiales = nom.split(" ").map((n) => n[0]).join("").slice(0, 2).toUpperCase();

  return (
    <div className="flex min-h-screen bg-slate-100">
      <Sidebar role="etudiant" />
      <main className="ml-16 flex-1 flex flex-col">
        <Topbar sousTitre="Bonjour," titre={nom} />
        <div className="p-8 flex-1">
          <div className="grid grid-cols-4 gap-4 mb-7">
            {stats.map((s) => {
              const Icon = s.icon;
              return (
                <div key={s.label} className="bg-white border border-slate-200 rounded-xl p-5 flex items-center gap-4">
                  <div className={`w-11 h-11 ${s.bg} rounded-xl flex items-center justify-center ${s.color}`}>
                    <Icon className="w-5 h-5" />
                  </div>
                  <div>
                    <p className={`text-2xl font-bold ${s.color}`}>{s.valeur}</p>
                    <p className="text-xs text-slate-400 mt-0.5">{s.label}</p>
                  </div>
                </div>
              );
            })}
          </div>

          <div className="grid grid-cols-3 gap-5 mb-5">
            <div className="col-span-2 bg-white border border-slate-200 rounded-xl overflow-hidden">
              <div className="px-5 py-4 border-b border-slate-100 flex items-center justify-between">
                <p className="text-sm font-semibold text-slate-900">Mes candidatures récentes</p>
              </div>
              {candidatures.length === 0 && (
                <div className="px-5 py-8 text-center text-sm text-slate-400">
                  Aucune candidature pour le moment.
                </div>
              )}
              {candidatures.slice(0, 5).map((c) => {
                const badge = getBadgeStatut(c.status);
                return (
                  <div key={c.id} className="px-5 py-4 border-b border-slate-50 flex items-center gap-3 last:border-b-0">
                    <div className="w-9 h-9 rounded-lg bg-slate-100 flex items-center justify-center text-xs font-bold text-slate-500 shrink-0">
                      {(c.company_name || "").slice(0, 2).toUpperCase()}
                    </div>
                    <div className="flex-1 min-w-0">
                      <p className="text-sm font-semibold text-slate-800 truncate">{c.offer_title}</p>
                      <p className="text-xs text-slate-400 mt-0.5">{c.company_name}</p>
                    </div>
                    <span className={`text-xs font-semibold px-2.5 py-1 rounded-full ${badge.couleur}`}>
                      {badge.label}
                    </span>
                    {c.status === "pending" && (
                      <button onClick={() => handleRetirer(c.id)} className="text-slate-400 hover:text-red-500 transition">
                        <HiTrash className="w-4 h-4" />
                      </button>
                    )}
                  </div>
                );
              })}
            </div>

            <div className="bg-white border border-slate-200 rounded-xl overflow-hidden">
              <div className="px-5 py-4 border-b border-slate-100 flex items-center justify-between">
                <p className="text-sm font-semibold text-slate-900">Mon profil</p>
              </div>
              {user && (
                <div className="p-5">
                  <div className="flex items-center gap-3 mb-4 pb-4 border-b border-slate-100">
                    <div className="w-12 h-12 rounded-full bg-blue-100 flex items-center justify-center text-blue-700 font-bold text-base shrink-0">
                      {initiales}
                    </div>
                    <div>
                      <p className="text-sm font-bold text-slate-900">{user.name}</p>
                      <p className="text-xs text-slate-400">{user.filiere || ""} {user.niveau ? ` · ${user.niveau}` : ""}</p>
                    </div>
                  </div>
                  <div className="space-y-2.5 text-xs text-slate-500">
                    <p className="flex items-center gap-2"><HiEnvelope className="w-4 h-4 text-slate-400" /> {user.email}</p>
                    {user.telephone && <p className="flex items-center gap-2"><HiPhone className="w-4 h-4 text-slate-400" /> {user.telephone}</p>}
                    <p className="flex items-center gap-2"><HiAcademicCap className="w-4 h-4 text-slate-400" /> {user.filiere || "Non renseigné"}</p>
                  </div>

                  {user.cv_path && (
                    <div className="mt-4 p-3 bg-slate-50 border border-dashed border-slate-300 rounded-lg flex items-center gap-2">
                      <HiDocumentText className="w-5 h-5 text-blue-600" />
                      <div className="flex-1">
                        <p className="text-xs font-medium text-slate-700">CV disponible</p>
                        <a href={user.cv_path} target="_blank" rel="noreferrer" className="text-xs text-blue-600">Voir le CV</a>
                      </div>
                    </div>
                  )}
                </div>
              )}
            </div>
          </div>

          <div className="bg-white border border-slate-200 rounded-xl overflow-hidden">
            <div className="px-5 py-4 border-b border-slate-100 flex items-center justify-between">
              <p className="text-sm font-semibold text-slate-900">Offres sauvegardées</p>
            </div>
            {favoris.length === 0 && (
              <div className="px-5 py-8 text-center text-sm text-slate-400">
                Aucune offre sauvegardée.
              </div>
            )}
            {favoris.slice(0, 5).map((f) => (
              <div key={f.saved_id} className="px-5 py-4 border-b border-slate-50 flex items-center gap-3 last:border-b-0">
                <div className="w-2 h-2 rounded-full bg-blue-200 shrink-0" />
                <div className="flex-1 min-w-0">
                  <p className="text-sm font-medium text-slate-800 truncate">{f.title}</p>
                  <p className="text-xs text-slate-400 mt-0.5">{f.company_name} &middot; {f.city}</p>
                </div>
                <a href={`/offres/${f.offer_id}`} className="text-xs font-medium border border-blue-200 bg-blue-50 text-blue-600 px-3 py-1 rounded-md hover:bg-blue-100 transition flex items-center gap-1">
                  Postuler <HiArrowRight className="w-3 h-3" />
                </a>
              </div>
            ))}
          </div>
        </div>
      </main>
    </div>
  );
}

export default DashboardEtudiant;
