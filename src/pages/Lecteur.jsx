import { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import Topbar from '../components/Topbar';
import { matiereService } from '../services/matiereService';
import { enseignementService } from '../services/enseignementService';
import './Dashboard.css';
import './Lecteur.css';

const EMOJIS = ['⚛️', '🗄️', '🧠', '🌐', '🐍', '🔐', '📱', '🏗️', '📊', '🎯'];

function Lecteur() {
  const { id } = useParams();
  const navigate = useNavigate();
  const [loading, setLoading] = useState(true);
  const [activeLecon, setActiveLecon] = useState(0);
  const [notes, setNotes] = useState('');
  const [videoRef, setVideoRef] = useState(null);
  const [cours, setCours] = useState(null);

  useEffect(() => {
    fetchCours();
  }, [id]);

  // Données mockées par défaut
  const defaultMockData = {
    id: id,
    nom: `Cours ${id}`,
    professeur: { prenom: 'Enseignant', nom: 'Professeur' },
    emoji: EMOJIS[id % EMOJIS.length],
    chapitres: [
      {
        id: 1,
        titre: "Introduction au cours",
        duree: '12:30',
        done: false,
        videoUrl: 'https://www.youtube.com/watch?v=f0X1Tl8aHtA',
      },
      {
        id: 2,
        titre: 'Notions fondamentales',
        duree: '15:45',
        done: false,
        videoUrl: 'https://www.youtube.com/watch?v=f0X1Tl8aHtA',
      },
      {
        id: 3,
        titre: 'Exercices pratiques',
        duree: '20:15',
        done: false,
        videoUrl: 'https://www.youtube.com/watch?v=f0X1Tl8aHtA',
      },
      {
        id: 4,
        titre: 'Projet final',
        duree: '25:00',
        done: false,
        videoUrl: 'https://www.youtube.com/watch?v=f0X1Tl8aHtA',
      },
    ],
  };


  const fetchCours = async () => {
    try {
      setLoading(true);
      const data = await matiereService.getById(id);
      
      // Charger les chapitres/enseignements
      let chapitres = [];
      try {
        const enseignements = await enseignementService.getByMatiereId(id);
        chapitres = enseignements.map((e, idx) => ({
          id: e.id,
          titre: e.titre || `Chapitre ${idx + 1}`,
          duree: e.duree || 'N/A',
          done: false,
          videoUrl: e.videoUrl,
        }));
      } catch {
        // Si pas de chapitres, utiliser les mock data
        chapitres = defaultMockData.chapitres;
      }

      const enrichedData = {
        ...data,
        emoji: EMOJIS[data.id % EMOJIS.length],
        chapitres: chapitres.length > 0 ? chapitres : defaultMockData.chapitres,
      };
      
      setCours(enrichedData);
    } catch (err) {
      console.error('Erreur chargement cours:', err);
      // Utilise les données mockées en cas d'erreur
      setCours(defaultMockData);
    } finally {
      setLoading(false);
    }
  };

  if (loading) {
    return (
      <div className="dashboard-wrapper">
        <Topbar role="etudiant" />
        <div className="lecteur-body">
          <div style={{ textAlign: 'center', padding: '40px', color: 'var(--gray-400)' }}>
            ⏳ Chargement du lecteur...
          </div>
        </div>
      </div>
    );
  }

  if (!cours || !cours.chapitres || cours.chapitres.length === 0) {
    return (
      <div className="dashboard-wrapper">
        <Topbar role="etudiant" />
        <div className="lecteur-body">
          <div style={{ textAlign: 'center', padding: '40px', color: 'var(--gray-400)' }}>
            ⚠️ Impossible de charger le cours. Rechargez la page.
          </div>
        </div>
      </div>
    );
  }

  const lecon = cours.chapitres[activeLecon];
  const totalLecons = cours.chapitres.length;

  const handlePrev = () => {
    if (activeLecon > 0) setActiveLecon(activeLecon - 1);
  };

  const handleNext = () => {
    if (activeLecon < totalLecons - 1) setActiveLecon(activeLecon + 1);
  };

  // Fonction pour extraire l'ID YouTube d'une URL
  const extractYoutubeId = (url) => {
    const regex = /(?:youtube\.com\/watch\?v=|youtu\.be\/)([^&\n?#]+)/;
    const match = url.match(regex);
    return match ? match[1] : null;
  };

  return (
    <div className="dashboard-wrapper">
      <Topbar role="etudiant" />
      <div className="lecteur-body">

        {/* VIDEO + CONTENU */}
        <div className="lecteur-main">
          <div className="video-player" style={{ background: '#000', borderRadius: '8px', overflow: 'hidden' }}>
            {lecon.videoUrl ? (
              <iframe
                style={{
                  width: '100%',
                  height: '500px',
                  border: 'none',
                  borderRadius: '8px',
                }}
                src={`https://www.youtube.com/embed/${extractYoutubeId(lecon.videoUrl)}`}
                title={lecon.titre}
                frameBorder="0"
                allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
                allowFullScreen
              ></iframe>
            ) : (
              <div style={{
                width: '100%',
                height: '500px',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                background: '#000',
                color: '#fff',
              }}>
                📹 Vidéo non disponible
              </div>
            )}
          </div>

          {/* INFO LEÇON */}
          <div style={{ padding: '16px 0', borderBottom: '1px solid var(--gray-200)' }}>
            <h2 style={{ margin: '0 0 8px 0', color: 'var(--text-primary)' }}>{lecon.titre}</h2>
            <p style={{ margin: 0, color: 'var(--gray-400)', fontSize: '14px' }}>
              Chapitre {activeLecon + 1} sur {totalLecons} — Durée: {lecon.duree}
            </p>
          </div>

          {/* NAVIGATION LEÇONS */}
          <div style={{ display: 'flex', gap: '8px', padding: '16px 0', borderBottom: '1px solid var(--gray-200)' }}>
            <button
              className="btn-outline"
              onClick={handlePrev}
              disabled={activeLecon === 0}
              style={{ flex: 1 }}
            >
              ← Leçon précédente
            </button>
            <button
              className="btn-primary"
              onClick={handleNext}
              disabled={activeLecon === totalLecons - 1}
              style={{ flex: 1 }}
            >
              Leçon suivante →
            </button>
          </div>

          {/* RESSOURCES */}
          <div className="ressources-section">
            <h3>Ressources du chapitre</h3>
            <div className="ressources-btns">
              <button className="ressource-btn">
                <span>📄</span> Slides PDF
              </button>
              <button className="ressource-btn">
                <span>📎</span> Exercices
              </button>
              <button className="ressource-btn">
                <span>💻</span> Code source
              </button>
            </div>
          </div>

          {/* NOTES */}
          <div className="notes-section">
            <h3>Notes du cours</h3>
            <textarea
              className="notes-input"
              placeholder="Prenez vos notes ici..."
              value={notes}
              onChange={(e) => setNotes(e.target.value)}
            />
            {notes && (
              <button
                className="btn-primary-full"
                style={{ marginTop: '10px', maxWidth: '160px' }}
              >
                Sauvegarder
              </button>
            )}
          </div>
        </div>

        {/* SIDEBAR DROITE */}
        <div className="lecteur-sidebar">
          <div className="lecteur-sidebar-header">
            <div className="sidebar-label">Plan du chapitre</div>
            <div style={{ fontSize: '11px', color: 'var(--gray-400)' }}>
              {activeLecon + 1} / {totalLecons}
            </div>
          </div>

          <div className="lecons-list">
            {cours.chapitres.map((chap, index) => (
              <div
                key={chap.id}
                className={`lecon-item ${index === activeLecon ? 'active' : ''} ${chap.done ? 'done' : ''}`}
                onClick={() => setActiveLecon(index)}
              >
                <div className={`lecon-circle ${chap.done ? 'done' : ''} ${index === activeLecon ? 'active' : ''}`}>
                  {chap.done ? '✓' : index + 1}
                </div>
                <div className="lecon-info">
                  <div className="lecon-titre">{chap.titre}</div>
                  <div className="lecon-duree">{chap.duree}</div>
                </div>
              </div>
            ))}
          </div>

          <div className="lecteur-nav-btns">
            <button
              className="btn-outline-full"
              onClick={handlePrev}
              disabled={activeLecon === 0}
            >
              ← Leçon précédente
            </button>
            <button
              className="btn-primary-full"
              onClick={handleNext}
              disabled={activeLecon === totalLecons - 1}
            >
              Leçon suivante →
            </button>
          </div>

          <div style={{ marginTop: '16px' }}>
            <button
              className="back-btn"
              onClick={() => navigate(`/cours/${id}`)}
            >
              ← Retour au cours
            </button>
          </div>
        </div>

      </div>
    </div>
  );
}

export default Lecteur;