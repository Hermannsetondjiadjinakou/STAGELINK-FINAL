import { useState, useEffect, useRef } from "react";
import { useParams, useNavigate } from "react-router-dom";
import Sidebar from "../components/Sidebar";
import Topbar from "../components/Topbar";
import { getOffre, postuler, ajouterFavori, supprimerFavori, getFavoris } from "../api";
import {
  HiMapPin,
  HiClock,
  HiAcademicCap,
  HiBuildingOffice,
  HiBanknotes,
  HiCalendar,
  HiBookmark,
  HiCheckCircle,
  HiComputerDesktop,
  HiUser,
  HiDocumentText,
  HiExclamationTriangle,
  HiArrowLeft,
  HiShare,
} from "react-icons/hi2";

function DetailOffre() {
  const { id } = useParams();
  const navigate = useNavigate();
  const [offre, setOffre] = useState(null);
  const [chargementOffre, setChargementOffre] = useState(true);
  const [motivation, setMotivation] = useState("");
  const [fichierCv, setFichierCv] = useState(null);
  const [nomFichier, setNomFichier] = useState("Sélectionnez un CV");
  const [envoye, setEnvoye] = useState(false);
  const [envoiEnCours, setEnvoiEnCours] = useState(false);
  const [erreur, setErreur] = useState("");
  const [estFavori, setEstFavori] = useState(false);
  const fileInputRef = useRef(null);

  useEffect(() => {
    const load = async () => {
      try {
        const data = await getOffre(id);
        setOffre(data);
        const stored = localStorage.getItem("user");
        if (stored) {
          const user = JSON.parse(stored);
          if (user.cv_path) {
            setNomFichier("CV disponible");
          }
        }
        try {
          const favs = await getFavoris();
          if (Array.isArray(favs)) {
            setEstFavori(favs.some((f) => f.offer_id === parseInt(id)));
          }
        } catch (_) {}
      } catch (err) {
        setErreur("Impossible de charger l'offre.");
      } finally {
        setChargementOffre(false);
      }
    };
    load();
  }, [id]);

  const handlePostuler = async (e) => {
    e.preventDefault();
    setErreur("");
    setEnvoiEnCours(true);
    try {
      await postuler(offre.id, fichierCv, motivation);
      setEnvoye(true);
    } catch (err) {
      setErreur(err.message || "Erreur lors de l'envoi.");
    } finally {
      setEnvoiEnCours(false);
    }
  };

  const handleChangerCv = (e) => {
    const file = e.target.files[0];
    if (file) {
      setFichierCv(file);
      setNomFichier(file.name);
    }
  };

  const toggleFavori = async () => {
    try {
      if (estFavori) {
        await supprimerFavori(offre.id);
        setEstFavori(false);
      } else {
        await ajouterFavori(offre.id);
        setEstFavori(true);
      }
    } catch (_) {}
  };

  if (chargementOffre) {
    return (
      <div className="flex min-h-screen bg-slate-100">
        <Sidebar role="etudiant" />
        <main className="ml-16 flex-1 flex items-center justify-center">
          <p className="text-sm text-slate-400">Chargement...</p>
        </main>
      </div>
    );
  }

  if (!offre) {
    return (
      <div className="flex min-h-screen bg-slate-100">
        <Sidebar role="etudiant" />
        <main className="ml-16 flex-1 flex items-center justify-center">
          <p className="text-sm text-red-500">Offre introuvable.</p>
        </main>
      </div>
    );
  }

  const competences = Array.isArray(offre.competences) ? offre.competences : [];
  const missions = offre.missions ? offre.missions.split("\n").filter(Boolean) : [];
  const profil = offre.profile ? offre.profile.split("\n").filter(Boolean) : [];

  const estUrgent = offre.deadline && (() => {
    const parts = offre.deadline.split("/");
    if (parts.length !== 3) return false;
    const deadline = new Date(parts[2], parts[1] - 1, parts[0]);
    return deadline < new Date(Date.now() + 7 * 86400000);
  })();

  return (
    <div className="flex min-h-screen bg-slate-100">
      <Sidebar role="etudiant" />
      <main className="ml-16 flex-1 flex flex-col">
        <Topbar
          titre={offre.title}
          bouton={
            <button onClick={() => navigate("/offres")} className="text-sm text-slate-500 hover:text-blue-600 flex items-center gap-1">
              <HiArrowLeft className="w-4 h-4" /> Retour aux offres
            </button>
          }
        />
        <div className="p-8 flex-1">
          <div className="grid grid-cols-3 gap-6 items-start">
            <div className="col-span-2 space-y-4">
              <div className="bg-white border border-slate-200 rounded-xl p-6">
                <div className="flex items-start gap-4 mb-5">
                  <div className="w-14 h-14 rounded-xl bg-slate-100 border border-slate-200 flex items-center justify-center text-base font-bold text-slate-500 shrink-0">
                    {offre.company_name ? offre.company_name.slice(0, 2).toUpperCase() : "NA"}
                  </div>
                  <div className="flex-1">
                    <h1 className="text-xl font-bold text-slate-900 mb-1">{offre.title}</h1>
                    <p className="text-sm text-blue-600 font-medium">{offre.company_name}</p>
                  </div>
                  <div className="flex gap-2">
                    <button onClick={toggleFavori} className={`w-9 h-9 border border-slate-200 rounded-lg flex items-center justify-center transition ${estFavori ? "text-blue-600 bg-blue-50 border-blue-200" : "text-slate-400 hover:bg-slate-50"}`}>
                      <HiBookmark className="w-4 h-4" />
                    </button>
                    <button className="w-9 h-9 border border-slate-200 rounded-lg flex items-center justify-center text-slate-400 hover:bg-slate-50 transition">
                      <HiShare className="w-4 h-4" />
                    </button>
                  </div>
                </div>

                <div className="flex flex-wrap gap-2">
                  {offre.city && (
                    <span className="flex items-center gap-1.5 text-xs text-slate-600 bg-slate-50 border border-slate-200 px-3 py-1.5 rounded-lg">
                      <HiMapPin className="w-3.5 h-3.5" /> {offre.city}
                    </span>
                  )}
                  {offre.duration && (
                    <span className="flex items-center gap-1.5 text-xs text-slate-600 bg-slate-50 border border-slate-200 px-3 py-1.5 rounded-lg">
                      <HiClock className="w-3.5 h-3.5" /> {offre.duration} mois
                    </span>
                  )}
                  {offre.niveau && (
                    <span className="flex items-center gap-1.5 text-xs text-slate-600 bg-slate-50 border border-slate-200 px-3 py-1.5 rounded-lg">
                      <HiAcademicCap className="w-3.5 h-3.5" /> {offre.niveau}
                    </span>
                  )}
                  {offre.sector && (
                    <span className="flex items-center gap-1.5 text-xs text-slate-600 bg-slate-50 border border-slate-200 px-3 py-1.5 rounded-lg">
                      <HiBuildingOffice className="w-3.5 h-3.5" /> {offre.sector}
                    </span>
                  )}
                  {offre.salary && (
                    <span className="flex items-center gap-1.5 text-xs text-slate-600 bg-slate-50 border border-slate-200 px-3 py-1.5 rounded-lg">
                      <HiBanknotes className="w-3.5 h-3.5" /> {offre.salary}
                    </span>
                  )}
                  <span className={`flex items-center gap-1.5 text-xs px-3 py-1.5 rounded-lg border ${estUrgent ? "bg-orange-50 border-orange-200 text-orange-600" : "bg-slate-50 border-slate-200 text-slate-600"}`}>
                    <HiCalendar className="w-3.5 h-3.5" /> Expire le {offre.deadline || "N/A"}
                  </span>
                </div>
              </div>

              {offre.description && (
                <div className="bg-white border border-slate-200 rounded-xl p-6">
                  <h2 className="text-sm font-bold text-slate-900 mb-3 flex items-center gap-2">
                    <HiDocumentText className="w-4 h-4 text-blue-600" /> Description du poste
                  </h2>
                  <p className="text-sm text-slate-500 leading-relaxed whitespace-pre-line">{offre.description}</p>
                </div>
              )}

              {missions.length > 0 && (
                <div className="bg-white border border-slate-200 rounded-xl p-6">
                  <h2 className="text-sm font-bold text-slate-900 mb-3 flex items-center gap-2">
                    <HiCheckCircle className="w-4 h-4 text-blue-600" /> Missions
                  </h2>
                  <ul className="space-y-2.5">
                    {missions.map((m, i) => (
                      <li key={i} className="flex items-start gap-2.5 text-sm text-slate-500">
                        <div className="w-1.5 h-1.5 rounded-full bg-blue-600 mt-2 shrink-0" />
                        {m}
                      </li>
                    ))}
                  </ul>
                </div>
              )}

              {competences.length > 0 && (
                <div className="bg-white border border-slate-200 rounded-xl p-6">
                  <h2 className="text-sm font-bold text-slate-900 mb-3 flex items-center gap-2">
                    <HiComputerDesktop className="w-4 h-4 text-blue-600" /> Compétences requises
                  </h2>
                  <div className="flex flex-wrap gap-2">
                    {competences.map((c, i) => (
                      <span key={i} className="text-xs font-medium px-3 py-1.5 bg-blue-50 text-blue-700 border border-blue-200 rounded-full">
                        {c}
                      </span>
                    ))}
                  </div>
                </div>
              )}

              {profil.length > 0 && (
                <div className="bg-white border border-slate-200 rounded-xl p-6">
                  <h2 className="text-sm font-bold text-slate-900 mb-3 flex items-center gap-2">
                    <HiUser className="w-4 h-4 text-blue-600" /> Profil recherché
                  </h2>
                  <ul className="space-y-2.5">
                    {profil.map((p, i) => (
                      <li key={i} className="flex items-start gap-2.5 text-sm text-slate-500">
                        <div className="w-1.5 h-1.5 rounded-full bg-blue-600 mt-2 shrink-0" />
                        {p}
                      </li>
                    ))}
                  </ul>
                </div>
              )}
            </div>

            <div className="sticky top-20 space-y-4">
              <div className="bg-white border border-slate-200 rounded-xl overflow-hidden">
                <div className="bg-blue-600 p-5">
                  <p className="text-white font-bold text-base">Postuler à cette offre</p>
                  <p className="text-blue-200 text-xs mt-0.5">Candidature en moins de 2 minutes</p>
                </div>

                <div className="p-5">
                  {envoye ? (
                    <div className="text-center py-4">
                      <HiCheckCircle className="w-10 h-10 text-green-500 mx-auto mb-3" />
                      <p className="text-sm font-semibold text-slate-800 mb-1">Candidature envoyée !</p>
                      <p className="text-xs text-slate-400">Vous recevrez un e-mail de confirmation.</p>
                    </div>
                  ) : (
                    <form onSubmit={handlePostuler}>
                      {estUrgent && (
                        <div className="bg-orange-50 border border-orange-200 rounded-lg p-3 flex items-center gap-2 mb-4 text-xs text-orange-600">
                          <HiExclamationTriangle className="w-4 h-4 shrink-0" />
                          Offre expire bientôt
                        </div>
                      )}

                      {erreur && (
                        <div className="bg-red-50 border border-red-200 text-red-600 text-xs rounded-lg px-3 py-2.5 mb-4">
                          {erreur}
                        </div>
                      )}

                      <input type="file" accept=".pdf" ref={fileInputRef} onChange={handleChangerCv} className="hidden" />
                      <div className="bg-slate-50 border border-slate-200 rounded-lg p-3 flex items-center gap-2 mb-4">
                        <HiDocumentText className="w-5 h-5 text-blue-600 shrink-0" />
                        <div className="flex-1">
                          <p className="text-xs font-medium text-slate-700">{nomFichier}</p>
                          <p className="text-xs text-slate-400">
                            {fichierCv ? "CV sélectionné" : "Votre CV actuel sera utilisé"}
                          </p>
                        </div>
                        <button type="button" onClick={() => fileInputRef.current?.click()} className="text-xs text-blue-600 font-medium">
                          {fichierCv ? "Modifier" : "Choisir"}
                        </button>
                      </div>

                      <div className="mb-4">
                        <label className="block text-xs font-medium text-slate-700 mb-1">
                          Lettre de motivation <span className="text-slate-400 font-normal">(max 1000 caractères)</span>
                        </label>
                        <textarea
                          rows={5}
                          placeholder="Expliquez en quelques lignes votre motivation..."
                          value={motivation}
                          onChange={(e) => setMotivation(e.target.value)}
                          maxLength={1000}
                          className="w-full px-3 py-2.5 border border-slate-200 rounded-lg text-sm outline-none focus:border-blue-600 focus:ring-2 focus:ring-blue-50 resize-none font-sans"
                        />
                        <p className="text-right text-xs text-slate-400 mt-1">{motivation.length}/1000</p>
                      </div>

                      <button
                        type="submit"
                        disabled={envoiEnCours}
                        className="w-full py-3 bg-blue-600 text-white font-semibold rounded-lg text-sm hover:bg-blue-700 transition disabled:opacity-60"
                      >
                        {envoiEnCours ? "Envoi en cours..." : "Envoyer ma candidature"}
                      </button>
                    </form>
                  )}
                </div>
              </div>

              <div className="bg-white border border-slate-200 rounded-xl p-5">
                <div className="flex items-center gap-3 mb-4 pb-4 border-b border-slate-100">
                  <div className="w-10 h-10 rounded-xl bg-slate-100 flex items-center justify-center text-sm font-bold text-slate-500 shrink-0">
                    {offre.company_name ? offre.company_name.slice(0, 2).toUpperCase() : "NA"}
                  </div>
                  <div>
                    <p className="text-sm font-bold text-slate-900">{offre.company_name}</p>
                    <p className="text-xs text-slate-400">{offre.sector}</p>
                  </div>
                </div>
                <div className="space-y-2.5 text-xs text-slate-500">
                  {offre.city && <p className="flex items-center gap-2"><HiMapPin className="w-3.5 h-3.5 text-slate-400" /> {offre.city}, Bénin</p>}
                </div>
              </div>
            </div>
          </div>
        </div>
      </main>
    </div>
  );
}

export default DetailOffre;
