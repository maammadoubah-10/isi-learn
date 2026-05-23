import { useState, useEffect } from 'react';
import Topbar from '../components/Topbar';
import Sidebar from '../components/Sidebar';
import { soumissionService } from '../services/soumissionService';
import { devoirService } from '../services/devoirService';
import { matiereService } from '../services/matiereService';
import { semestreService } from '../services/semestreService';
import { typeDevoirService } from '../services/typeDevoirService';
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
  
  // États pour le formulaire de création de devoir
  const [showFormulaire, setShowFormulaire] = useState(false);
  const [matieres, setMatieres] = useState([]);
  const [semestres, setSemestres] = useState([]);
  const [typeDevoirs, setTypeDevoirs] = useState([]);
  const [loadingForm, setLoadingForm] = useState(false);
  const [formData, setFormData] = useState({
    titre: '',
    matiere_id: '',
    type_devoir_id: '',
    semestre_id: '',
    date: '',
  });

  useEffect(() => {
    fetchSoumissions();
  }, []);

  useEffect(() => {
    if (showFormulaire) {
      fetchFormData();
    }
  }, [showFormulaire]);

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

  const fetchFormData = async () => {
    try {
      setLoadingForm(true);
      const [matiereData, semestreData, typeDevoirData] = await Promise.all([
        matiereService.getAll(),
        semestreService.getAll(),
        typeDevoirService.getAll(),
      ]);

      // Filtrer les matières pour ne garder que celles de l'enseignant
      const mesMatieres = matiereData.filter(
        (m) => m.professeur_id === user.id || m.professeur?.id === user.id
      );
      setMatieres(mesMatieres);
      setSemestres(semestreData);
      setTypeDevoirs(typeDevoirData);
    } catch (err) {
      console.error('Erreur chargement données formulaire:', err);
    } finally {
      setLoadingForm(false);
    }
  };

  const handleInputChange = (e) => {
    const { name, value } = e.target;
    setFormData({
      ...formData,
      [name]: value,
    });
  };

  const handleCreateDevoir = async (e) => {
    e.preventDefault();
    
    if (!formData.titre || !formData.matiere_id || !formData.type_devoir_id || !formData.semestre_id || !formData.date) {
      alert('Tous les champs sont requis');
      return;
    }

    setSaving(true);
    try {
      await devoirService.create(formData);
      setFormData({
        titre: '',
        matiere_id: '',
        type_devoir_id: '',
        semestre_id: '',
        date: '',
      });
      setShowFormulaire(false);
      fetchSoumissions();
      alert('Devoir créé avec succès!');
    } catch (err) {
      console.error('Erreur création devoir:', err);
      alert('Erreur lors de la création du devoir');
    } finally {
      setSaving(false);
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
            <div style={{ display: 'flex', gap: '8px' }}>
              <button className="btn-primary" onClick={() => setShowFormulaire(!showFormulaire)}>
                {showFormulaire ? '✕ Fermer' : '+ Ajouter un devoir'}
              </button>
              <button className="btn-outline btn-sm" onClick={fetchSoumissions}>
                🔄 Actualiser
              </button>
            </div>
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

          {/* FORMULAIRE CRÉATION DEVOIR */}
          {showFormulaire && (
            <div style={{
              marginBottom: '24px',
              padding: '20px',
              background: 'var(--gray-100)',
              border: '1px solid var(--gray-200)',
              borderRadius: '8px',
            }}>
              <h3 style={{ marginBottom: '16px', color: 'var(--text-primary)' }}>Créer un nouveau devoir</h3>
              {loadingForm ? (
                <div style={{ textAlign: 'center', padding: '20px', color: 'var(--gray-400)' }}>
                  Chargement des données...
                </div>
              ) : (
                <form onSubmit={handleCreateDevoir}>
                  <div style={{ display: 'grid', gridTemplateColumns: 'repeat(2, 1fr)', gap: '16px', marginBottom: '16px' }}>
                    <div className="form-group">
                      <label className="form-label-dark">Titre du devoir *</label>
                      <input
                        type="text"
                        name="titre"
                        value={formData.titre}
                        onChange={handleInputChange}
                        placeholder="Ex: TP React - Composants"
                        className="modal-input"
                      />
                    </div>

                    <div className="form-group">
                      <label className="form-label-dark">Matière *</label>
                      <select
                        name="matiere_id"
                        value={formData.matiere_id}
                        onChange={handleInputChange}
                        className="modal-input"
                      >
                        <option value="">Sélectionner une matière</option>
                        {matieres.map((m) => (
                          <option key={m.id} value={m.id}>
                            {m.nom}
                          </option>
                        ))}
                      </select>
                    </div>

                    <div className="form-group">
                      <label className="form-label-dark">Type de devoir *</label>
                      <select
                        name="type_devoir_id"
                        value={formData.type_devoir_id}
                        onChange={handleInputChange}
                        className="modal-input"
                      >
                        <option value="">Sélectionner un type</option>
                        {typeDevoirs.map((t) => (
                          <option key={t.id} value={t.id}>
                            {t.libelle || t.nom}
                          </option>
                        ))}
                      </select>
                    </div>

                    <div className="form-group">
                      <label className="form-label-dark">Semestre *</label>
                      <select
                        name="semestre_id"
                        value={formData.semestre_id}
                        onChange={handleInputChange}
                        className="modal-input"
                      >
                        <option value="">Sélectionner un semestre</option>
                        {semestres.map((s) => (
                          <option key={s.id} value={s.id}>
                            {s.libelle}
                          </option>
                        ))}
                      </select>
                    </div>

                    <div className="form-group">
                      <label className="form-label-dark">Date limite *</label>
                      <input
                        type="date"
                        name="date"
                        value={formData.date}
                        onChange={handleInputChange}
                        className="modal-input"
                      />
                    </div>
                  </div>

                  <div style={{ display: 'flex', gap: '8px', justifyContent: 'flex-end' }}>
                    <button
                      type="button"
                      className="btn-outline"
                      onClick={() => {
                        setShowFormulaire(false);
                        setFormData({
                          titre: '',
                          matiere_id: '',
                          type_devoir_id: '',
                          semestre_id: '',
                          date: '',
                        });
                      }}
                    >
                      Annuler
                    </button>
                    <button
                      type="submit"
                      className="btn-primary"
                      disabled={saving || loadingForm}
                    >
                      {saving ? 'Création...' : 'Créer le devoir'}
                    </button>
                  </div>
                </form>
              )}
            </div>
          )}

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