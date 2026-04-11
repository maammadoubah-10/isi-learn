import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import Topbar from '../components/Topbar';
import Sidebar from '../components/Sidebar';
import { matiereService } from '../services/matiereService';
import './Dashboard.css';
import './MesCours.css';

const EMOJIS = ['⚛️', '🗄️', '🧠', '🌐', '🐍', '🔐', '📱', '🏗️', '📊', '🎯'];
const COLORS = ['green', 'amber', 'purple', 'teal', 'red'];

function MesCours() {
  const navigate = useNavigate();
  const user = JSON.parse(localStorage.getItem('user') || '{}');

  const [matieres, setMatieres] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [search, setSearch] = useState('');

  // Modal création
  const [showModal, setShowModal] = useState(false);
  const [editMatiere, setEditMatiere] = useState(null);
  const [form, setForm] = useState({ nom: '', coefficient: 1 });
  const [saving, setSaving] = useState(false);
  const [formError, setFormError] = useState('');

  // Modal suppression
  const [deleteTarget, setDeleteTarget] = useState(null);
  const [deleting, setDeleting] = useState(false);

  useEffect(() => {
    fetchMatieres();
  }, []);

  const fetchMatieres = async () => {
    try {
      setLoading(true);
      setError(null);
      const data = await matiereService.getAll();
      // Filtrer uniquement les matières du professeur connecté
      const mesMatieres = data.filter(
        (m) => m.professeur_id === user.id || m.professeur?.id === user.id
      );
      setMatieres(mesMatieres);
    } catch (err) {
      setError('Impossible de charger les cours.');
    } finally {
      setLoading(false);
    }
  };

  const ouvrirCreation = () => {
    setEditMatiere(null);
    setForm({ nom: '', coefficient: 1 });
    setFormError('');
    setShowModal(true);
  };

  const ouvrirEdition = (m) => {
    setEditMatiere(m);
    setForm({ nom: m.nom, coefficient: m.coefficient });
    setFormError('');
    setShowModal(true);
  };

  const handleSubmit = async () => {
    if (!form.nom.trim()) {
      setFormError('Le nom du cours est obligatoire.');
      return;
    }
    if (!form.coefficient || form.coefficient < 1) {
      setFormError('Le coefficient doit être au moins 1.');
      return;
    }

    setSaving(true);
    setFormError('');
    try {
      const payload = {
        nom: form.nom.trim(),
        coefficient: parseInt(form.coefficient),
        professeur_id: user.id,
      };

      if (editMatiere) {
        await matiereService.update(editMatiere.id, payload);
      } else {
        await matiereService.create(payload);
      }
      setShowModal(false);
      fetchMatieres();
    } catch (err) {
      setFormError(
        err.response?.data?.message || 'Une erreur est survenue. Réessayez.'
      );
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async () => {
    if (!deleteTarget) return;
    setDeleting(true);
    try {
      await matiereService.delete(deleteTarget.id);
      setDeleteTarget(null);
      fetchMatieres();
    } catch {
      setDeleteTarget(null);
    } finally {
      setDeleting(false);
    }
  };

  const filtered = matieres.filter((m) =>
    m.nom.toLowerCase().includes(search.toLowerCase())
  );

  // Assigner emoji/couleur stable par id
  const getEmoji = (id) => EMOJIS[id % EMOJIS.length];
  const getColor = (id) => COLORS[id % COLORS.length];

  return (
    <div className="dashboard-wrapper">
      <Topbar role="enseignant" />
      <div className="dashboard-body">
        <Sidebar role="enseignant" />
        <main className="main-content">

          {/* HEADER */}
          <div className="main-header">
            <div>
              <h1>Mes cours</h1>
              <p>{matieres.length} cours enregistré{matieres.length > 1 ? 's' : ''}</p>
            </div>
            <div style={{ display: 'flex', gap: '10px' }}>
              <input
                className="search-input"
                type="text"
                placeholder="Rechercher un cours..."
                value={search}
                onChange={(e) => setSearch(e.target.value)}
              />
              <button className="btn-primary" onClick={ouvrirCreation}>
                + Nouveau cours
              </button>
            </div>
          </div>

          {/* STATS */}
          <div className="stats-grid" style={{ gridTemplateColumns: 'repeat(3, 1fr)', marginBottom: '24px' }}>
            <div className="stat-card">
              <div className="stat-label">Total cours</div>
              <div className="stat-value green">{matieres.length}</div>
            </div>
            <div className="stat-card">
              <div className="stat-label">Coefficient moyen</div>
              <div className="stat-value amber">
                {matieres.length > 0
                  ? (matieres.reduce((a, m) => a + m.coefficient, 0) / matieres.length).toFixed(1)
                  : '—'}
              </div>
            </div>
            <div className="stat-card">
              <div className="stat-label">Coefficient max</div>
              <div className="stat-value purple">
                {matieres.length > 0
                  ? Math.max(...matieres.map((m) => m.coefficient))
                  : '—'}
              </div>
            </div>
          </div>

          {/* CONTENU */}
          {loading ? (
            <div className="empty-state">
              <div style={{ fontSize: '32px', marginBottom: '12px' }}>⏳</div>
              <p>Chargement des cours...</p>
            </div>
          ) : error ? (
            <div className="empty-state">
              <div style={{ fontSize: '32px', marginBottom: '12px' }}>⚠️</div>
              <p style={{ color: '#f09595' }}>{error}</p>
              <button className="btn-outline" style={{ marginTop: '12px' }} onClick={fetchMatieres}>
                Réessayer
              </button>
            </div>
          ) : filtered.length === 0 ? (
            <div className="empty-state">
              <div style={{ fontSize: '40px', marginBottom: '12px' }}>📚</div>
              <p>{search ? 'Aucun cours trouvé.' : 'Aucun cours pour le moment.'}</p>
              {!search && (
                <button className="btn-primary" style={{ marginTop: '16px' }} onClick={ouvrirCreation}>
                  Créer mon premier cours
                </button>
              )}
            </div>
          ) : (
            <div className="cours-grid" style={{ gridTemplateColumns: 'repeat(3, 1fr)' }}>
              {filtered.map((m) => (
                <div className="mc-card" key={m.id}>
                  <div className={`cours-thumb ${getColor(m.id)}`} style={{ height: '80px', fontSize: '30px' }}>
                    {getEmoji(m.id)}
                  </div>
                  <div className="mc-body">
                    <div className="mc-titre">{m.nom}</div>
                    <div style={{ display: 'flex', gap: '8px', marginTop: '8px', flexWrap: 'wrap' }}>
                      <span className={`tag ${getColor(m.id)}`}>Coef. {m.coefficient}</span>
                    </div>
                    <div className="mc-actions">
                      <button
                        className="btn-outline btn-sm"
                        onClick={() => ouvrirEdition(m)}
                      >
                        ✏️ Modifier
                      </button>
                      <button
                        className="btn-sm"
                        style={{ background: 'transparent', border: '1px solid #f09595', color: '#f09595', borderRadius: '6px', padding: '5px 12px', cursor: 'pointer', fontSize: '12px' }}
                        onClick={() => setDeleteTarget(m)}
                      >
                        🗑️ Supprimer
                      </button>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          )}

          {/* MODAL CRÉATION / ÉDITION */}
          {showModal && (
            <div className="modal-overlay" onClick={() => setShowModal(false)}>
              <div className="modal-card" onClick={(e) => e.stopPropagation()}>
                <div className="modal-header">
                  <div>
                    <div className="modal-title">
                      {editMatiere ? 'Modifier le cours' : 'Nouveau cours'}
                    </div>
                    <div className="modal-sub">
                      {editMatiere ? editMatiere.nom : 'Remplissez les informations'}
                    </div>
                  </div>
                  <button className="modal-close" onClick={() => setShowModal(false)}>✕</button>
                </div>

                <div className="modal-body">
                  {formError && (
                    <div style={{ background: 'rgba(240,149,149,0.1)', border: '1px solid #f09595', borderRadius: '8px', padding: '10px 14px', color: '#f09595', fontSize: '13px', marginBottom: '16px' }}>
                      {formError}
                    </div>
                  )}
                  <div className="form-group">
                    <label className="form-label-dark">Nom du cours *</label>
                    <input
                      type="text"
                      className="modal-input"
                      placeholder="Ex: Développement React"
                      value={form.nom}
                      onChange={(e) => setForm({ ...form, nom: e.target.value })}
                    />
                  </div>
                  <div className="form-group">
                    <label className="form-label-dark">Coefficient *</label>
                    <input
                      type="number"
                      min="1"
                      max="10"
                      className="modal-input"
                      placeholder="Ex: 3"
                      value={form.coefficient}
                      onChange={(e) => setForm({ ...form, coefficient: e.target.value })}
                    />
                  </div>
                </div>

                <div className="modal-footer">
                  <button className="btn-outline" onClick={() => setShowModal(false)}>
                    Annuler
                  </button>
                  <button
                    className="btn-primary"
                    onClick={handleSubmit}
                    disabled={saving}
                  >
                    {saving ? 'Enregistrement...' : editMatiere ? 'Mettre à jour' : 'Créer le cours'}
                  </button>
                </div>
              </div>
            </div>
          )}

          {/* MODAL SUPPRESSION */}
          {deleteTarget && (
            <div className="modal-overlay" onClick={() => setDeleteTarget(null)}>
              <div className="modal-card" style={{ maxWidth: '420px' }} onClick={(e) => e.stopPropagation()}>
                <div className="modal-header">
                  <div>
                    <div className="modal-title">Supprimer ce cours ?</div>
                    <div className="modal-sub">{deleteTarget.nom}</div>
                  </div>
                  <button className="modal-close" onClick={() => setDeleteTarget(null)}>✕</button>
                </div>
                <div className="modal-body">
                  <p style={{ color: 'var(--gray-400)', fontSize: '14px' }}>
                    Cette action est irréversible. Le cours et toutes ses données associées seront supprimés.
                  </p>
                </div>
                <div className="modal-footer">
                  <button className="btn-outline" onClick={() => setDeleteTarget(null)}>
                    Annuler
                  </button>
                  <button
                    className="btn-primary"
                    style={{ background: '#f09595', color: '#1a1a2e' }}
                    onClick={handleDelete}
                    disabled={deleting}
                  >
                    {deleting ? 'Suppression...' : 'Confirmer la suppression'}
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

export default MesCours;