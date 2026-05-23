import { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import Topbar from '../components/Topbar';
import Sidebar from '../components/Sidebar';
import { devoirService } from '../services/devoirService';
import { soumissionService } from '../services/soumissionService';
import { etudiantService } from '../services/etudiantService';
import api from '../services/api';
import './Dashboard.css';
import './SoumissionDevoir.css';

function SoumissionDevoir() {
  const { id } = useParams();
  const navigate = useNavigate();

  const user = JSON.parse(localStorage.getItem('user') || '{}');

  const [devoir, setDevoir] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  const [githubLink, setGithubLink] = useState('');
  const [commentaire, setCommentaire] = useState('');
  const [fichier, setFichier] = useState(null);
  const [submitted, setSubmitted] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [submitError, setSubmitError] = useState('');
  const [dragOver, setDragOver] = useState(false);

  // Récupérer l'étudiant lié au user connecté
  const [etudiantId, setEtudiantId] = useState(null);

  useEffect(() => {
    fetchDevoir();
    fetchEtudiant();
  }, [id]);

  const fetchDevoir = async () => {
    try {
      setLoading(true);
      const data = await devoirService.getById(id);
      setDevoir(data);
    } catch {
      setError('Impossible de charger ce devoir.');
    } finally {
      setLoading(false);
    }
  };

  const fetchEtudiant = async () => {
    try {
      const response = await api.get('/etudiants');
      let etudiant = response.data.find(e => e.user_id === user.id);

      // Si aucun profil étudiant n'existe, le créer automatiquement
      if (!etudiant) {
        try {
          const newEtudiant = await etudiantService.create({
            user_id: user.id,
            prenom: user.prenom || '',
            nom: user.nom || '',
            numero_etudiant: user.numero_etudiant || `STU${user.id}`,
          });
          etudiant = newEtudiant;
        } catch (err) {
          console.error('Erreur création profil étudiant:', err);
        }
      }

      if (etudiant) {
        setEtudiantId(etudiant.id);
      }
    } catch (err) {
      console.error('Erreur chargement étudiant:', err);
    }
  };

  const handleFileChange = (e) => {
    setFichier(e.target.files[0] || null);
  };

  const handleDrop = (e) => {
    e.preventDefault();
    setDragOver(false);
    setFichier(e.dataTransfer.files[0] || null);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!etudiantId) {
      setSubmitError('Votre profil étudiant est introuvable. Contactez l\'administration.');
      return;
    }

    setSubmitting(true);
    setSubmitError('');

    try {
      const formData = new FormData();
      formData.append('devoir_id', id);
      formData.append('etudiant_id', etudiantId);
      if (githubLink) formData.append('lien_github', githubLink);
      if (fichier) formData.append('fichier', fichier);
      if (commentaire) formData.append('commentaire', commentaire);

      await soumissionService.soumettre(formData);
      setSubmitted(true);
    } catch (err) {
      if (err.response?.status === 409) {
        setSubmitError('Vous avez déjà soumis ce devoir.');
      } else {
        setSubmitError(err.response?.data?.message || 'Une erreur est survenue.');
      }
    } finally {
      setSubmitting(false);
    }
  };

  const formatFileSize = (bytes) => {
    if (bytes < 1024) return bytes + ' B';
    if (bytes < 1024 * 1024) return (bytes / 1024).toFixed(1) + ' KB';
    return (bytes / (1024 * 1024)).toFixed(1) + ' MB';
  };

  // SUCCÈS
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
              <p>Votre devoir <strong>{devoir?.titre}</strong> a bien été envoyé.</p>
              <p style={{ marginTop: '6px' }}>Votre enseignant le corrigera prochainement.</p>
              <div className="success-actions">
                <button className="btn-outline" onClick={() => navigate('/dashboard/student')}>
                  Retour au tableau de bord
                </button>
              </div>
            </div>
          </main>
        </div>
      </div>
    );
  }

  // LOADING
  if (loading) {
    return (
      <div className="dashboard-wrapper">
        <Topbar role="etudiant" />
        <div className="dashboard-body">
          <Sidebar role="etudiant" />
          <main className="main-content">
            <div className="empty-state"><p>Chargement du devoir...</p></div>
          </main>
        </div>
      </div>
    );
  }

  // ERREUR
  if (error || !devoir) {
    return (
      <div className="dashboard-wrapper">
        <Topbar role="etudiant" />
        <div className="dashboard-body">
          <Sidebar role="etudiant" />
          <main className="main-content">
            <div className="empty-state">
              <p style={{ color: '#f09595' }}>{error || 'Devoir introuvable.'}</p>
              <button className="btn-outline" style={{ marginTop: '12px' }} onClick={() => navigate('/dashboard/student')}>
                Retour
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

          <button className="back-btn" onClick={() => navigate('/dashboard/student')}>
            ← Retour au tableau de bord
          </button>

          <div className="devoir-layout">
            <div className="devoir-form-section">
              <h1 className="section-title">{devoir.titre || 'Devoir'}</h1>
              <p className="section-sub">
                {devoir.matiere?.nom} · Date limite : {devoir.date}
              </p>

              <div className="instructions-box">
                <div className="instructions-header">
                  <span>📋</span>
                  <strong>Instructions</strong>
                </div>
                <p>Soumettez votre travail via un lien GitHub ou un fichier (PDF, ZIP, RAR).</p>
              </div>

              {submitError && (
                <div style={{ background: 'rgba(240,149,149,0.1)', border: '1px solid #f09595', borderRadius: '8px', padding: '10px 14px', color: '#f09595', fontSize: '13px', marginBottom: '16px' }}>
                  {submitError}
                </div>
              )}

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

                {/* UPLOAD FICHIER */}
                <div className="form-group">
                  <label>Déposer un fichier</label>
                  <div
                    className={`dropzone ${dragOver ? 'dragover' : ''}`}
                    onDragOver={(e) => { e.preventDefault(); setDragOver(true); }}
                    onDragLeave={() => setDragOver(false)}
                    onDrop={handleDrop}
                  >
                    <div className="dropzone-icon">📁</div>
                    <p className="dropzone-text">Glissez-déposez votre fichier ici</p>
                    <p className="dropzone-hint">PDF, ZIP, RAR — max 20 Mo</p>
                    <label className="btn-outline btn-sm upload-label">
                      Parcourir
                      <input
                        type="file"
                        onChange={handleFileChange}
                        style={{ display: 'none' }}
                        accept=".pdf,.zip,.rar,.doc,.docx"
                      />
                    </label>
                  </div>

                  {fichier && (
                    <div className="fichiers-list">
                      <div className="fichier-item">
                        <span className="fichier-icon">📄</span>
                        <div className="fichier-info">
                          <div className="fichier-name">{fichier.name}</div>
                          <div className="fichier-size">{formatFileSize(fichier.size)}</div>
                        </div>
                        <button type="button" className="fichier-remove" onClick={() => setFichier(null)}>✕</button>
                      </div>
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
                  disabled={submitting || (!githubLink && !fichier)}
                >
                  {submitting ? 'Envoi en cours...' : 'Soumettre le devoir'}
                </button>

                {!githubLink && !fichier && (
                  <p className="submit-hint">Ajoutez un lien GitHub ou un fichier pour soumettre.</p>
                )}
              </form>
            </div>

            {/* SIDEBAR INFO */}
            <div className="devoir-info-sidebar">
              <div className="info-card">
                <h3>Informations</h3>
                <div className="info-row">
                  <span className="info-label">Matière</span>
                  <span className="info-value">{devoir.matiere?.nom || '—'}</span>
                </div>
                <div className="info-row">
                  <span className="info-label">Type</span>
                  <span className="info-value">{devoir.type?.nom || '—'}</span>
                </div>
                <div className="info-row">
                  <span className="info-label">Semestre</span>
                  <span className="info-value">{devoir.semestre?.nom || '—'}</span>
                </div>
                <div className="info-row">
                  <span className="info-label">Date limite</span>
                  <span className="info-value" style={{ color: 'var(--amber-200)' }}>{devoir.date}</span>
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