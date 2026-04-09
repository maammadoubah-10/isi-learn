import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import Topbar from '../components/Topbar';
import Sidebar from '../components/Sidebar';
import './Dashboard.css';
import './Profil.css';

function Profil() {
  const navigate = useNavigate();
  const user = JSON.parse(localStorage.getItem('user') || '{}');

  const [formData, setFormData] = useState({
    prenom: user.prenom || 'Amina',
    nom: user.nom || 'Diallo',
    email: user.email || 'amina.diallo@isi.sn',
    telephone: user.telephone || '+221 77 000 00 00',
    promotion: 'M1 Génie Logiciel 2025-2026',
    numero: user.numero_etudiant || 'ISI-2025-0342',
  });

  const [passwordData, setPasswordData] = useState({
    ancienMdp: '',
    nouveauMdp: '',
    confirmMdp: '',
  });

  const [activeTab, setActiveTab] = useState('infos');
  const [saveSuccess, setSaveSuccess] = useState(false);
  const [passwordError, setPasswordError] = useState('');
  const [passwordSuccess, setPasswordSuccess] = useState(false);
  const [loading, setLoading] = useState(false);

  const initiales = (formData.prenom[0] + formData.nom[0]).toUpperCase();

  const stats = [
    { label: 'Cours', value: 4 },
    { label: 'Quiz', value: 12 },
    { label: 'Moy.', value: '14.5' },
    { label: 'Devoirs', value: 6 },
  ];

  const handleChange = (e) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
  };

  const handlePasswordChange = (e) => {
    setPasswordData({ ...passwordData, [e.target.name]: e.target.value });
  };

  const handleSaveProfil = (e) => {
    e.preventDefault();
    setLoading(true);
    setTimeout(() => {
      localStorage.setItem('user', JSON.stringify({
        ...user,
        prenom: formData.prenom,
        nom: formData.nom,
      }));
      setLoading(false);
      setSaveSuccess(true);
      setTimeout(() => setSaveSuccess(false), 3000);
    }, 1000);
  };

  const handleSavePassword = (e) => {
    e.preventDefault();
    setPasswordError('');
    setPasswordSuccess(false);
    if (passwordData.nouveauMdp !== passwordData.confirmMdp) {
      setPasswordError('Les mots de passe ne correspondent pas.');
      return;
    }
    if (passwordData.nouveauMdp.length < 8) {
      setPasswordError('Le mot de passe doit contenir au moins 8 caractères.');
      return;
    }
    setLoading(true);
    setTimeout(() => {
      setLoading(false);
      setPasswordSuccess(true);
      setPasswordData({ ancienMdp: '', nouveauMdp: '', confirmMdp: '' });
      setTimeout(() => setPasswordSuccess(false), 3000);
    }, 1000);
  };

  return (
    <div className="dashboard-wrapper">
      <Topbar role="etudiant" />
      <div className="dashboard-body">
        <Sidebar role="etudiant" />
        <main className="main-content">

          <div className="profil-layout">

            {/* CARTE PROFIL GAUCHE */}
            <div className="profil-left">
              <div className="profil-card">
                <div className="profil-avatar">{initiales}</div>
                <div className="profil-name">
                  {formData.prenom} {formData.nom}
                </div>
                <div className="profil-role">M1 Génie Logiciel</div>
                <div className="profil-numero">{formData.numero}</div>
                <span className="tag green" style={{ marginTop: '10px' }}>
                  Étudiant(e)
                </span>

                <div className="profil-stats">
                  {stats.map((s) => (
                    <div className="profil-stat" key={s.label}>
                      <div className="profil-stat-value">{s.value}</div>
                      <div className="profil-stat-label">{s.label}</div>
                    </div>
                  ))}
                </div>

                <div className="profil-actions">
                  <label className="btn-outline-full" style={{ textAlign: 'center', cursor: 'pointer' }}>
                    Changer la photo
                    <input type="file" style={{ display: 'none' }} accept="image/*" />
                  </label>
                </div>
              </div>

              {/* ACTIVITÉ RÉCENTE */}
              <div className="activite-card">
                <h3>Activité récente</h3>
                <div className="activite-list">
                  <div className="activite-item">
                    <div className="activite-dot green"></div>
                    <div>
                      <div className="activite-text">Quiz React complété</div>
                      <div className="activite-time">Il y a 2h</div>
                    </div>
                  </div>
                  <div className="activite-item">
                    <div className="activite-dot amber"></div>
                    <div>
                      <div className="activite-text">Devoir SQL soumis</div>
                      <div className="activite-time">Hier</div>
                    </div>
                  </div>
                  <div className="activite-item">
                    <div className="activite-dot green"></div>
                    <div>
                      <div className="activite-text">Cours IA — Chap. 2 terminé</div>
                      <div className="activite-time">3 Avr 2026</div>
                    </div>
                  </div>
                </div>
              </div>
            </div>

            {/* FORMULAIRE DROITE */}
            <div className="profil-right">
              <div className="tabs" style={{ marginBottom: '20px' }}>
                <button
                  className={`tab-btn ${activeTab === 'infos' ? 'active' : ''}`}
                  onClick={() => setActiveTab('infos')}
                >
                  Informations personnelles
                </button>
                <button
                  className={`tab-btn ${activeTab === 'securite' ? 'active' : ''}`}
                  onClick={() => setActiveTab('securite')}
                >
                  Sécurité
                </button>
              </div>

              {/* INFOS */}
              {activeTab === 'infos' && (
                <form onSubmit={handleSaveProfil}>
                  {saveSuccess && (
                    <div className="alert-success">
                      ✓ Profil mis à jour avec succès !
                    </div>
                  )}
                  <div className="form-grid-2">
                    <div className="form-group">
                      <label>Prénom</label>
                      <input
                        name="prenom"
                        value={formData.prenom}
                        onChange={handleChange}
                        className="profil-input"
                      />
                    </div>
                    <div className="form-group">
                      <label>Nom</label>
                      <input
                        name="nom"
                        value={formData.nom}
                        onChange={handleChange}
                        className="profil-input"
                      />
                    </div>
                  </div>
                  <div className="form-group">
                    <label>Email institutionnel</label>
                    <input
                      name="email"
                      type="email"
                      value={formData.email}
                      onChange={handleChange}
                      className="profil-input"
                    />
                  </div>
                  <div className="form-group">
                    <label>Téléphone</label>
                    <input
                      name="telephone"
                      value={formData.telephone}
                      onChange={handleChange}
                      className="profil-input"
                    />
                  </div>
                  <div className="form-grid-2">
                    <div className="form-group">
                      <label>Promotion</label>
                      <input
                        value={formData.promotion}
                        className="profil-input"
                        readOnly
                        style={{ opacity: 0.6, cursor: 'not-allowed' }}
                      />
                    </div>
                    <div className="form-group">
                      <label>Numéro étudiant</label>
                      <input
                        value={formData.numero}
                        className="profil-input"
                        readOnly
                        style={{ opacity: 0.6, cursor: 'not-allowed' }}
                      />
                    </div>
                  </div>
                  <button
                    type="submit"
                    className="btn-primary-full"
                    disabled={loading}
                    style={{ maxWidth: '200px' }}
                  >
                    {loading ? 'Sauvegarde...' : 'Sauvegarder'}
                  </button>
                </form>
              )}

              {/* SÉCURITÉ */}
              {activeTab === 'securite' && (
                <form onSubmit={handleSavePassword}>
                  {passwordError && (
                    <div className="alert-error" style={{ marginBottom: '16px' }}>
                      {passwordError}
                    </div>
                  )}
                  {passwordSuccess && (
                    <div className="alert-success">
                      ✓ Mot de passe modifié avec succès !
                    </div>
                  )}
                  <div className="form-group">
                    <label>Ancien mot de passe</label>
                    <input
                      type="password"
                      name="ancienMdp"
                      value={passwordData.ancienMdp}
                      onChange={handlePasswordChange}
                      placeholder="••••••••"
                      className="profil-input"
                      required
                    />
                  </div>
                  <div className="form-group">
                    <label>Nouveau mot de passe</label>
                    <input
                      type="password"
                      name="nouveauMdp"
                      value={passwordData.nouveauMdp}
                      onChange={handlePasswordChange}
                      placeholder="••••••••"
                      className="profil-input"
                      required
                    />
                    <div className="input-hint">
                      Minimum 8 caractères
                    </div>
                  </div>
                  <div className="form-group">
                    <label>Confirmer le mot de passe</label>
                    <input
                      type="password"
                      name="confirmMdp"
                      value={passwordData.confirmMdp}
                      onChange={handlePasswordChange}
                      placeholder="••••••••"
                      className="profil-input"
                      required
                    />
                  </div>
                  <button
                    type="submit"
                    className="btn-primary-full"
                    disabled={loading}
                    style={{ maxWidth: '240px' }}
                  >
                    {loading ? 'Modification...' : 'Changer le mot de passe'}
                  </button>
                </form>
              )}
            </div>
          </div>
        </main>
      </div>
    </div>
  );
}

export default Profil;