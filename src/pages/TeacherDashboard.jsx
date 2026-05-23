import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import Topbar from '../components/Topbar';
import Sidebar from '../components/Sidebar';
import { matiereService } from '../services/matiereService';
import { devoirService } from '../services/devoirService';
import { soumissionService } from '../services/soumissionService';
import './Dashboard.css';
import './TeacherDashboard.css';

function TeacherDashboard() {
  const navigate = useNavigate();
  const user = JSON.parse(localStorage.getItem('user') || '{}');

  const [matieres, setMatieres] = useState([]);
  const [devoirs, setDevoirs] = useState([]);
  const [soumissions, setSoumissions] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchData();
  }, []);

  const fetchData = async () => {
    try {
      const matiereData = await matiereService.getAll();
      const mesMatieres = matiereData.filter(
        (m) => m.professeur_id === user.id || m.professeur?.id === user.id
      );
      setMatieres(mesMatieres);

      // Récupérer les devoirs de toutes les matières de l'enseignant
      const devoirData = await devoirService.getAll();
      const mesDevoirs = devoirData.filter(d => {
        const matiere = mesMatieres.find(m => m.id === d.matiere_id);
        return matiere !== undefined;
      });
      setDevoirs(mesDevoirs);

      // Récupérer les soumissions de l'enseignant
      const soumissionData = await soumissionService.getAll({ professeur_id: user.id });
      setSoumissions(soumissionData);
    } catch (err) {
      console.error('Erreur chargement données:', err);
    } finally {
      setLoading(false);
    }
  };

  // Devoirs mock en attendant l'API devoirs
  const mockDevoirs = [
    { id: 1, etudiant: 'Amina Diallo', devoir: 'TP React — Composants', cours: 'React', date: '5 Avr 2026', statut: 'À corriger' },
    { id: 2, etudiant: 'Moussa Sall', devoir: 'TP React — Composants', cours: 'React', date: '5 Avr 2026', statut: 'À corriger' },
    { id: 3, etudiant: 'Fatou Ba', devoir: 'TP React — Composants', cours: 'React', date: '4 Avr 2026', statut: 'Corrigé', note: '16/20' },
  ];

  // Compter les soumissions en attente de correction
  const soumissionsEnAttente = soumissions.filter(s => s.statut === 'soumis').length;

  return (
    <div className="dashboard-wrapper">
      <Topbar role="enseignant" />
      <div className="dashboard-body">
        <Sidebar role="enseignant" />
        <main className="main-content">

          <div className="main-header">
            <div>
              <h1>Bonjour, {user.prenom ? `M. ${user.prenom} ${user.nom}` : 'Enseignant'} !</h1>
              <p>
                {loading ? 'Chargement...' : `${matieres.length} cours actif${matieres.length > 1 ? 's' : ''}`}
              </p>
            </div>
            <button
              className="btn-primary"
              onClick={() => navigate('/dashboard/teacher/cours')}
            >
              + Gérer mes cours
            </button>
          </div>

          {/* STATS */}
          <div className="stats-grid">
            <div className="stat-card">
              <div className="stat-label">Cours actifs</div>
              <div className="stat-value green">{loading ? '…' : matieres.length}</div>
            </div>
            <div className="stat-card">
              <div className="stat-label">Devoirs à corriger</div>
              <div className="stat-value" style={{ color: '#f09595' }}>
                {soumissionsEnAttente}
              </div>
            </div>
            <div className="stat-card">
              <div className="stat-label">Coefficient total</div>
              <div className="stat-value amber">
                {loading ? '…' : matieres.reduce((a, m) => a + m.coefficient, 0)}
              </div>
            </div>
          </div>

          {/* ACTIONS RAPIDES */}
          <div className="quick-actions">
            <button className="quick-action-btn" onClick={() => navigate('/dashboard/teacher/cours')}>
              <span>📚</span>
              <div>
                <div className="qa-title">Mes cours</div>
                <div className="qa-sub">{loading ? '…' : `${matieres.length} cours`}</div>
              </div>
            </button>
            <button className="quick-action-btn" onClick={() => navigate('/dashboard/teacher/quiz/create')}>
              <span>✏️</span>
              <div>
                <div className="qa-title">Créer un quiz</div>
                <div className="qa-sub">Questions & évaluations</div>
              </div>
            </button>
            <button className="quick-action-btn" onClick={() => navigate('/dashboard/teacher/devoirs')}>
              <span>📝</span>
              <div>
                <div className="qa-title">Corriger devoirs</div>
                <div className="qa-sub">{soumissionsEnAttente} en attente</div>
              </div>
            </button>
            <button className="quick-action-btn" onClick={() => navigate('/dashboard/teacher/etudiants')}>
              <span>👥</span>
              <div>
                <div className="qa-title">Suivi étudiants</div>
                <div className="qa-sub">Progression & stats</div>
              </div>
            </button>
          </div>

          {/* MES COURS ACTIFS */}
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '12px' }}>
            <h2 className="section-label" style={{ margin: 0 }}>Mes cours actifs</h2>
            <button className="btn-outline btn-sm" onClick={() => navigate('/dashboard/teacher/cours')}>
              Voir tous →
            </button>
          </div>
          <div className="table-wrap" style={{ marginBottom: '24px' }}>
            <table>
              <thead>
                <tr>
                  <th>Cours</th>
                  <th>Coefficient</th>
                  <th>Actions</th>
                </tr>
              </thead>
              <tbody>
                {loading ? (
                  <tr><td colSpan="3" style={{ textAlign: 'center', color: 'var(--gray-400)', padding: '20px' }}>Chargement...</td></tr>
                ) : matieres.length === 0 ? (
                  <tr>
                    <td colSpan="3" style={{ textAlign: 'center', color: 'var(--gray-400)', padding: '20px' }}>
                      Aucun cours.{' '}
                      <span
                        style={{ color: 'var(--green-400)', cursor: 'pointer', textDecoration: 'underline' }}
                        onClick={() => navigate('/dashboard/teacher/cours')}
                      >
                        Créer un cours
                      </span>
                    </td>
                  </tr>
                ) : (
                  matieres.slice(0, 5).map((m) => (
                    <tr key={m.id}>
                      <td><strong>{m.nom}</strong></td>
                      <td>
                        <span className="tag green">Coef. {m.coefficient}</span>
                      </td>
                      <td>
                        <div style={{ display: 'flex', gap: '8px' }}>
                          <button
                            className="btn-outline btn-sm"
                            onClick={() => navigate('/dashboard/teacher/cours')}
                          >
                            Gérer
                          </button>
                          <button
                            className="btn-outline btn-sm"
                            onClick={() => navigate('/dashboard/teacher/etudiants')}
                          >
                            Étudiants
                          </button>
                        </div>
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>

          {/* DEVOIRS CRÉÉS */}
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '12px' }}>
            <h2 className="section-label" style={{ margin: 0 }}>Devoirs créés à corriger</h2>
            <button className="btn-outline btn-sm" onClick={() => navigate('/dashboard/teacher/devoirs')}>
              Voir tous →
            </button>
          </div>
          <div className="table-wrap" style={{ marginBottom: '24px' }}>
            <table>
              <thead>
                <tr>
                  <th>Devoir</th>
                  <th>Matière</th>
                  <th>Date limite</th>
                  <th>Soumissions</th>
                  <th>Actions</th>
                </tr>
              </thead>
              <tbody>
                {loading ? (
                  <tr><td colSpan="5" style={{ textAlign: 'center', color: 'var(--gray-400)', padding: '20px' }}>Chargement...</td></tr>
                ) : devoirs.length === 0 ? (
                  <tr>
                    <td colSpan="5" style={{ textAlign: 'center', color: 'var(--gray-400)', padding: '20px' }}>
                      Aucun devoir créé.{' '}
                      <span
                        style={{ color: 'var(--green-400)', cursor: 'pointer', textDecoration: 'underline' }}
                        onClick={() => navigate('/dashboard/teacher/devoirs')}
                      >
                        Créer un devoir
                      </span>
                    </td>
                  </tr>
                ) : (
                  devoirs.slice(0, 5).map((d) => {
                    const matiere = matieres.find(m => m.id === d.matiere_id);
                    const devoirSoumissions = soumissions.filter(s => s.devoir_id === d.id);
                    const soumisCount = devoirSoumissions.filter(s => s.statut === 'soumis').length;
                    
                    return (
                      <tr key={d.id}>
                        <td><strong>{d.titre}</strong></td>
                        <td>{matiere?.nom || 'Matière inconnue'}</td>
                        <td style={{ color: 'var(--gray-400)' }}>
                          {new Date(d.date).toLocaleDateString('fr-FR', { day: 'numeric', month: 'short', year: 'numeric' })}
                        </td>
                        <td>
                          <span className="tag blue">{soumisCount} soumise{soumisCount > 1 ? 's' : ''}</span>
                        </td>
                        <td>
                          <button
                            className="btn-sm btn-primary"
                            onClick={() => navigate('/dashboard/teacher/devoirs')}
                          >
                            Corriger
                          </button>
                        </td>
                      </tr>
                    );
                  })
                )}
              </tbody>
            </table>
          </div>

          {/* DEVOIRS RÉCENTS */}
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '12px' }}>
            <h2 className="section-label" style={{ margin: 0 }}>Devoirs récents soumis</h2>
            <button className="btn-outline btn-sm" onClick={() => navigate('/dashboard/teacher/devoirs')}>
              Voir tous →
            </button>
          </div>
          <div className="table-wrap">
            <table>
              <thead>
                <tr>
                  <th>Étudiant</th>
                  <th>Devoir</th>
                  <th>Soumis le</th>
                  <th>Statut</th>
                  <th>Action</th>
                </tr>
              </thead>
              <tbody>
                {loading ? (
                  <tr><td colSpan="5" style={{ textAlign: 'center', color: 'var(--gray-400)', padding: '20px' }}>Chargement...</td></tr>
                ) : soumissions.length === 0 ? (
                  <tr>
                    <td colSpan="5" style={{ textAlign: 'center', color: 'var(--gray-400)', padding: '20px' }}>
                      Aucune soumission pour le moment.
                    </td>
                  </tr>
                ) : (
                  soumissions.slice(0, 5).map((s) => (
                    <tr key={s.id}>
                      <td>{s.etudiant?.prenom} {s.etudiant?.nom}</td>
                      <td>{s.devoir?.titre}</td>
                      <td style={{ color: 'var(--gray-400)' }}>
                        {new Date(s.date_soumission).toLocaleDateString('fr-FR', { day: 'numeric', month: 'short', year: 'numeric' })}
                      </td>
                      <td>
                        {s.statut === 'corrige' ? (
                          <span className="tag green">Corrigé — {s.note}/20</span>
                        ) : (
                          <span className="tag amber">À corriger</span>
                        )}
                      </td>
                      <td>
                        <button
                          className={`btn-sm ${s.statut === 'soumis' ? 'btn-primary' : 'btn-outline'}`}
                          onClick={() => navigate('/dashboard/teacher/devoirs')}
                        >
                          {s.statut === 'soumis' ? 'Corriger' : 'Voir'}
                        </button>
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>

        </main>
      </div>
    </div>
  );
}

export default TeacherDashboard;