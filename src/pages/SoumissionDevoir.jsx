import { useState } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import Topbar from '../components/Topbar';
import Sidebar from '../components/Sidebar';
import './Dashboard.css';
import './SoumissionDevoir.css';

const mockDevoirs = {
  1: {
    id: 1,
    titre: 'TP React — Composants',
    cours: 'Développement React',
    enseignant: 'M. Baba TOP',
    dateLimite: '10 Avr 2026 à 23h59',
    instructions: "Créez une application React avec au moins 3 composants réutilisables. Documentez votre code avec des commentaires. Pushez sur GitHub et soumettez le lien ici.",
    points: 20,
  },
  2: {
    id: 2,
    titre: 'Modèle entité-relation',
    cours: 'Base de données SQL',
    enseignant: 'Mme. Ndiaye',
    dateLimite: '14 Avr 2026 à 23h59',
    instructions: "Concevez un modèle entité-relation pour un système de gestion de bibliothèque. Incluez au moins 5 entités avec leurs attributs et relations.",
    points: 20,
  },
};

function SoumissionDevoir() {
  const { id } = useParams();
  const navigate = useNavigate();
  const devoir = mockDevoirs[id] || mockDevoirs[1];

  const [githubLink, setGithubLink] = useState('');
  const [commentaire, setCommentaire] = useState('');
  const [fichiers, setFichiers] = useState([]);
  const [submitted, setSubmitted] = useState(false);
  const [loading, setLoading] = useState(false);
  const [dragOver, setDragOver] = useState(false);

  const handleFileChange = (e) => {
    const newFiles = Array.from(e.target.files);
    setFichiers([...fichiers, ...newFiles]);
  };

  const handleDrop = (e) => {
    e.preventDefault();
    setDragOver(false);
    const newFiles = Array.from(e.dataTransfer.files);
    setFichiers([...fichiers, ...newFiles]);
  };

  const handleRemoveFile = (index) => {
    setFichiers(fichiers.filter((_, i) => i !== index));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    setTimeout(() => {
      setLoading(false);
      setSubmitted(true);
    }, 1500);
  };

  const formatFileSize = (bytes) => {
    if (bytes < 1024) return bytes + ' B';
    if (bytes < 1024 * 1024) return (bytes / 1024).toFixed(1) + ' KB';
    return (bytes / (1024 * 1024)).toFixed(1) + ' MB';
  };

  if (submitted) {
    return (
      <div className="dashboard-wrapper">
        <Topbar role="etudiant" />
        <div className="dashboard-body">
          <Sidebar role="etudiant" />
          <main className="main-content">
            <div className="submit-success">
              <div className="success-icon">✓</div>
              <h1>Devoir soumis avec succès !</h1>
              <p>Votre devoir <strong>{devoir.titre}</strong> a bien été envoyé.</p>
              <p style={{ marginTop: '6px' }}>
                Votre enseignant <strong>{devoir.enseignant}</strong> le corrigera prochainement.
              </p>
              <div className="success-actions">
                <button
                  className="btn-outline"
                  onClick={() => navigate('/dashboard/student')}
                >
                  Retour au tableau de bord
                </button>
                <button
                  className="btn-primary"
                  onClick={() => {
                    setSubmitted(false);
                    setGithubLink('');
                    setCommentaire('');
                    setFichiers([]);
                  }}
                >
                  Soumettre un autre devoir
                </button>
              </div>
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

          <button className="back-btn" onClick={() => navigate('/dashboard/student')}>
            ← Retour au tableau de bord
          </button>

          <div className="devoir-layout">
            <div className="devoir-form-section">
              <h1 className="section-title">{devoir.titre}</h1>
              <p className="section-sub">
                {devoir.cours} · Rendu le {devoir.dateLimite}
              </p>

              {/* INSTRUCTIONS */}
              <div className="instructions-box">
                <div className="instructions-header">
                  <span>📋</span>
                  <strong>Instructions</strong>
                </div>
                <p>{devoir.instructions}</p>
              </div>

              <form onSubmit={handleSubmit}>
                {/* LIEN GITHUB */}
                <div className="form-group">
                  <label>Lien GitHub du projet</label>
                  <input
                    type="url"
                    value={githubLink}
                    onChange={(e) => setGithubLink(e.target.value)}
                    placeholder="https://github.com/votre-repo/projet"
                    className="devoir-input"
                  />
                </div>

                {/* UPLOAD FICHIERS */}
                <div className="form-group">
                  <label>Déposer les fichiers</label>
                  <div
                    className={`dropzone ${dragOver ? 'dragover' : ''}`}
                    onDragOver={(e) => { e.preventDefault(); setDragOver(true); }}
                    onDragLeave={() => setDragOver(false)}
                    onDrop={handleDrop}
                  >
                    <div className="dropzone-icon">📁</div>
                    <p className="dropzone-text">
                      Glissez-déposez vos fichiers ici
                    </p>
                    <p className="dropzone-hint">
                      PDF, ZIP, RAR — max 20 Mo
                    </p>
                    <label className="btn-outline btn-sm upload-label">
                      Parcourir les fichiers
                      <input
                        type="file"
                        multiple
                        onChange={handleFileChange}
                        style={{ display: 'none' }}
                        accept=".pdf,.zip,.rar,.doc,.docx"
                      />
                    </label>
                  </div>

                  {/* LISTE FICHIERS */}
                  {fichiers.length > 0 && (
                    <div className="fichiers-list">
                      {fichiers.map((file, index) => (
                        <div className="fichier-item" key={index}>
                          <span className="fichier-icon">📄</span>
                          <div className="fichier-info">
                            <div className="fichier-name">{file.name}</div>
                            <div className="fichier-size">
                              {formatFileSize(file.size)}
                            </div>
                          </div>
                          <button
                            type="button"
                            className="fichier-remove"
                            onClick={() => handleRemoveFile(index)}
                          >
                            ✕
                          </button>
                        </div>
                      ))}
                    </div>
                  )}
                </div>

                {/* COMMENTAIRE */}
                <div className="form-group">
                  <label>Commentaires (optionnel)</label>
                  <textarea
                    value={commentaire}
                    onChange={(e) => setCommentaire(e.target.value)}
                    placeholder="Ajoutez un message à votre enseignant..."
                    className="devoir-textarea"
                  />
                </div>

                <button
                  type="submit"
                  className="btn-primary-full"
                  disabled={loading || (!githubLink && fichiers.length === 0)}
                >
                  {loading ? 'Envoi en cours...' : 'Soumettre le devoir'}
                </button>

                {!githubLink && fichiers.length === 0 && (
                  <p className="submit-hint">
                    Ajoutez un lien GitHub ou un fichier pour soumettre.
                  </p>
                )}
              </form>
            </div>

            {/* SIDEBAR INFO */}
            <div className="devoir-info-sidebar">
              <div className="info-card">
                <h3>Informations</h3>
                <div className="info-row">
                  <span className="info-label">Cours</span>
                  <span className="info-value">{devoir.cours}</span>
                </div>
                <div className="info-row">
                  <span className="info-label">Enseignant</span>
                  <span className="info-value">{devoir.enseignant}</span>
                </div>
                <div className="info-row">
                  <span className="info-label">Date limite</span>
                  <span className="info-value" style={{ color: 'var(--amber-200)' }}>
                    {devoir.dateLimite}
                  </span>
                </div>
                <div className="info-row">
                  <span className="info-label">Points</span>
                  <span className="info-value">{devoir.points} pts</span>
                </div>
              </div>

              <div className="info-card" style={{ marginTop: '12px' }}>
                <h3>Formats acceptés</h3>
                <div style={{ display: 'flex', gap: '6px', flexWrap: 'wrap', marginTop: '10px' }}>
                  {['PDF', 'ZIP', 'RAR', 'DOC', 'DOCX'].map((fmt) => (
                    <span key={fmt} className="tag green">{fmt}</span>
                  ))}
                </div>
              </div>
            </div>
          </div>

        </main>
      </div>
    </div>
  );
}

export default SoumissionDevoir;