import { useParams, useNavigate } from 'react-router-dom';
import Topbar from '../components/Topbar';
import Sidebar from '../components/Sidebar';
import './Dashboard.css';
import './CoursDetail.css';

const mockCours = {
  1: {
    id: 1,
    titre: 'Développement React',
    enseignant: 'M. Baba TOP',
    emoji: '⚛️',
    color: 'green',
    categorie: 'Web',
    etudiants: 32,
    duree: '18h',
    description: "Ce cours couvre le développement front-end avec React.js, depuis les bases des composants jusqu'aux projets avancés. Vous apprendrez à construire des interfaces modernes, interactives et performantes.",
    progression: 80,
    chapitres: [
      { id: 1, titre: 'Introduction à React', lecons: 3, done: true },
      { id: 2, titre: 'Composants & Props', lecons: 5, done: true },
      { id: 3, titre: 'State & Hooks', lecons: 4, done: false },
      { id: 4, titre: 'Routing', lecons: 3, done: false },
      { id: 5, titre: 'API & Fetch', lecons: 4, done: false },
      { id: 6, titre: 'Projet final', lecons: 2, done: false },
    ],
    stats: { chapitres: 6, videos: 24, quiz: 6 },
  },
  2: {
    id: 2,
    titre: 'Bases de données avancées',
    enseignant: 'Mme. Ndiaye',
    emoji: '🗄️',
    color: 'amber',
    categorie: 'BDD',
    etudiants: 28,
    duree: '14h',
    description: "Ce cours couvre les bases de données relationnelles et non relationnelles, la conception de schémas, les requêtes avancées SQL et l'optimisation des performances.",
    progression: 55,
    chapitres: [
      { id: 1, titre: 'Modèle relationnel', lecons: 4, done: true },
      { id: 2, titre: 'SQL avancé', lecons: 5, done: false },
      { id: 3, titre: 'Optimisation', lecons: 3, done: false },
    ],
    stats: { chapitres: 3, videos: 12, quiz: 3 },
  },
};

function CoursDetail() {
  const { id } = useParams();
  const navigate = useNavigate();
  const cours = mockCours[id];

  if (!cours) {
    return (
      <div className="dashboard-wrapper">
        <Topbar role="etudiant" />
        <div className="dashboard-body">
          <Sidebar role="etudiant" />
          <main className="main-content">
            <div className="empty-state">
              <div style={{ fontSize: '40px', marginBottom: '12px' }}>😕</div>
              <p>Cours introuvable.</p>
              <button
                className="btn-outline"
                style={{ marginTop: '16px' }}
                onClick={() => navigate('/catalogue')}
              >
                Retour au catalogue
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
            onClick={() => navigate('/catalogue')}
          >
            ← Retour au catalogue
          </button>

          <div className="cours-detail-header">
            <div className={`cours-detail-thumb ${cours.color}`}>
              {cours.emoji}
            </div>
            <div className="cours-detail-info">
              <div style={{ display: 'flex', gap: '8px', marginBottom: '10px' }}>
                <span className={`tag ${cours.color}`}>{cours.categorie}</span>
                <span className="tag amber">{cours.etudiants} étudiants</span>
              </div>
              <h1>{cours.titre}</h1>
              <p className="cours-detail-teacher">{cours.enseignant}</p>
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