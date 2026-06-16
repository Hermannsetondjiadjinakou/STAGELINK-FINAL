import { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import Sidebar from "../components/Sidebar";
import Topbar from "../components/Topbar";
import { mettreAJourProfil, getMe } from "../api";
import { HiEnvelope, HiAcademicCap, HiCheck } from "react-icons/hi2";

function Profil() {
  const navigate = useNavigate();
  const [user, setUser] = useState(null);
  const [nom, setNom] = useState("");
  const [succes, setSucces] = useState("");
  const [chargement, setChargement] = useState(true);

  useEffect(() => {
    const token = localStorage.getItem("token");
    if (!token) { navigate("/connexion"); return; }
    const stored = localStorage.getItem("user");
    if (stored) {
      const u = JSON.parse(stored);
      setUser(u);
      setNom(u.name || "");
      setChargement(false);
    } else {
      getMe().then((data) => {
        const u = data.user || data;
        setUser(u);
        setNom(u.name || "");
        localStorage.setItem("user", JSON.stringify(u));
      }).catch(() => navigate("/connexion"))
      .finally(() => setChargement(false));
    }
  }, [navigate]);

  const handleSave = async (e) => {
    e.preventDefault();
    try {
      await mettreAJourProfil({ name: nom });
      const updated = { ...user, name: nom };
      setUser(updated);
      localStorage.setItem("user", JSON.stringify(updated));
      setSucces("Profil mis à jour.");
      setTimeout(() => setSucces(""), 3000);
    } catch (_) {}
  };

  if (chargement) return (
    <div className="min-h-screen bg-slate-100 flex items-center justify-center">
      <p className="text-sm text-slate-400">Chargement...</p>
    </div>
  );

  if (!user) return null;

  return (
    <div className="flex min-h-screen bg-slate-100">
      <Sidebar role={user.role === "company" ? "recruteur" : user.role === "admin" ? "admin" : "etudiant"} />
      <main className="ml-16 flex-1 flex flex-col">
        <Topbar titre="Mon profil" />
        <div className="p-8 flex-1 max-w-lg">
          <div className="bg-white border border-slate-200 rounded-xl p-6">
            <div className="flex items-center gap-3 mb-6 pb-4 border-b border-slate-100">
              <div className="w-14 h-14 rounded-full bg-blue-100 flex items-center justify-center text-blue-700 font-bold text-lg">
                {(user.name || "").split(" ").map((n) => n[0]).join("").slice(0, 2).toUpperCase()}
              </div>
              <div>
                <p className="text-sm font-bold text-slate-900">{user.name}</p>
                <p className="text-xs text-slate-400 flex items-center gap-1"><HiEnvelope className="w-3 h-3" /> {user.email}</p>
              </div>
            </div>

            {succes && <div className="bg-green-50 border border-green-200 text-green-600 text-xs rounded-lg px-3 py-2 mb-4 flex items-center gap-1"><HiCheck className="w-4 h-4" /> {succes}</div>}

            <form onSubmit={handleSave}>
              <div className="mb-4">
                <label className="block text-xs font-medium text-slate-700 mb-1">Nom complet</label>
                <input type="text" value={nom} onChange={(e) => setNom(e.target.value)} className="w-full px-3 py-2.5 border border-slate-200 rounded-lg text-sm outline-none focus:border-blue-600" />
              </div>
              {user.filiere && (
                <div className="mb-4">
                  <label className="block text-xs font-medium text-slate-700 mb-1">Filière</label>
                  <p className="text-sm text-slate-600 flex items-center gap-1"><HiAcademicCap className="w-4 h-4 text-slate-400" /> {user.filiere}</p>
                </div>
              )}
              {user.niveau && (
                <div className="mb-4">
                  <label className="block text-xs font-medium text-slate-700 mb-1">Niveau</label>
                  <p className="text-sm text-slate-600">{user.niveau}</p>
                </div>
              )}
              {user.company_name && (
                <div className="mb-4">
                  <label className="block text-xs font-medium text-slate-700 mb-1">Entreprise</label>
                  <p className="text-sm text-slate-600">{user.company_name}</p>
                </div>
              )}
              {user.sector && (
                <div className="mb-4">
                  <label className="block text-xs font-medium text-slate-700 mb-1">Secteur</label>
                  <p className="text-sm text-slate-600">{user.sector}</p>
                </div>
              )}

              <button type="submit" className="w-full py-2.5 bg-blue-600 text-white font-semibold rounded-lg text-sm hover:bg-blue-700 transition">
                Enregistrer
              </button>
            </form>
          </div>
        </div>
      </main>
    </div>
  );
}

export default Profil;
