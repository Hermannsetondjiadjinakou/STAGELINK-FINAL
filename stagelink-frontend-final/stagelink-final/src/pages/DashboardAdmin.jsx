import { useState, useEffect } from "react";
import Sidebar from "../components/Sidebar";
import Topbar from "../components/Topbar";
import { getStats, getEntreprisesEnAttente, validerEntreprise, rejeterEntreprise, supprimerOffreAdmin } from "../api";
import {
  HiAcademicCap,
  HiBuildingOffice,
  HiBriefcase,
  HiEnvelope,
  HiCheck,
  HiXMark,
  HiTrash,
  HiEye,
  HiArrowRight,
} from "react-icons/hi2";
import { FaCheckCircle, FaTimesCircle } from "react-icons/fa";

function DashboardAdmin() {
  const [stats, setStats] = useState(null);
  const [entreprises, setEntreprises] = useState([]);

  useEffect(() => {
    chargerDonnees();
  }, []);

  const chargerDonnees = async () => {
    try {
      const [statsData, entreprisesData] = await Promise.all([
        getStats().catch(() => ({})),
        getEntreprisesEnAttente().catch(() => []),
      ]);
      setStats(statsData);
      setEntreprises(Array.isArray(entreprisesData) ? entreprisesData : []);
    } catch (_) {}
  };

  const statCards = stats ? [
    { label: "Étudiants inscrits", valeur: stats.students || 0, icon: HiAcademicCap, bg: "bg-blue-50", color: "text-blue-600" },
    { label: "Entreprises", valeur: stats.companies || 0, icon: HiBuildingOffice, bg: "bg-purple-50", color: "text-purple-600" },
    { label: "Offres actives", valeur: stats.offers_active || 0, icon: HiBriefcase, bg: "bg-green-50", color: "text-green-600" },
    { label: "Candidatures", valeur: stats.applications || 0, icon: HiEnvelope, bg: "bg-orange-50", color: "text-orange-600" },
  ] : [];

  const handleValider = async (id) => {
    try {
      await validerEntreprise(id);
      chargerDonnees();
    } catch (_) {}
  };

  const handleRejeter = async (id) => {
    try {
      await rejeterEntreprise(id);
      chargerDonnees();
    } catch (_) {}
  };

  return (
    <div className="flex min-h-screen bg-slate-100">
      <Sidebar role="admin" />
      <main className="ml-16 flex-1 flex flex-col">
        <Topbar sousTitre="Administration" titre="Tableau de bord" />
        <div className="p-8 flex-1">
          {statCards.length > 0 && (
            <div className="grid grid-cols-4 gap-4 mb-7">
              {statCards.map((s) => {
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
          )}

          <div className="bg-white border border-slate-200 rounded-xl overflow-hidden mb-5">
            <div className="px-5 py-4 border-b border-slate-100 flex items-center justify-between">
              <p className="text-sm font-semibold text-slate-900">Entreprises en attente de validation</p>
            </div>
            {entreprises.length === 0 && (
              <div className="px-5 py-8 text-center text-sm text-slate-400">
                Aucune entreprise en attente.
              </div>
            )}
            {entreprises.map((e) => (
              <div key={e.id} className="px-5 py-4 border-b border-slate-50 flex items-center gap-3 last:border-b-0">
                <div className="w-10 h-10 rounded-lg bg-slate-100 flex items-center justify-center text-xs font-bold text-slate-500 shrink-0">
                  {e.company_name ? e.company_name.slice(0, 2).toUpperCase() : "NA"}
                </div>
                <div className="flex-1 min-w-0">
                  <p className="text-sm font-semibold text-slate-800">{e.company_name}</p>
                  <p className="text-xs text-slate-400 mt-0.5">{e.sector} &middot; {e.city}</p>
                </div>
                <div className="flex gap-2 shrink-0">
                  <button onClick={() => handleValider(e.id)} className="px-3 py-1.5 bg-green-100 text-green-700 border border-green-200 text-xs font-semibold rounded-md hover:bg-green-200 transition flex items-center gap-1">
                    <FaCheckCircle className="w-3 h-3" /> Valider
                  </button>
                  <button onClick={() => handleRejeter(e.id)} className="px-3 py-1.5 bg-red-100 text-red-600 border border-red-200 text-xs font-semibold rounded-md hover:bg-red-200 transition flex items-center gap-1">
                    <FaTimesCircle className="w-3 h-3" /> Rejeter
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

export default DashboardAdmin;
