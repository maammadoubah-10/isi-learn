import { useState, useEffect } from 'react';
import { noteService } from '../services/noteService';
import { semestreService } from '../services/semestreService';
import Topbar from '../components/Topbar';
import Sidebar from '../components/Sidebar';
import './Dashboard.css';
import './Notes.css';

function Notes() {
  const user = JSON.parse(localStorage.getItem('user') || '{}');

  const [notes, setNotes] = useState([]);
  const [semestres, setSemestres] = useState([]);
  const [activeSemestre, setActiveSemestre] = useState(null);
  const [activeTab, setActiveTab] = useState('notes');
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    fetchData();
  }, []);

  const fetchData = async () => {
    setLoading(true);
    setError('');
    try {
      const [notesData, semestresData] = await Promise.all([
        noteService.getAll(),
        semestreService.getAll(),
      ]);
      setNotes(notesData);
      setSemestres(semestresData);
      if (semestresData.length > 0) {
        setActiveSemestre(semestresData[semestresData.length - 1]);
      }
    } catch (err) {
      console.log('ERREUR:', err.response?.data);
      setError('Erreur lors du chargement des notes.');
    } finally {
      setLoading(false);
    }
  };

  const moyenneGenerale = notes.length > 0
    ? (notes.reduce((acc, n) => acc + parseFloat(n.note || 0), 0) / notes.length).toFixed(2)
    : '—';

  const getMention = (moyenne) => {
    const m = parseFloat(moyenne);
    if (isNaN(m)) return { label: '—', color: 'amber' };
    if (m >= 16) return { label: 'Très Bien', color: 'green' };
    if (m >= 14) return { label: 'Bien', color: 'green' };
    if (m >= 12) return { label: 'Assez Bien', color: 'amber' };
    if (m >= 10) return { label: 'Passable', color: 'amber' };
    return { label: 'Insuffisant', color: 'red' };
  };

  const mention = getMention(moyenneGenerale);

  const notesBySemestre = activeSemestre
    ? notes.filter((n) =>
        n.devoir?.semestre_id === activeSemestre.id ||
        n.devoir?.semestre?.id === activeSemestre.id
      )
    : notes;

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
                <p>Chargement des notes...</p>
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
              {error}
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
              <h1>Notes et Résultats</h1>
              <p>
                {activeSemestre
                  ? `${activeSemestre.nom} · ${activeSemestre.annee || ''}`
                  : 'Tous les semestres'}
              </p>
            </div>
            <button className="btn-outline" onClick={() => window.print()}>
              📄 Télécharger le bulletin
            </button>
          </div>

          {/* STATS */}
          <div className="stats-grid" style={{ gridTemplateColumns: 'repeat(4, 1fr)' }}>
            <div className="stat-card">
              <div className="stat-label">Moyenne générale</div>
              <div className="stat-value green">{moyenneGenerale} / 20</div>
            </div>
            <div className="stat-card">
              <div className="stat-label">Notes enregistrées</div>
              <div className="stat-value amber">{notes.length}</div>
            </div>
            <div className="stat-card">
              <div className="stat-label">Semestres</div>
              <div className="stat-value purple">{semestres.length}</div>
            </div>
            <div className="stat-card">
              <div className="stat-label">Mention</div>
              <div className={`stat-value ${mention.color}`}>{mention.label}</div>
            </div>
          </div>

          {/* FILTRE SEMESTRE */}
          {semestres.length > 0 && (
            <div className="notif-filtres" style={{ marginBottom: '16px' }}>
              <button
                className={`cat-btn ${activeSemestre === null ? 'active' : ''}`}
                onClick={() => setActiveSemestre(null)}
              >
                Tous
              </button>
              {semestres.map((s) => (
                <button
                  key={s.id}
                  className={`cat-btn ${activeSemestre?.id === s.id ? 'active' : ''}`}
                  onClick={() => setActiveSemestre(s)}
                >
                  {s.nom}
                </button>
              ))}
            </div>
          )}

          {/* TABS */}
          <div className="tabs">
            <button
              className={`tab-btn ${activeTab === 'notes' ? 'active' : ''}`}
              onClick={() => setActiveTab('notes')}
            >
              Notes du semestre
            </button>
            <button
              className={`tab-btn ${activeTab === 'historique' ? 'active' : ''}`}
              onClick={() => setActiveTab('historique')}
            >
              Historique
            </button>
          </div>

          {/* NOTES TABLE */}
          {activeTab === 'notes' && (
            <>
              {notesBySemestre.length === 0 ? (
                <div className="empty-state">
                  <div style={{ fontSize: '32px', marginBottom: '8px' }}>📊</div>
                  <p>Aucune note disponible pour ce semestre.</p>
                </div>
              ) : (
                <>
                  <div className="table-wrap">
                    <table>
                      <thead>
                        <tr>
                          <th>Devoir</th>
                          <th>Matière</th>
                          <th>Type</th>
                          <th>Semestre</th>
                          <th>Note</th>
                          <th>Mention</th>
                        </tr>
                      </thead>
                      <tbody>
                        {notesBySemestre.map((n) => {
                          const m = getMention(n.note);
                          return (
                            <tr key={n.id}>
                              <td>
                                <strong>{n.devoir?.titre || 'Devoir'}</strong>
                              </td>
                              <td style={{ color: 'var(--gray-400)' }}>
                                {n.devoir?.matiere?.nom || '—'}
                              </td>
                              <td>
                                <span className="tag amber">
                                  {n.devoir?.type?.nom || n.devoir?.type_devoir?.nom || '—'}
                                </span>
                              </td>
                              <td style={{ color: 'var(--gray-400)' }}>
                                {n.devoir?.semestre?.nom || '—'}
                              </td>
                              <td>
                                <strong style={{
                                  color: parseFloat(n.note) >= 10
                                    ? 'var(--green-400)'
                                    : '#f09595'
                                }}>
                                  {parseFloat(n.note).toFixed(2)} / 20
                                </strong>
                              </td>
                              <td>
                                <span className={`tag ${m.color}`}>{m.label}</span>
                              </td>
                            </tr>
                          );
                        })}
                      </tbody>
                    </table>
                  </div>

                  {/* GRAPHIQUE */}
                  <div className="notes-chart">
                    <h3>Aperçu des notes</h3>
                    <div className="chart-bars">
                      {notesBySemestre.map((n) => {
                        const pct = Math.round((parseFloat(n.note) / 20) * 100);
                        const color = parseFloat(n.note) >= 14
                          ? 'green'
                          : parseFloat(n.note) >= 10
                            ? 'amber'
                            : 'red';
                        return (
                          <div className="chart-bar-item" key={n.id}>
                            <div className="chart-bar-wrap">
                              <div
                                className={`chart-bar-fill ${color}`}
                                style={{ height: `${pct}%` }}
                              ></div>
                            </div>
                            <div className="chart-bar-value">
                              {parseFloat(n.note).toFixed(1)}
                            </div>
                            <div className="chart-bar-label">
                              {n.devoir?.matiere?.nom?.split(' ')[0] || 'Devoir'}
                            </div>
                          </div>
                        );
                      })}
                    </div>
                  </div>
                </>
              )}
            </>
          )}

          {/* HISTORIQUE */}
          {activeTab === 'historique' && (
            <>
              {semestres.length === 0 ? (
                <div className="empty-state">
                  <div style={{ fontSize: '32px', marginBottom: '8px' }}>📅</div>
                  <p>Aucun historique disponible.</p>
                </div>
              ) : (
                <div className="table-wrap">
                  <table>
                    <thead>
                      <tr>
                        <th>Semestre</th>
                        <th>Année</th>
                        <th>Crédits</th>
                        <th>Statut</th>
                      </tr>
                    </thead>
                    <tbody>
                      {semestres.map((s) => (
                        <tr key={s.id}>
                          <td><strong>{s.nom}</strong></td>
                          <td style={{ color: 'var(--gray-400)' }}>{s.annee || '—'}</td>
                          <td>{s.credit_total || '—'}</td>
                          <td>
                            <span className="tag green">Validé</span>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              )}
            </>
          )}

        </main>
      </div>
    </div>
  );
}

export default Notes;