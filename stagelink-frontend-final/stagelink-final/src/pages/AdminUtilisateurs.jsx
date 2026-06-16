import { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import Sidebar from "../components/Sidebar";
import Topbar from "../components/Topbar";
import { getStats } from "../api";
import { HiUsers, HiAcademicCap, HiBuildingOffice } from "react-icons/hi2";

function AdminUtilisateurs() {
  const navigate = useNavigate();
  const [stats, setStats] = useState(null);

  useEffect(() => {
    getStats().then((d) => setStats(d)).catch(() => {});
  }, []);

  return (
    <div className="flex min-h-screen bg-slate-100">
      <Sidebar role="admin" />
      <main className="ml-16 flex-1 flex flex-col">
        <Topbar titre="Utilisateurs" />
        <div className="p-8 flex-1">
          <div className="grid grid-cols-3 gap-4 mb-6">
            {[
              { label: "Étudiants", val: stats?.students || 0, icon: HiAcademicCap, color: "text-blue-600", bg: "bg-blue-50" },
              { label: "Entreprises", val: stats?.companies || 0, icon: HiBuildingOffice, color: "text-purple-600", bg: "bg-purple-50" },
              { label: "En attente", val: stats?.companies_pending || 0, icon: HiUsers, color: "text-yellow-600", bg: "bg-yellow-50" },
            ].map((s) => {
              const Icon = s.icon;
              return (
                <div key={s.label} className="bg-white border border-slate-200 rounded-xl p-5 flex items-center gap-4">
                  <div className={`w-11 h-11 ${s.bg} rounded-xl flex items-center justify-center ${s.color}`}><Icon className="w-5 h-5" /></div>
                  <div><p className={`text-2xl font-bold ${s.color}`}>{s.val}</p><p className="text-xs text-slate-400">{s.label}</p></div>
                </div>
              );
            })}
          </div>
          <button onClick={() => navigate("/admin/entreprises")} className="text-sm text-blue-600 hover:underline">Gérer les entreprises &rarr;</button>
        </div>
      </main>
    </div>
  );
}

export default AdminUtilisateurs;
