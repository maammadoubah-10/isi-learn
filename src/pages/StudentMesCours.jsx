import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import Topbar from '../components/Topbar';
import Sidebar from '../components/Sidebar';
import { matiereService } from '../services/matiereService';
import api from '../services/api';
import './Dashboard.css';
import './MesCours.css';

const EMOJIS = ['⚛️', '🗄️', '🧠', '🌐', '🐍', '🔐', '📱', '🏗️', '📊', '🎯'];
const COLORS = ['green', 'amber', 'purple', 'teal', 'red'];

function StudentMesCours() {
  const navigate = useNavigate();
  const user = JSON.parse(localStorage.getItem('user') || '{}');

  const [matieres, setMatieres] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [search, setSearch] = useState('');
  const [classe, setClasse] = useState(null);

  useEffect(() => {
    fetchData();
  }, []);

  const fetchData = async () => {
    try {
      setLoading(true);
      setError(null);

      // Récupérer l'étudiant pour obtenir sa classe
      const etudiantsRes = await api.get('/etudiants');
      const etudiant = etudiantsRes.data.find(e => e.user_id === user.id);

      if (etudiant) {
        setClasse(etudiant.classe_id);
        
        // Récupérer les matières selon la classe
        const all = await matiereService.getAll();
        
        // Si l'étudiant a une classe, filtrer les matières
        if (etudiant.classe_id) {
          // Essayer d'obtenir les matières via la classe
          try {
            const response = await api.get(`/classes/${etudiant.classe_id}/matieres`);
            setMatieres(response.data || []);
          } catch {
            // Fallback : afficher toutes les matières si pas d'endpoint spécifique
            setMatieres(all);
          }
        } else {
          // L'étudiant n'a pas de classe, afficher toutes les matières
          setMatieres(all);
        }
      } else {
        // Pas d'étudiant trouvé, afficher toutes les matières
        const all = await matiereService.getAll();
        setMatieres(all);
      }
    } catch (err) {
      console.error('Erreur chargement courses:', err);
      setError('Impossible de charger les cours.');
      // Fallback : charger toutes les matières
      try {
        const all = await matiereService.getAll();
        setMatieres(all);
      } catch {
        setError('Erreur lors du chargement des cours.');
      }
    } finally {
      setLoading(false);
    }
  };

  const filtered = matieres.filter((m) =>
    m.nom?.toLowerCase().includes(search.toLowerCase())
  );

  const getEmoji = (index) => EMOJIS[index % EMOJIS.length];
  const getColor = (index) => COLORS[index % COLORS.length];

  return (
    <div className="dashboard-wrapper">
      <Topbar role="etudiant" />
      <div className="dashboard-body">
        <Sidebar role="etudiant" />
        <main className="main-content">

          <div className="main-header">
            <div>
              <h1>Mes cours</h1>
              <p>{filtered.length} cours disponible{filtered.length > 1 ? 's' : ''}</p>
            </div>
            <button className="btn-outline btn-sm" onClick={fetchData}>
              🔄 Actualiser
            </button>
          </div>

          {/* STATS */}
          <div className="stats-grid" style={{ gridTemplateColumns: 'repeat(2, 1fr)', marginBottom: '20px' }}>
            <div className="stat-card">
              <div className="stat-label">Cours inscrits</div>
              <div className="stat-value green">{matieres.length}</div>
            </div>
            <div className="stat-card">
              <div className="stat-label">Coefficient total</div>
              <div className="stat-value amber">
                {matieres.reduce((a, m) => a + (m.coefficient || 0), 0)}
              </div>
            </div>
          </div>

          {/* RECHERCHE */}
          <div style={{ marginBottom: '20px' }}>
            <input
              type="text"
              placeholder="🔍 Rechercher un cours..."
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

          {/* CONTENU */}
          {loading ? (
            <div style={{ textAlign: 'center', padding: '40px', color: 'var(--gray-400)' }}>
              ⏳ Chargement de vos cours...
            </div>
          ) : error ? (
            <div style={{ textAlign: 'center', padding: '40px', color: '#f09595' }}>
              ⚠️ {error}
            </div>
          ) : filtered.length === 0 ? (
            <div style={{ textAlign: 'center', padding: '40px', color: 'var(--gray-400)' }}>
              <div style={{ fontSize: '40px', marginBottom: '12px' }}>📚</div>
              <p>{search ? 'Aucun cours trouvé.' : 'Vous n\'êtes pas inscrit à des cours pour le moment.'}</p>
            </div>
          ) : (
            <div className="table-wrap">
              <table style={{ width: '100%' }}>
                <thead>
                  <tr>
                    <th>Cours</th>
                    <th>Professeur</th>
                    <th>Coefficient</th>
                    <th>Actions</th>
                  </tr>
                </thead>
                <tbody>
                  {filtered.map((matiere) => (
                    <tr key={matiere.id}>
                      <td>
                        <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
                          <div style={{
                            fontSize: '20px',
                            width: '40px',
                            height: '40px',
                            borderRadius: '6px',
                            background: 'var(--gray-100)',
                            display: 'flex',
                            alignItems: 'center',
                            justifyContent: 'center',
                          }}>
                            {getEmoji(filtered.indexOf(matiere))}
                          </div>
                          <div>
                            <strong style={{ display: 'block' }}>{matiere.nom}</strong>
                            <span style={{ fontSize: '12px', color: 'var(--gray-400)' }}>
                              ID: {matiere.id}
                            </span>
                          </div>
                        </div>
                      </td>
                      <td>
                        <div>
                          <strong>{matiere.professeur?.prenom} {matiere.professeur?.nom}</strong>
                          <br />
                          <span style={{ fontSize: '12px', color: 'var(--gray-400)' }}>
                            {matiere.professeur?.email}
                          </span>
                        </div>
                      </td>
                      <td>
                        <span className="tag green">Coef. {matiere.coefficient}</span>
                      </td>
                      <td>
                        <button
                          className="btn-sm btn-primary"
                          onClick={() => navigate(`/cours/${matiere.id}`)}
                        >
                          Accéder →
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}

        </main>
      </div>
    </div>
  );
}

export default StudentMesCours;
