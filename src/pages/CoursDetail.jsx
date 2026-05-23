import { useParams, useNavigate } from 'react-router-dom';
import { useState, useEffect } from 'react';
import Topbar from '../components/Topbar';
import Sidebar from '../components/Sidebar';
import { matiereService } from '../services/matiereService';
import './Dashboard.css';
import './CoursDetail.css';

const EMOJIS = ['⚛️', '🗄️', '🧠', '🌐', '🐍', '🔐', '📱', '🏗️', '📊', '🎯'];
const COLORS = ['green', 'amber', 'purple', 'teal', 'red'];

function CoursDetail() {
  const { id } = useParams();
  const navigate = useNavigate();
  const [cours, setCours] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    fetchCours();
  }, [id]);

  const fetchCours = async () => {
    try {
      setLoading(true);
      setError(null);
      const data = await matiereService.getById(id);
      
      // Enrichir les données avec des infos par défaut si manquantes
      const enrichedData = {
        ...data,
        emoji: EMOJIS[data.id % EMOJIS.length],
        color: COLORS[data.id % COLORS.length],
        description: data.description || "Descriptions du cours non disponible.",
        etudiants: data.enseignements?.length || 0,
        duree: "À déterminer",
        progression: 0,
        chapitres: data.enseignements?.map((e, idx) => ({
          id: e.id,
          titre: e.titre || `Chapitre ${idx + 1}`,
          lecons: 3,
          done: false,
        })) || [],
        stats: {
          chapitres: data.enseignements?.length || 0,
          videos: 0,
          quiz: 0,
        },
      };
      
      setCours(enrichedData);
    } catch (err) {
      console.error('Erreur chargement cours:', err);
      setError('Impossible de charger ce cours.');
    } finally {
      setLoading(false);
    }
  };

  if (loading) {
    return (
      <div className="dashboard-wrapper">
        <Topbar role="etudiant" />
        <div className="dashboard-body">
          <Sidebar role="etudiant" />
          <main className="main-content">
            <div className="empty-state">
              <div style={{ fontSize: '40px', marginBottom: '12px' }}>⏳</div>
              <p>Chargement du cours...</p>
            </div>
          </main>
        </div>
      </div>
    );
  }

  if (error || !cours) {
    return (
      <div className="dashboard-wrapper">
        <Topbar role="etudiant" />
        <div className="dashboard-body">
          <Sidebar role="etudiant" />
          <main className="main-content">
            <div className="empty-state">
              <div style={{ fontSize: '40px', marginBottom: '12px' }}>😕</div>
              <p>{error || 'Cours introuvable.'}</p>
              <button
                className="btn-outline"
                style={{ marginTop: '16px' }}
                onClick={() => navigate('/dashboard/student/cours')}
              >
                Retour à mes cours
              </button>
            </div>
          </main>
        </div>
      </div>
    );
  }

  return (
    <div className="dashboard-wrapper">
      <Topbar role="etudiant" />
      <div className="dashboard-body">
        <Sidebar role="etudiant" />
        <main className="main-content">

          <button
            className="back-btn"
            onClick={() => navigate('/dashboard/student/cours')}
          >
            ← Retour à mes cours
          </button>

          <div className="cours-detail-header">
            <div className={`cours-detail-thumb ${cours.color}`}>
              {cours.emoji}
            </div>
            <div className="cours-detail-info">
              <div style={{ display: 'flex', gap: '8px', marginBottom: '10px' }}>
                <span className={`tag ${cours.color}`}>Matière</span>
                <span className="tag amber">{cours.etudiants} étudiants</span>
              </div>
              <h1>{cours.nom}</h1>
              <p className="cours-detail-teacher">
                Prof: {cours.professeur?.prenom} {cours.professeur?.nom}
              </p>
            </div>
          </div>

          <div className="cours-detail-body">
            <div className="cours-detail-left">

              <div className="detail-section">
                <h2>À propos de ce cours</h2>
                <p>{cours.description}</p>
              </div>

              <div className="detail-stats">
                <div className="stat-card">
                  <div className="stat-label">Chapitres</div>
                  <div className="stat-value green">{cours.stats.chapitres}</div>
                </div>
                <div className="stat-card">
                  <div className="stat-label">Vidéos</div>
                  <div className="stat-value amber">{cours.stats.videos}</div>
                </div>
                <div className="stat-card">
                  <div className="stat-label">Quiz</div>
                  <div className="stat-value purple">{cours.stats.quiz}</div>
                </div>
                <div className="stat-card">
                  <div className="stat-label">Durée totale</div>
                  <div className="stat-value green">{cours.duree}</div>
                </div>
              </div>

              <div className="detail-section">
                <h2>Chapitres du cours</h2>
                <div className="chapitres-list">
                  {cours.chapitres.map((chap) => (
                    <div className="chapitre-item" key={chap.id}>
                      <div className={`chap-circle ${chap.done ? 'done' : ''}`}>
                        {chap.done ? '✓' : chap.id}
                      </div>
                      <div className="chap-info">
                        <div className="chap-titre">{chap.titre}</div>
                        <div className="chap-lecons">{chap.lecons} leçons</div>
                      </div>
                      {chap.done && <span className="tag green" style={{ marginLeft: 'auto' }}>Complété</span>}
                    </div>
                  ))}
                </div>
              </div>

            </div>

            <div className="cours-detail-right">
              <div className="detail-card">
                <div className="stat-label" style={{ marginBottom: '6px' }}>Votre progression</div>
                <div className="stat-value green" style={{ fontSize: '28px', marginBottom: '8px' }}>
                  {cours.progression}%
                </div>
                <div className="progress-bar" style={{ marginTop: 0, marginBottom: '16px' }}>
                  <div
                    className="progress-fill green"
                    style={{ width: `${cours.progression}%` }}
                  ></div>
                </div>
                <button
                  className="btn-primary-full"
                  onClick={() => navigate(`/cours/${cours.id}/lecteur`)}
                >
                  Continuer le cours
                </button>
                <button className="btn-outline-full" style={{ marginTop: '10px' }}>
                  Télécharger les ressources
                </button>
              </div>
            </div>
          </div>

        </main>
      </div>
    </div>
  );
}

export default CoursDetail;