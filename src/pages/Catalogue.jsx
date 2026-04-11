import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import Topbar from '../components/Topbar';
import Sidebar from '../components/Sidebar';
import { matiereService } from '../services/matiereService';
import './Dashboard.css';
import './Catalogue.css';

const EMOJIS = ['⚛️', '🗄️', '🧠', '🌐', '🐍', '🔐', '📱', '🏗️', '📊', '🎯'];
const COLORS = ['green', 'amber', 'purple', 'teal', 'red'];

function Catalogue() {
  const [matieres, setMatieres] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [search, setSearch] = useState('');
  const navigate = useNavigate();

  useEffect(() => {
    fetchMatieres();
  }, []);

  const fetchMatieres = async () => {
    try {
      setLoading(true);
      setError(null);
      const data = await matiereService.getAll();
      setMatieres(data);
    } catch (err) {
      setError('Impossible de charger les cours.');
    } finally {
      setLoading(false);
    }
  };

  const getEmoji = (id) => EMOJIS[id % EMOJIS.length];
  const getColor = (id) => COLORS[id % COLORS.length];

  const filtered = matieres.filter((m) =>
    m.nom.toLowerCase().includes(search.toLowerCase()) ||
    (m.professeur?.profil?.nom || '').toLowerCase().includes(search.toLowerCase()) ||
    (m.professeur?.profil?.prenom || '').toLowerCase().includes(search.toLowerCase())
  );

  const getProfName = (m) => {
    if (m.professeur?.profil) {
      const p = m.professeur.profil;
      return `${p.prenom || ''} ${p.nom || ''}`.trim();
    }
    return m.professeur?.name || 'Enseignant';
  };

  return (
    <div className="dashboard-wrapper">
      <Topbar role="etudiant" />
      <div className="dashboard-body">
        <Sidebar role="etudiant" />
        <main className="main-content">
          <div className="main-header">
            <div>
              <h1>Catalogue des cours</h1>
              <p>{loading ? 'Chargement...' : `${filtered.length} cours disponible${filtered.length > 1 ? 's' : ''}`}</p>
            </div>
            <input
              className="search-input"
              type="text"
              placeholder="Rechercher un cours, enseignant..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
            />
          </div>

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
              <div style={{ fontSize: '40px', marginBottom: '12px' }}>🔍</div>
              <p>Aucun cours trouvé.</p>
            </div>
          ) : (
            <div className="cours-grid" style={{ gridTemplateColumns: 'repeat(4, 1fr)' }}>
              {filtered.map((m) => (
                <div
                  className="cours-card"
                  key={m.id}
                  onClick={() => navigate(`/cours/${m.id}`)}
                  style={{ cursor: 'pointer' }}
                >
                  <div className={`cours-thumb ${getColor(m.id)}`} style={{ height: '90px', fontSize: '32px' }}>
                    {getEmoji(m.id)}
                  </div>
                  <div className="cours-body">
                    <div className="cours-title">{m.nom}</div>
                    <div className="cours-teacher">{getProfName(m)}</div>
                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginTop: '10px' }}>
                      <span className={`tag ${getColor(m.id)}`}>Coef. {m.coefficient}</span>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          )}
        </main>
      </div>
    </div>
  );
}

export default Catalogue;