import { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import api from '../services/api';
import './Auth.css';

function Register() {
  const navigate = useNavigate();
  const [formData, setFormData] = useState({
  prenom: '',
  nom: '',
  email: '',
  password: '',
  password_confirmation: '',
  role: 'etudiant',
  numero_etudiant: '',
});
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  const handleChange = (e) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
  };

const handleSubmit = async (e) => {
  e.preventDefault();
  setLoading(true);
  setError('');
  try {
    const response = await api.post('/auth/register', {
      name: formData.prenom + ' ' + formData.nom,
      email: formData.email,
      password: formData.password,
      password_confirmation: formData.password,
      role: formData.role === 'etudiant' ? 'Etudiant' : 'Professeur',
    });

    const { access_token, user } = response.data;

    localStorage.setItem('token', access_token);
    localStorage.setItem('user', JSON.stringify({
      ...user,
      prenom: formData.prenom,
      nom: formData.nom,
    }));

    const roleNom = user.role?.nom?.toLowerCase() || '';
    if (roleNom.includes('etudiant')) {
      navigate('/dashboard/student');
    } else {
      navigate('/dashboard/teacher');
    }

  } catch (err) {
    console.log('ERREUR:', err.response?.data);
    if (err.response?.data?.errors) {
      const errors = err.response.data.errors;
      const firstError = Object.values(errors)[0][0];
      setError(firstError);
    } else {
      setError("Erreur lors de l'inscription.");
    }
  } finally {
    setLoading(false);
  }
};

  return (
    <div className="auth-container">
      <div className="auth-left">
        <div className="logo">ISI<span>·Learn</span></div>
        <h1 className="auth-big">Rejoignez l'ISI E-learning</h1>
        <p className="auth-sub">
          Créez votre compte en quelques étapes et accédez
          à tous vos cours en ligne.
        </p>
        <div style={{ marginTop: '32px' }}>
          <div className="step active-step">
            <div className="step-circle filled">1</div>
            <span>Informations personnelles</span>
          </div>
          <div className="step">
            <div className="step-circle">2</div>
            <span>Sécurité du compte</span>
          </div>
          <div className="step">
            <div className="step-circle">3</div>
            <span>Confirmation</span>
          </div>
        </div>
      </div>

      <div className="auth-right">
        <div className="auth-form-wrap">
          <h2 className="form-title">Créer un compte</h2>

          {error && <div className="alert-error">{error}</div>}

          <form onSubmit={handleSubmit}>
            <div className="form-row-2">
              <div className="form-group">
                <label>Prénom</label>
                <input
                  type="text"
                  name="prenom"
                  value={formData.prenom}
                  onChange={handleChange}
                  placeholder="Amina"
                  required
                />
              </div>
              <div className="form-group">
                <label>Nom</label>
                <input
                  type="text"
                  name="nom"
                  value={formData.nom}
                  onChange={handleChange}
                  placeholder="Diallo"
                  required
                />
              </div>
            </div>

            <div className="form-group">
              <label>Email institutionnel</label>
              <input
                type="email"
                name="email"
                value={formData.email}
                onChange={handleChange}
                placeholder="a.diallo@isi.sn"
                required
              />
            </div>

            <div className="form-group">
              <label>Mot de passe</label>
              <input
                type="password"
                name="password"
                value={formData.password}
                onChange={handleChange}
                placeholder="••••••••"
                required
              />
            </div>
            <div className="form-group">
              <label>Confirmer le mot de passe</label>
              <input
                type="password"
                name="password_confirmation"
                value={formData.password_confirmation}
                onChange={handleChange}
                placeholder="••••••••"
                required
              />
            </div>

            <div className="form-group">
              <label>Rôle</label>
              <select
                name="role"
                value={formData.role}
                onChange={handleChange}
              >
                <option value="etudiant">Étudiant(e)</option>
                <option value="enseignant">Enseignant(e)</option>
              </select>
            </div>

            <div className="form-group">
              <label>Numéro étudiant</label>
              <input
                type="text"
                name="numero_etudiant"
                value={formData.numero_etudiant}
                onChange={handleChange}
                placeholder="ISI-2025-0342"
              />
            </div>

            <button type="submit" className="btn-primary" disabled={loading}>
              {loading ? 'Inscription...' : 'Continuer →'}
            </button>
          </form>

          <p className="switch-auth" style={{ marginTop: '16px' }}>
            Déjà un compte ?{' '}
            <Link to="/login">Se connecter</Link>
          </p>
        </div>
      </div>
    </div>
  );
}

export default Register;