import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import Topbar from '../components/Topbar';
import Sidebar from '../components/Sidebar';
import { matiereService } from '../services/matiereService';
import { devoirService } from '../services/devoirService';
import { noteService } from '../services/noteService';
import './Dashboard.css';

function StudentDashboard() {
  const navigate = useNavigate();
  const user = JSON.parse(localStorage.getItem('user') || '{}');

  const [matieres, setMatieres] = useState([]);
  const [devoirs, setDevoirs] = useState([]);
  const [notes, setNotes] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    fetchData();
  }, []);

  const fetchData = async () => {
    setLoading(true);
    setError('');
    try {
      const [matieresData, devoirsData, notesData] = await Promise.all([
        matiereService.getAll(),
        devoirService.getAll(),
        noteService.getAll(),
      ]);
      setMatieres(matieresData);
      setDevoirs(devoirsData);
      setNotes(notesData);
    } catch (err) {
      console.log('ERREUR:', err.response?.data);
      setError('Erreur lors du chargement des données.');
    } finally {
      setLoading(false);
    }
  };

  const moyenneGenerale = notes.length > 0
    ? (notes.reduce((acc, n) => acc + parseFloat(n.note || 0), 0) / notes.length).toFixed(1)
    : '—';

  const colors = ['green', 'amber', 'purple'];
  const emojis = ['📚', '🗄️', '🧠', '🌐', '🐍', '🔐'];

  if (loading) {
    return (
      <div className="dashboard-wrapper">
        <Topbar role="etudiant" />
        <div className="dashboard-body">
          <Sidebar role="etudiant" />
          <main className="main-content">
            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', height: '300px' }}>
              <div style={{ textAlign: 'center', color: 'var(--gray-400)' }}>
                <div style={{ fontSize: '32px', marginBottom: '12px' }}>⏳</div>
                <p>Chargement en cours...</p>
              </div>
            </div>
          </main>
        </div>
      </div>
    );
  }

  return (
    <div className="dashboard-wrapper">
      <Topbar role="etudiant" />
      <div className="dashboard-body">
        <Sidebar role="etudiant" />
        <main className="main-content">

          {error && (
            <div className="alert-error" style={{ marginBottom: '16px' }}>
              {error} —
              <button
                onClick={fetchData}
                style={{ color: 'var(--green-400)', background: 'none', border: 'none', cursor: 'pointer', marginLeft: '8px' }}
              >
                Réessayer
              </button>
            </div>
          )}

          <div className="main-header">
            <div>
              <h1>Bonjour, {user.prenom || user.name || 'Étudiant'} !</h1>
              <p>Bienvenue sur votre espace de travail.</p>
            </div>
            <button className="btn-outline" onClick={fetchData}>
              Actualiser
            </button>
          </div>

          {/* STATS */}
          <div className="stats-grid">
            <div className="stat-card">
              <div className="stat-label">Matières</div>
              <div className="stat-value green">{matieres.length}</div>
            </div>
            <div className="stat-card">
              <div className="stat-label">Moyenne générale</div>
              <div className="stat-value amber">{moyenneGenerale}</div>
              {notes.length > 0 && (
                <div className="progress-bar">
                  <div
                    className="progress-fill amber"
                    style={{ width: `${(parseFloat(moyenneGenerale) / 20) * 100}%` }}
                  ></div>
                </div>
              )}
            </div>
            <div className="stat-card">
              <div className="stat-label">Devoirs</div>
              <div className="stat-value purple">{devoirs.length}</div>
            </div>
          </div>

          {/* MATIÈRES */}
          <h2 className="section-label">Mes matières</h2>
          {matieres.length === 0 ? (
            <div className="empty-state">
              <div style={{ fontSize: '32px', marginBottom: '8px' }}>📚</div>
              <p>Aucune matière disponible.</p>
            </div>
          ) : (
            <div className="cours-grid">
              {matieres.slice(0, 3).map((matiere, index) => (
                <div className="cours-card" key={matiere.id}>
                  <div
                    className={`cours-thumb ${colors[index % colors.length]}`}
                    style={{ fontSize: '28px' }}
                  >
                    {emojis[index % emojis.length]}
                  </div>
                  <div className="cours-body">
                    <div className="cours-title">{matiere.nom}</div>
                    <div className="cours-teacher">
                      {matiere.description || matiere.code || 'Matière'}
                    </div>
                    <div style={{ marginTop: '8px' }}>
                      <span className={`tag ${colors[index % colors.length]}`}>
                        {matiere.credit || matiere.credits || '—'} crédits
                      </span>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          )}

          {/* DEVOIRS */}
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '12px' }}>
            <h2 className="section-label" style={{ margin: 0 }}>Devoirs à rendre</h2>
            <button
              className="btn-outline btn-sm"
              onClick={() => navigate('/dashboard/student/devoirs')}
            >
              Voir tous →
            </button>
          </div>

          {devoirs.length === 0 ? (
            <div className="empty-state">
              <div style={{ fontSize: '32px', marginBottom: '8px' }}>📝</div>
              <p>Aucun devoir disponible.</p>
            </div>
          ) : (
            <div className="table-wrap" style={{ marginBottom: '24px' }}>
              <table>
                <thead>
                  <tr>
                    <th>Titre</th>
                    <th>Matière</th>
                    <th>Type</th>
                    <th>Date</th>
                    <th>Action</th>
                  </tr>
                </thead>
                <tbody>
                  {devoirs.slice(0, 5).map((devoir) => (
                    <tr key={devoir.id}>
                      <td><strong>{devoir.titre || 'Devoir'}</strong></td>
                      <td style={{ color: 'var(--gray-400)' }}>
                        {devoir.matiere?.nom || '—'}
                      </td>
                      <td>
                        <span className="tag amber">
                          {devoir.type?.nom || devoir.type_devoir?.nom || '—'}
                        </span>
                      </td>
                      <td style={{ color: 'var(--amber-200)' }}>
                        {devoir.date || '—'}
                      </td>
                      <td>
                        <button
                          className="btn-outline btn-sm"
                          onClick={() => navigate(`/devoir/${devoir.id}`)}
                        >
                          Voir
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}

          {/* NOTES */}
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '12px' }}>
            <h2 className="section-label" style={{ margin: 0 }}>Mes dernières notes</h2>
            <button
              className="btn-outline btn-sm"
              onClick={() => navigate('/dashboard/student/notes')}
            >
              Voir toutes →
            </button>
          </div>

          {notes.length === 0 ? (
            <div className="empty-state">
              <div style={{ fontSize: '32px', marginBottom: '8px' }}>📊</div>
              <p>Aucune note disponible.</p>
            </div>
          ) : (
            <div className="table-wrap">
              <table>
                <thead>
                  <tr>
                    <th>Devoir</th>
                    <th>Matière</th>
                    <th>Semestre</th>
                    <th>Note</th>
                  </tr>
                </thead>
                <tbody>
                  {notes.slice(0, 5).map((note) => (
                    <tr key={note.id}>
                      <td>{note.devoir?.titre || 'Devoir'}</td>
                      <td style={{ color: 'var(--gray-400)' }}>
                        {note.devoir?.matiere?.nom || '—'}
                      </td>
                      <td style={{ color: 'var(--gray-400)' }}>
                        {note.devoir?.semestre?.nom || note.devoir?.semestre?.annee || '—'}
                      </td>
                      <td>
                        <strong style={{
                          color: parseFloat(note.note) >= 10
                            ? 'var(--green-400)'
                            : '#f09595'
                        }}>
                          {parseFloat(note.note).toFixed(2)} / 20
                        </strong>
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

export default StudentDashboard;