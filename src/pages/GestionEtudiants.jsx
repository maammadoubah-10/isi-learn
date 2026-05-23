import { useState, useEffect } from 'react';
import Topbar from '../components/Topbar';
import Sidebar from '../components/Sidebar';
import { etudiantService } from '../services/etudiantService';
import { classeService } from '../services/classeService';
import { authService } from '../services/authService';
import api from '../services/api';
import './Dashboard.css';
import './GestionEtudiants.css';

function GestionEtudiants() {
  const user = JSON.parse(localStorage.getItem('user') || '{}');

  const [etudiants, setEtudiants] = useState([]);
  const [classes, setClasses] = useState([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [showFormulaire, setShowFormulaire] = useState(false);
  const [modalEdit, setModalEdit] = useState(null);
  const [saving, setSaving] = useState(false);
  const [loadingForm, setLoadingForm] = useState(false);

  const [formData, setFormData] = useState({
    nom: '',
    prenom: '',
    email: '',
    birth_date: '',
    level: '',
    classe_id: '',
    matricule: '',
  });
  const [tempPassword, setTempPassword] = useState('');

  useEffect(() => {
    fetchData();
  }, []);

  useEffect(() => {
    if (showFormulaire || modalEdit) {
      fetchClasses();
    }
  }, [showFormulaire, modalEdit]);

  const fetchData = async () => {
    try {
      setLoading(true);
      const data = await etudiantService.getAll();
      setEtudiants(Array.isArray(data) ? data : data.data || []);
    } catch (err) {
      console.error('Erreur chargement étudiants:', err);
    } finally {
      setLoading(false);
    }
  };

  const fetchClasses = async () => {
    try {
      setLoadingForm(true);
      const data = await classeService.getAll();
      setClasses(Array.isArray(data) ? data : data.data || []);
    } catch (err) {
      console.error('Erreur chargement classes:', err);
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

  const resetForm = () => {
    setFormData({
      nom: '',
      prenom: '',
      email: '',
      birth_date: '',
      level: '',
      classe_id: '',
      matricule: '',
    });
    setTempPassword('');
  };

  const generatePassword = () => {
    return Math.random().toString(36).slice(-10);
  };

  const handleCreate = async (e) => {
    e.preventDefault();

    if (!formData.nom || !formData.prenom || !formData.email || !formData.matricule) {
      alert('Les champs obligatoires doivent être remplis');
      return;
    }

    setSaving(true);
    try {
      // Générer un mot de passe temporaire
      const password = generatePassword();
      setTempPassword(password);

      // Créer le compte User d'abord
      const userResponse = await authService.register({
        name: formData.prenom + ' ' + formData.nom,
        email: formData.email,
        password: password,
        password_confirmation: password,
        role: 'Etudiant',
      });

      const userId = userResponse.user.id;

      // Créer le profil étudiant avec le user_id
      const newEtudiant = await etudiantService.create({
        user_id: userId,
        nom: formData.nom,
        prenom: formData.prenom,
        email: formData.email,
        birth_date: formData.birth_date || new Date().toISOString().split('T')[0],
        date: new Date().toISOString().split('T')[0], // Date actuelle
        level: formData.level || null,
        classe_id: formData.classe_id || null,
        matricule: formData.matricule,
      });

      setEtudiants([...etudiants, newEtudiant]);
      resetForm();
      setShowFormulaire(false);
      
      // Afficher un message avec le mot de passe temporaire
      alert(`✅ Étudiant créé!\n\nMot de passe temporaire: ${password}\n\nL'étudiant doit changer son mot de passe lors de la première connexion.`);
    } catch (err) {
      console.error('Erreur création:', err);
      const errorMsg = err.response?.data?.message || 'Erreur lors de la création';
      const errors = err.response?.data?.errors;
      
      if (errors) {
        const firstError = Object.values(errors)[0]?.[0];
        alert(`❌ Erreur: ${firstError || errorMsg}`);
      } else {
        alert(`❌ Erreur: ${errorMsg}`);
      }
    } finally {
      setSaving(false);
    }
  };

  const handleEdit = (etudiant) => {
    setFormData({
      nom: etudiant.nom,
      prenom: etudiant.prenom,
      email: etudiant.email,
      birth_date: etudiant.birth_date || etudiant.date || '',
      level: etudiant.level || '',
      classe_id: etudiant.classe_id || '',
      matricule: etudiant.matricule,
    });
    setModalEdit(etudiant);
  };

  const handleUpdate = async (e) => {
    e.preventDefault();

    if (!formData.nom || !formData.prenom || !formData.email || !formData.matricule) {
      alert('Les champs obligatoires doivent être remplis');
      return;
    }

    setSaving(true);
    try {
      const updateData = {
        nom: formData.nom,
        prenom: formData.prenom,
        email: formData.email,
        birth_date: formData.birth_date || new Date().toISOString().split('T')[0],
        date: new Date().toISOString().split('T')[0], // Date actuelle
        level: formData.level || null,
        classe_id: formData.classe_id || null,
        matricule: formData.matricule,
      };

      const updated = await etudiantService.update(modalEdit.id, updateData);
      setEtudiants(etudiants.map(e => e.id === modalEdit.id ? updated : e));
      setModalEdit(null);
      resetForm();
      alert('Étudiant mis à jour avec succès!');
    } catch (err) {
      console.error('Erreur mise à jour:', err);
      const errorMsg = err.response?.data?.message || 'Erreur lors de la mise à jour';
      alert(`❌ Erreur: ${errorMsg}`);
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async (id) => {
    if (!window.confirm('Êtes-vous sûr de vouloir supprimer cet étudiant?')) return;

    try {
      await etudiantService.delete(id);
      setEtudiants(etudiants.filter(e => e.id !== id));
      alert('Étudiant supprimé avec succès!');
    } catch (err) {
      console.error('Erreur suppression:', err);
      alert('Erreur lors de la suppression');
    }
  };

  const filtered = etudiants.filter(e => 
    e.nom?.toLowerCase().includes(search.toLowerCase()) ||
    e.prenom?.toLowerCase().includes(search.toLowerCase()) ||
    e.email?.toLowerCase().includes(search.toLowerCase()) ||
    e.matricule?.toLowerCase().includes(search.toLowerCase())
  );

  const getClassName = (classeId) => {
    const classe = classes.find(c => c.id === classeId);
    return classe ? classe.nom : 'Non assignée';
  };

  const formatDate = (dateStr) => {
    if (!dateStr) return '—';
    return new Date(dateStr).toLocaleDateString('fr-FR', { 
      day: 'numeric', 
      month: 'short', 
      year: 'numeric' 
    });
  };

  return (
    <div className="dashboard-wrapper">
      <Topbar role="enseignant" />
      <div className="dashboard-body">
        <Sidebar role="enseignant" />
        <main className="main-content">

          <div className="main-header">
            <div>
              <h1>Gestion des étudiants</h1>
              <p>{etudiants.length} étudiant(s) enregistré(s)</p>
            </div>
            <div style={{ display: 'flex', gap: '8px' }}>
              <button className="btn-primary" onClick={() => setShowFormulaire(!showFormulaire)}>
                {showFormulaire ? '✕ Fermer' : '+ Ajouter un étudiant'}
              </button>
              <button className="btn-outline btn-sm" onClick={fetchData}>
                🔄 Actualiser
              </button>
            </div>
          </div>

          {/* STATS */}
          <div className="stats-grid" style={{ gridTemplateColumns: 'repeat(3, 1fr)', marginBottom: '20px' }}>
            <div className="stat-card">
              <div className="stat-label">Total étudiants</div>
              <div className="stat-value green">{etudiants.length}</div>
            </div>
            <div className="stat-card">
              <div className="stat-label">Avec classe</div>
              <div className="stat-value amber">{etudiants.filter(e => e.classe_id).length}</div>
            </div>
            <div className="stat-card">
              <div className="stat-label">Sans classe</div>
              <div className="stat-value" style={{ color: '#f09595' }}>
                {etudiants.filter(e => !e.classe_id).length}
              </div>
            </div>
          </div>

          {/* FORMULAIRE CRÉATION/ÉDITION */}
          {(showFormulaire || modalEdit) && (
            <div style={{
              marginBottom: '24px',
              padding: '20px',
              background: 'var(--gray-100)',
              border: '1px solid var(--gray-200)',
              borderRadius: '8px',
            }}>
              <h3 style={{ marginBottom: '16px', color: 'var(--text-primary)' }}>
                {modalEdit ? `Modifier ${formData.prenom} ${formData.nom}` : 'Ajouter un nouvel étudiant'}
              </h3>
              {loadingForm ? (
                <div style={{ textAlign: 'center', padding: '20px', color: 'var(--gray-400)' }}>
                  Chargement des données...
                </div>
              ) : (
                <form onSubmit={modalEdit ? handleUpdate : handleCreate}>
                  <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: '16px', marginBottom: '16px' }}>
                    <div className="form-group">
                      <label className="form-label-dark">Prénom *</label>
                      <input
                        type="text"
                        name="prenom"
                        value={formData.prenom}
                        onChange={handleInputChange}
                        placeholder="Ex: Amina"
                        className="modal-input"
                      />
                    </div>

                    <div className="form-group">
                      <label className="form-label-dark">Nom *</label>
                      <input
                        type="text"
                        name="nom"
                        value={formData.nom}
                        onChange={handleInputChange}
                        placeholder="Ex: Diallo"
                        className="modal-input"
                      />
                    </div>

                    <div className="form-group">
                      <label className="form-label-dark">Email *</label>
                      <input
                        type="email"
                        name="email"
                        value={formData.email}
                        onChange={handleInputChange}
                        placeholder="Ex: amina@example.com"
                        className="modal-input"
                      />
                    </div>

                    <div className="form-group">
                      <label className="form-label-dark">Matricule *</label>
                      <input
                        type="text"
                        name="matricule"
                        value={formData.matricule}
                        onChange={handleInputChange}
                        placeholder="Ex: STU001"
                        className="modal-input"
                      />
                    </div>

                    <div className="form-group">
                      <label className="form-label-dark">Date de naissance</label>
                      <input
                        type="date"
                        name="birth_date"
                        value={formData.birth_date}
                        onChange={handleInputChange}
                        className="modal-input"
                      />
                    </div>

                    <div className="form-group">
                      <label className="form-label-dark">Niveau</label>
                      <input
                        type="text"
                        name="level"
                        value={formData.level}
                        onChange={handleInputChange}
                        placeholder="Ex: L2, M1"
                        className="modal-input"
                      />
                    </div>

                    <div className="form-group">
                      <label className="form-label-dark">Classe</label>
                      <select
                        name="classe_id"
                        value={formData.classe_id}
                        onChange={handleInputChange}
                        className="modal-input"
                      >
                        <option value="">Sélectionner une classe</option>
                        {classes.map((c) => (
                          <option key={c.id} value={c.id}>
                            {c.nom}
                          </option>
                        ))}
                      </select>
                    </div>
                  </div>

                  <div style={{ display: 'flex', gap: '8px', justifyContent: 'flex-end' }}>
                    <button
                      type="button"
                      className="btn-outline"
                      onClick={() => {
                        setShowFormulaire(false);
                        setModalEdit(null);
                        resetForm();
                      }}
                    >
                      Annuler
                    </button>
                    <button
                      type="submit"
                      className="btn-primary"
                      disabled={saving || loadingForm}
                    >
                      {saving ? 'Enregistrement...' : modalEdit ? 'Mettre à jour' : 'Ajouter l\'étudiant'}
                    </button>
                  </div>
                </form>
              )}
            </div>
          )}

          {/* RECHERCHE */}
          <div style={{ marginBottom: '20px' }}>
            <input
              type="text"
              placeholder="🔍 Rechercher par nom, prénom, email ou matricule..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              style={{
                width: '100%',
                padding: '12px 16px',
                border: '1px solid var(--gray-200)',
                borderRadius: '6px',
                fontSize: '14px',
                background: 'var(--gray-50)',
              }}
            />
          </div>

          {/* TABLE */}
          <div className="table-wrap">
            {loading ? (
              <div style={{ textAlign: 'center', padding: '40px', color: 'var(--gray-400)' }}>
                Chargement...
              </div>
            ) : filtered.length === 0 ? (
              <div style={{ textAlign: 'center', padding: '40px', color: 'var(--gray-400)' }}>
                {search ? 'Aucun résultat trouvé.' : 'Aucun étudiant enregistré.'}
              </div>
            ) : (
              <table>
                <thead>
                  <tr>
                    <th>Nom & Prénom</th>
                    <th>Email</th>
                    <th>Matricule</th>
                    <th>Classe</th>
                    <th>Niveau</th>
                    <th>Date de naissance</th>
                    <th>Actions</th>
                  </tr>
                </thead>
                <tbody>
                  {filtered.map((etudiant) => (
                    <tr key={etudiant.id}>
                      <td>
                        <strong>{etudiant.prenom} {etudiant.nom}</strong>
                      </td>
                      <td style={{ color: 'var(--gray-400)' }}>{etudiant.email}</td>
                      <td><span className="tag blue">{etudiant.matricule}</span></td>
                      <td>
                        <span style={{ color: 'var(--gray-400)' }}>
                          {getClassName(etudiant.classe_id)}
                        </span>
                      </td>
                      <td>{etudiant.level || '—'}</td>
                      <td style={{ color: 'var(--gray-400)' }}>
                        {formatDate(etudiant.birth_date)}
                      </td>
                      <td>
                        <div style={{ display: 'flex', gap: '6px' }}>
                          <button
                            className="btn-sm btn-outline"
                            onClick={() => handleEdit(etudiant)}
                            title="Modifier"
                          >
                            ✏️
                          </button>
                          <button
                            className="btn-sm"
                            style={{ color: '#f09595', borderColor: '#f09595' }}
                            onClick={() => handleDelete(etudiant.id)}
                            title="Supprimer"
                          >
                            🗑️
                          </button>
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            )}
          </div>

        </main>
      </div>
    </div>
  );
}

export default GestionEtudiants;
