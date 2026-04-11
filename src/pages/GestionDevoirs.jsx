import { useState, useEffect } from 'react';
import Topbar from '../components/Topbar';
import Sidebar from '../components/Sidebar';
import { soumissionService } from '../services/soumissionService';
import './Dashboard.css';
import './GestionDevoirs.css';

function GestionDevoirs() {
  const user = JSON.parse(localStorage.getItem('user') || '{}');

  const [soumissions, setSoumissions] = useState([]);
  const [loading, setLoading] = useState(true);
  const [filtreStatut, setFiltreStatut] = useState('tous');
  const [filtreCours, setFiltreCours] = useState('tous');
  const [modalSoumission, setModalSoumission] = useState(null);
  const [noteInput, setNoteInput] = useState('');
  const [feedback, setFeedback] = useState('');
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    fetchSoumissions();
  }, []);

  const fetchSoumissions = async () => {
    try {
      setLoading(true);
      const data = await soumissionService.getAll({ professeur_id: user.id });
      setSoumissions(data);
    } catch (err) {
      console.error('Erreur chargement soumissions:', err);
    } finally {
      setLoading(false);
    }
  };

  const aCorrigerCount = soumissions.filter(s => s.statut === 'soumis').length;

  // Liste des cours uniques pour le filtre
  const coursUniques = [...new Set(soumissions.map(s => s.devoir?.matiere?.nom).filter(Boolean))];

  const filtered = soumissions.filter(s => {
    const matchStatut = filtreStatut === 'tous' || s.statut === filtreStatut;
    const matchCours = filtreCours === 'tous' || s.devoir?.matiere?.nom === filtreCours;
    return matchStatut && matchCours;
  });

  const calculerMoyenne = () => {
    const corriges = soumissions.filter(s => s.note !== null);
    if (corriges.length === 0) return 'N/A';
    return (corriges.reduce((a, s) => a + s.note, 0) / corriges.length).toFixed(1);
  };

  const ouvrirModal = (s) => {
    setModalSoumission(s);
    setNoteInput(s.note !== null && s.note !== undefined ? s.note.toString() : '');
    setFeedback(s.feedback || '');
  };

  const handleCorriger = async () => {
    const note = parseFloat(noteInput);
    if (isNaN(note) || note < 0 || note > 20) return;

    setSaving(true);
    try {
      const updated = await soumissionService.corriger(modalSoumission.id, { note, feedback });
      setSoumissions(soumissions.map(s => s.id === updated.id ? updated : s));
      setModalSoumission(null);
    } catch (err) {
      console.error('Erreur correction:', err);
    } finally {
      setSaving(false);
    }
  };

  const getInitiales = (s) => {
    const prenom = s.etudiant?.prenom || '';
    const nom = s.etudiant?.nom || '';
    return `${prenom[0] || ''}${nom[0] || ''}`.toUpperCase();
  };

  const formatDate = (dateStr) => {
    if (!dateStr) return '—';
    return new Date(dateStr).toLocaleDateString('fr-FR', { day: 'numeric', month: 'short', year: 'numeric' });
  };

  return (
    <div className="dashboard-wrapper">
      <Topbar role="enseignant" />
      <div className="dashboard-body">
        <Sidebar role="enseignant" />
        <main className="main-content">

          <div className="main-header">
            <div>
              <h1>Gestion des devoirs</h1>
              <p>{aCorrigerCount} soumission(s) en attente de correction</p>
            </div>
            <button className="btn-outline btn-sm" onClick={fetchSoumissions}>
              🔄 Actualiser
            </button>
          </div>

          {/* STATS */}
          <div className="stats-grid" style={{ gridTemplateColumns: 'repeat(4, 1fr)', marginBottom: '20px' }}>
            <div className="stat-card">
              <div className="stat-label">Total soumissions</div>
              <div className="stat-value green">{soumissions.length}</div>
            </div>
            <div className="stat-card">
              <div className="stat-label">À corriger</div>
              <div className="stat-value" style={{ color: '#f09595' }}>{aCorrigerCount}</div>
            </div>
            <div className="stat-card">
              <div className="stat-label">Corrigés</div>
              <div className="stat-value amber">{soumissions.filter(s => s.statut === 'corrigé').length}</div>
            </div>
            <div className="stat-card">
              <div className="stat-label">Moyenne générale</div>
              <div className="stat-value purple">{calculerMoyenne()}</div>
            </div>
          </div>

          {/* FILTRES */}
          <div className="gd-filtres">
            <select className="gd-select" value={filtreCours} onChange={(e) => setFiltreCours(e.target.value)}>
              <option value="tous">Tous les cours</option>
              {coursUniques.map(c => <option key={c} value={c}>{c}</option>)}
            </select>
            <select className="gd-select" value={filtreStatut} onChange={(e) => setFiltreStatut(e.target.value)}>
              <option value="tous">Tous les statuts</option>
              <option value="soumis">À corriger</option>
              <option value="corrigé">Corrigé</option>
            </select>
          </div>

          {/* TABLE */}
          <div className="table-wrap">
            {loading ? (
              <div style={{ textAlign: 'center', padding: '40px', color: 'var(--gray-400)' }}>
                Chargement...
              </div>
            ) : filtered.length === 0 ? (
              <div style={{ textAlign: 'center', padding: '40px', color: 'var(--gray-400)' }}>
                Aucune soumission trouvée.
              </div>
            ) : (
              <table>
                <thead>
                  <tr>
                    <th>Étudiant</th>
                    <th>Devoir</th>
                    <th>Cours</th>
                    <th>Soumis le</th>
                    <th>Fichier / GitHub</th>
                    <th>Statut</th>
                    <th>Note</th>
                    <th>Action</th>
                  </tr>
                </thead>
                <tbody>
                  {filtered.map((s) => (
                    <tr key={s.id}>
                      <td>
                        <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                          <div className="etudiant-avatar">{getInitiales(s)}</div>
                          {s.etudiant?.prenom} {s.etudiant?.nom}
                        </div>
                      </td>
                      <td>{s.devoir?.titre || '—'}</td>
                      <td style={{ color: 'var(--gray-400)' }}>{s.devoir?.matiere?.nom || '—'}</td>
                      <td style={{ color: 'var(--gray-400)' }}>{formatDate(s.created_at)}</td>
                      <td>
                        {s.fichier && (
                          <a
                            href={`http://localhost:8000/storage/${s.fichier}`}
                            target="_blank"
                            rel="noreferrer"
                            className="fichier-tag"
                          >
                            📄 Télécharger
                          </a>
                        )}
                        {s.lien_github && (
                          <a href={s.lien_github} target="_blank" rel="noreferrer" className="github-link" style={{ marginLeft: s.fichier ? '8px' : 0 }}>
                            GitHub
                          </a>
                        )}
                        {!s.fichier && !s.lien_github && <span style={{ color: 'var(--gray-400)' }}>—</span>}
                      </td>
                      <td>
                        <span className={s.statut === 'corrigé' ? 'tag green' : 'tag amber'}>
                          {s.statut === 'corrigé' ? 'Corrigé' : 'À corriger'}
                        </span>
                      </td>
                      <td>
                        {s.note !== null && s.note !== undefined ? (
                          <strong style={{ color: s.note >= 10 ? 'var(--green-400)' : '#f09595' }}>
                            {s.note}/20
                          </strong>
                        ) : (
                          <span style={{ color: 'var(--gray-400)' }}>—</span>
                        )}
                      </td>
                      <td>
                        <button
                          className={s.statut === 'soumis' ? 'btn-sm btn-primary' : 'btn-sm btn-outline'}
                          onClick={() => ouvrirModal(s)}
                        >
                          {s.statut === 'soumis' ? 'Corriger' : 'Voir'}
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            )}
          </div>

          {/* MODAL CORRECTION */}
          {modalSoumission && (
            <div className="modal-overlay" onClick={() => setModalSoumission(null)}>
              <div className="modal-card" onClick={(e) => e.stopPropagation()}>
                <div className="modal-header">
                  <div>
                    <div className="modal-title">{modalSoumission.devoir?.titre || 'Devoir'}</div>
                    <div className="modal-sub">
                      {modalSoumission.etudiant?.prenom} {modalSoumission.etudiant?.nom} — {modalSoumission.devoir?.matiere?.nom}
                    </div>
                  </div>
                  <button className="modal-close" onClick={() => setModalSoumission(null)}>✕</button>
                </div>

                <div className="modal-body">
                  <div className="modal-info-row">
                    <span className="info-label">Soumis le</span>
                    <span className="info-value">{formatDate(modalSoumission.created_at)}</span>
                  </div>

                  {modalSoumission.fichier && (
                    <div className="modal-info-row">
                      <span className="info-label">Fichier</span>
                      <a
                        href={`http://localhost:8000/storage/${modalSoumission.fichier}`}
                        target="_blank"
                        rel="noreferrer"
                        className="fichier-tag"
                      >
                        📄 Télécharger
                      </a>
                    </div>
                  )}

                  {modalSoumission.lien_github && (
                    <div className="modal-info-row">
                      <span className="info-label">GitHub</span>
                      <a href={modalSoumission.lien_github} target="_blank" rel="noreferrer" className="github-link">
                        Voir le repo
                      </a>
                    </div>
                  )}

                  {modalSoumission.commentaire && (
                    <div className="modal-info-row">
                      <span className="info-label">Commentaire</span>
                      <span className="info-value">{modalSoumission.commentaire}</span>
                    </div>
                  )}

                  <div className="form-group" style={{ marginTop: '16px' }}>
                    <label className="form-label-dark">Note / 20</label>
                    <input
                      type="number"
                      min="0"
                      max="20"
                      step="0.5"
                      value={noteInput}
                      onChange={(e) => setNoteInput(e.target.value)}
                      className="modal-input"
                      placeholder="Ex: 15"
                    />
                  </div>

                  <div className="form-group">
                    <label className="form-label-dark">Feedback (optionnel)</label>
                    <textarea
                      value={feedback}
                      onChange={(e) => setFeedback(e.target.value)}
                      className="modal-textarea"
                      placeholder="Feedback pour l'étudiant..."
                    />
                  </div>
                </div>

                <div className="modal-footer">
                  <button className="btn-outline" onClick={() => setModalSoumission(null)}>
                    Annuler
                  </button>
                  <button
                    className="btn-primary"
                    onClick={handleCorriger}
                    disabled={saving || !noteInput}
                  >
                    {saving ? 'Enregistrement...' : 'Valider la note'}
                  </button>
                </div>
              </div>
            </div>
          )}

        </main>
      </div>
    </div>
  );
}

export default GestionDevoirs;