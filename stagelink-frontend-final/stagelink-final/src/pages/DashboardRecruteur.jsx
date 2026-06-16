import { useState, useEffect } from "react";
import Sidebar from "../components/Sidebar";
import Topbar from "../components/Topbar";
import { getOffres, candidaturesRecues, changerStatut } from "../api";
import {
  HiBriefcase,
  HiUsers,
  HiClock,
  HiCalendar,
  HiMapPin,
} from "react-icons/hi2";

function DashboardRecruteur() {
  const [offres, setOffres] = useState([]);
  const [candidatures, setCandidatures] = useState([]);
  const [user, setUser] = useState(null);

  useEffect(() => {
    const stored = localStorage.getItem("user");
    if (stored) setUser(JSON.parse(stored));
    chargerDonnees();
  }, []);

  const chargerDonnees = async () => {
    try {
      const [offresData, candidaturesData] = await Promise.all([
        getOffres({ my: true }).catch(() => []),
        candidaturesRecues().catch(() => []),
      ]);
      setOffres(Array.isArray(offresData) ? offresData : []);
      setCandidatures(Array.isArray(candidaturesData) ? candidaturesData : []);
    } catch (_) {}
  };

  const stats = [
    { label: "Offres actives", valeur: offres.filter((o) => o.status === "active").length, icon: HiBriefcase, bg: "bg-blue-50", color: "text-blue-600" },
    { label: "Candidatures reçues", valeur: candidatures.length, icon: HiUsers, bg: "bg-green-50", color: "text-green-600" },
    { label: "Non traitées", valeur: candidatures.filter((c) => c.status === "pending").length, icon: HiClock, bg: "bg-yellow-50", color: "text-yellow-600" },
    { label: "Offre expirant bientôt", valeur: offres.filter((o) => o.status === "active" && o.deadline && new Date(o.deadline.split("/").reverse().join("-")) < new Date(Date.now() + 7 * 86400000)).length, icon: HiCalendar, bg: "bg-red-50", color: "text-red-600" },
  ];

  const statutsCandidatures = [
    { label: "En attente", val: candidatures.filter((c) => c.status === "pending").length, dot: "bg-yellow-400" },
    { label: "Entretien", val: candidatures.filter((c) => c.status === "interview").length, dot: "bg-blue-500" },
    { label: "Acceptés", val: candidatures.filter((c) => c.status === "accepted").length, dot: "bg-green-500" },
    { label: "Refusés", val: candidatures.filter((c) => c.status === "rejected").length, dot: "bg-red-500" },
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

  const handleStatut = async (id, statut) => {
    try {
      await changerStatut(id, statut, "");
      chargerDonnees();
    } catch (_) {}
  };

  const entrepriseNom = user?.company_name || "Mon entreprise";

  return (
    <div className="flex min-h-screen bg-slate-100">
      <Sidebar role="recruteur" />
      <main className="ml-16 flex-1 flex flex-col">
        <Topbar
          sousTitre="Espace recruteur"
          titre={entrepriseNom}
        />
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
                <p className="text-sm font-semibold text-slate-900">Mes offres publiées</p>
              </div>
              {offres.length === 0 && (
                <div className="px-5 py-8 text-center text-sm text-slate-400">
                  Aucune offre publiée.
                </div>
              )}
              {offres.map((o) => (
                <div key={o.id} className="px-5 py-4 border-b border-slate-50 flex items-center gap-3 last:border-b-0">
                  <div className="flex-1 min-w-0">
                    <p className="text-sm font-semibold text-slate-800 truncate">{o.title}</p>
                    <div className="flex items-center gap-3 mt-1 text-xs text-slate-400">
                      <span className="flex items-center gap-1"><HiMapPin className="w-3 h-3" /> {o.city}</span>
                      <span>{o.duration} mois</span>
                      <span>{o.applications_count || 0} candidatures</span>
                    </div>
                  </div>
                  <div className="flex items-center gap-2 shrink-0">
                    <span className={`text-xs font-semibold px-2.5 py-1 rounded-full ${o.status === "active" ? "bg-green-100 text-green-700" : "bg-slate-100 text-slate-500"}`}>
                      {o.status === "active" ? "Active" : "En pause"}
                    </span>
                  </div>
                </div>
              ))}
            </div>

            <div className="bg-white border border-slate-200 rounded-xl overflow-hidden">
              <div className="px-5 py-4 border-b border-slate-100">
                <p className="text-sm font-semibold text-slate-900">Candidatures par statut</p>
              </div>
              <div className="p-5 space-y-4">
                {statutsCandidatures.map((s) => (
                  <div key={s.label} className="flex items-center justify-between">
                    <div className="flex items-center gap-2 text-sm text-slate-600">
                      <div className={`w-2.5 h-2.5 rounded-full ${s.dot}`} />
                      {s.label}
                    </div>
                    <span className="text-base font-bold text-slate-800">{s.val}</span>
                  </div>
                ))}
              </div>
            </div>
          </div>

          <div className="bg-white border border-slate-200 rounded-xl overflow-hidden">
            <div className="px-5 py-4 border-b border-slate-100 flex items-center justify-between">
              <p className="text-sm font-semibold text-slate-900">Candidatures récentes</p>
            </div>
            {candidatures.length === 0 && (
              <div className="px-5 py-8 text-center text-sm text-slate-400">
                Aucune candidature reçue.
              </div>
            )}
            <div className="grid grid-cols-2">
              {candidatures.slice(0, 6).map((c) => {
                const badge = getBadgeStatut(c.status);
                const initials = (c.student_name || "").split(" ").map((n) => n[0]).join("").slice(0, 2);
                return (
                  <div key={c.id} className="px-5 py-4 border-b border-r border-slate-50 flex items-center gap-3">
                    <div className="w-9 h-9 rounded-full bg-blue-100 flex items-center justify-center text-blue-700 text-xs font-bold shrink-0">
                      {initials}
                    </div>
                    <div className="flex-1 min-w-0">
                      <p className="text-sm font-semibold text-slate-800">{c.student_name}</p>
                      <p className="text-xs text-slate-400 truncate">{c.offer_title}</p>
                    </div>
                    <div className="flex gap-1">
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
        </div>
      </main>
    </div>
  );
}

export default DashboardRecruteur;
