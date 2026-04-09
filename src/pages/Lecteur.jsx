import { useState } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import Topbar from '../components/Topbar';
import './Dashboard.css';
import './Lecteur.css';

const mockLecteur = {
  1: {
    coursTitre: 'Développement React',
    chapitres: [
      {
        id: 1,
        titre: "Qu'est-ce que React ?",
        duree: '12:30',
        done: true,
      },
      {
        id: 2,
        titre: 'Installation & setup',
        duree: '08:45',
        done: true,
      },
      {
        id: 3,
        titre: 'JSX & composants',
        duree: '15:20',
        done: false,
      },
      {
        id: 4,
        titre: 'Premier composant',
        duree: '10:10',
        done: false,
      },
      {
        id: 5,
        titre: 'Exercice pratique',
        duree: '20:00',
        done: false,
      },
    ],
  },
};

function Lecteur() {
  const { id } = useParams();
  const navigate = useNavigate();
  const cours = mockLecteur[id] || mockLecteur[1];

  const [activeLecon, setActiveLecon] = useState(0);
  const [notes, setNotes] = useState('');
  const [isPlaying, setIsPlaying] = useState(false);

  const lecon = cours.chapitres[activeLecon];
  const totalLecons = cours.chapitres.length;

  const handlePrev = () => {
    if (activeLecon > 0) setActiveLecon(activeLecon - 1);
  };

  const handleNext = () => {
    if (activeLecon < totalLecons - 1) setActiveLecon(activeLecon + 1);
  };

  return (
    <div className="dashboard-wrapper">
      <Topbar role="etudiant" />
      <div className="lecteur-body">

        {/* VIDEO + CONTENU */}
        <div className="lecteur-main">
          <div className="video-player">
            <div
              className="play-btn"
              onClick={() => setIsPlaying(!isPlaying)}
            >
              {isPlaying ? (
                <div className="pause-icon">
                  <span></span><span></span>
                </div>
              ) : (
                <div className="play-triangle"></div>
              )}
            </div>
            <div className="video-overlay-bottom">
              <span className="video-title">{lecon.titre}</span>
              <span className="video-time">14:32 / {lecon.duree}</span>
            </div>
          </div>

          {/* CONTROLS */}
          <div className="video-controls">
            <button
              className="vc-btn"
              onClick={handlePrev}
              disabled={activeLecon === 0}
            >
              ⏮
            </button>
            <button
              className="vc-play"
              onClick={() => setIsPlaying(!isPlaying)}
            >
              {isPlaying ? '⏸' : '▶'}
            </button>
            <button
              className="vc-btn"
              onClick={handleNext}
              disabled={activeLecon === totalLecons - 1}
            >
              ⏭
            </button>
            <div className="vc-bar">
              <div className="vc-fill"></div>
              <div className="vc-dot"></div>
            </div>
            <span className="vc-time">14:32 / {lecon.duree}</span>
            <span className="vc-speed">1x</span>
            <span className="vc-btn">⛶</span>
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