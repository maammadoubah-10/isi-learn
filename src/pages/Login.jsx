import { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import api from '../services/api';
import './Auth.css';

function Login() {
  const navigate = useNavigate();
  const [formData, setFormData] = useState({ email: '', password: '' });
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
    const response = await api.post('/auth/login', {
      email: formData.email,
      password: formData.password,
    });

    const { access_token, user } = response.data;

    console.log('USER:', user);
    console.log('ROLE:', user.role);

    localStorage.setItem('token', access_token);
    localStorage.setItem('user', JSON.stringify(user));

    const roleNom = user.role?.nom?.toLowerCase() || '';
    console.log('ROLE NOM:', roleNom);

    if (roleNom.includes('etudiant')) {
      navigate('/dashboard/student');
    } else if (roleNom.includes('professeur') || roleNom.includes('enseignant')) {
      navigate('/dashboard/teacher');
    } else {
      navigate('/dashboard/student');
    }

  } catch (err) {
    setError('Email ou mot de passe incorrect.');
  } finally {
    setLoading(false);
  }
};

  return (
    <div className="auth-container">
      <div className="auth-left">
        <div className="logo">ISI<span>·Learn</span></div>
        <h1 className="auth-big">Bienvenue sur la plateforme E-learning ISI</h1>
        <p className="auth-sub">
          Accédez à vos cours, suivez votre progression et
          interagissez avec vos enseignants depuis un seul espace.
        </p>
        <div className="auth-tags">
          <span className="tag green">Cours vidéo</span>
          <span className="tag amber">Quiz interactifs</span>
          <span className="tag dark">Devoirs en ligne</span>
        </div>
      </div>

      <div className="auth-right">
        <div className="auth-form-wrap">
          <h2 className="form-title">Connexion</h2>
          <p className="form-sub">Entrez vos identifiants pour accéder à votre espace.</p>

          {error && <div className="alert-error">{error}</div>}

          <form onSubmit={handleSubmit}>
            <div className="form-group">
              <label>Adresse email</label>
              <input
                type="email"
                name="email"
                value={formData.email}
                onChange={handleChange}
                placeholder="exemple@isi.sn"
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
            <div className="form-row">
              <label className="checkbox-label">
                <input type="checkbox" /> Se souvenir de moi
              </label>
              <Link to="/forgot-password" className="forgot-link">
                Mot de passe oublié ?
              </Link>
            </div>
            <button type="submit" className="btn-primary" disabled={loading}>
              {loading ? 'Connexion...' : 'Se connecter'}
            </button>
          </form>

          <div className="divider">
            <span></span><p>ou</p><span></span>
          </div>
          <p className="switch-auth">
            Pas encore de compte ?{' '}
            <Link to="/register">Créer un compte</Link>
          </p>
        </div>
      </div>
    </div>
  );
}

export default Login;