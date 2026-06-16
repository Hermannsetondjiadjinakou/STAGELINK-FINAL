import { BrowserRouter, Routes, Route, Navigate } from "react-router-dom";

function RedirectToDashboard() {
  const role = localStorage.getItem("role");
  if (role === "company") return <Navigate to="/dashboard-recruteur" replace />;
  if (role === "admin") return <Navigate to="/dashboard-admin" replace />;
  return <Navigate to="/dashboard-etudiant" replace />;
}

import LandingPage from "./pages/LandingPage";
import AuthPage from "./pages/AuthPage";
import DashboardEtudiant from "./pages/DashboardEtudiant";
import DashboardRecruteur from "./pages/DashboardRecruteur";
import DashboardAdmin from "./pages/DashboardAdmin";
import ListeOffres from "./pages/ListeOffres";
import DetailOffre from "./pages/DetailOffre";
import MesCandidatures from "./pages/MesCandidatures";
import Favoris from "./pages/Favoris";
import MesOffres from "./pages/MesOffres";
import CandidaturesRecues from "./pages/CandidaturesRecues";
import AdminEntreprises from "./pages/AdminEntreprises";
import AdminUtilisateurs from "./pages/AdminUtilisateurs";
import AdminOffres from "./pages/AdminOffres";
import Profil from "./pages/Profil";

function App() {
  return (
    <BrowserRouter>
      <Routes>
        <Route path="/" element={<LandingPage />} />
        <Route path="/connexion" element={<AuthPage />} />
        <Route path="/inscription" element={<AuthPage />} />
        <Route path="/dashboard-etudiant" element={<DashboardEtudiant />} />
        <Route path="/dashboard-recruteur" element={<DashboardRecruteur />} />
        <Route path="/dashboard-admin" element={<DashboardAdmin />} />
        <Route path="/offres" element={<ListeOffres />} />
        <Route path="/offres/:id" element={<DetailOffre />} />
        <Route path="/mes-candidatures" element={<MesCandidatures />} />
        <Route path="/favoris" element={<Favoris />} />
        <Route path="/mes-offres" element={<MesOffres />} />
        <Route path="/candidatures-recues" element={<CandidaturesRecues />} />
        <Route path="/profil" element={<Profil />} />
        <Route path="/profil-entreprise" element={<Profil />} />
        <Route path="/admin/entreprises" element={<AdminEntreprises />} />
        <Route path="/admin/utilisateurs" element={<AdminUtilisateurs />} />
        <Route path="/admin/offres" element={<AdminOffres />} />
        <Route path="/admin/candidatures" element={<Navigate to="/dashboard-admin" replace />} />
        <Route path="/parametres" element={<RedirectToDashboard />} />
      </Routes>
    </BrowserRouter>
  );
}

export default App;
