import { useState, useEffect } from 'react';
import Topbar from '../components/Topbar';
import Sidebar from '../components/Sidebar';
import { etudiantService } from '../services/etudiantService';
import { noteService } from '../services/noteService';
import './Dashboard.css';
import './SuiviEtudiants.css';

function SuiviEtudiants() {
  const [etudiants, setEtudiants] = useState([]);
  const [notes, setNotes] = useState([]);
  const [search, setSearch] = useState('');
  const [filtreLevel, setFiltreLevel] = useState('tous');
  const [modalEtudiant, setModalEtudiant] = useState(null);
  const [notesEtudiant, setNotesEtudiant] = useState([]);
  const [loading, setLoading] = useState(true);
  const [loadingNotes, setLoadingNotes] = useState(false);
  const [error, setError] = useState('');

  useEffect(() => {
    fetchData();
  }, []);

  const fetchData = async () => {
  setLoading(true);
  setError('');
  try {
    const [etudiantsData, notesData] = await Promise.all([
      etudiantService.getAll(),
      noteService.getAll(),
    ]);

    console.log('ETUDIANTS RAW:', etudiantsData);
    console.log('NOTES RAW:', notesData);

    const etudiants = Array.isArray(etudiantsData)
      ? etudiantsData
      : etudiantsData.data || [];

    const notes = Array.isArray(notesData)
      ? notesData
      : notesData.data || [];

    setEtudiants(etudiants);
    setNotes(notes);
  } catch (err) {
    console.log('ERREUR:', err.response?.data);
    setError('Erreur lors du chargement des données.');
  } finally {
    setLoading(false);
  }
};
  const getMoyenneEtudiant = (etudiantId) => {
    const notesEtud = notes.filter((n) => n.etudiant_id === etudiantId);
    if (notesEtud.length === 0) return null;
    const total = notesEtud.reduce((acc, n) => acc + parseFloat(n.note || 0), 0);
    return (total / notesEtud.length).toFixed(1);
  };

  const getStatutEtudiant = (moyenne) => {
    if (moyenne === null) return { label: 'Pas de notes', color: 'gray' };
    const m = parseFloat(moyenne);
    if (m >= 16) return { label: 'Excellent', color: 'green' };
    if (m >= 12) return { label: 'En avance', color: 'green' };
    if (m >= 10) return { label: 'En retard', color: 'amber' };
    return { label: 'A risque', color: 'red' };
  };

  const getInitiales = (nom, prenom) => {
    return ((prenom?.[0] || '') + (nom?.[0] || '')).toUpperCase();
  };

  const ouvrirModal = async (etudiant) => {
    setModalEtudiant(etudiant);
    setLoadingNotes(true);
    try {
      const data = await noteService.getByEtudiant(etudiant.id);
      setNotesEtudiant(data);
    } catch (err) {
      setNotesEtudiant([]);
    } finally {
      setLoadingNotes(false);
    }
  };

  const levels = [...new Set(etudiants.map((e) => e.level))];

  const filtres = etudiants.filter((e) => {
    const matchSearch =
      e.nom?.toLowerCase().includes(search.toLowerCase()) ||
      e.prenom?.toLowerCase().includes(search.toLowerCase()) ||
      e.matricule?.toLowerCase().includes(search.toLowerCase());
    const matchLevel = filtreLevel === 'tous' || e.level === filtreLevel;
    return matchSearch && matchLevel;
  });

  const moyenneGenerale = etudiants.length > 0
    ? (() => {
        const moyennes = etudiants
          .map((e) => getMoyenneEtudiant(e.id))
          .filter((m) => m !== null)
          .map((m) => parseFloat(m));
        if (moyennes.length === 0) return '—';
        return (moyennes.reduce((a, b) => a + b, 0) / moyennes.length).toFixed(1);
      })()
    : '—';

  const aRisqueCount = etudiants.filter((e) => {
    const m = getMoyenneEtudiant(e.id);
    return m !== null && parseFloat(m) < 10;
  }).length;

  if (loading) {
    return (
      <div className="dashboard-wrapper">
        <Topbar role="enseignant" />
        <div className="dashboard-body">
          <Sidebar role="enseignant" />
          <main className="main-content">
            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', height: '300px' }}>
              <div style={{ textAlign: 'center', color: 'var(--gray-400)' }}>
                <div style={{ fontSize: '32px', marginBottom: '12px' }}>⏳</div>
                <p>Chargement des étudiants...</p>
              </div>
            </div>
          </main>
        </div>
      </div>
    );
  }

  return (
    <div className="dashboard-wrapper">
      <Topbar role="enseignant" />
      <div className="dashboard-body">
        <Sidebar role="enseignant" />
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
              <h1>Suivi des étudiants</h1>
              <p>{etudiants.length} étudiant(s) au total</p>
            </div>
            <button className="btn-outline" onClick={fetchData}>
              Actualiser
            </button>
          </div>

          {/* STATS */}
          <div className="stats-grid" style={{ gridTemplateColumns: 'repeat(4, 1fr)', marginBottom: '20px' }}>
            <div className="stat-card">
              <div className="stat-label">Total étudiants</div>
              <div className="stat-value green">{etudiants.length}</div>
            </div>
            <div className="stat-card">
              <div className="stat-label">Moyenne générale</div>
              <div className="stat-value amber">{moyenneGenerale}</div>
            </div>
            <div className="stat-card">
              <div className="stat-label">Notes enregistrées</div>
              <div className="stat-value purple">{notes.length}</div>
            </div>
            <div className="stat-card">
              <div className="stat-label">A risque</div>
              <div className="stat-value" style={{ color: '#f09595' }}>{aRisqueCount}</div>
            </div>
          </div>

          {/* FILTRES */}
          <div className="se-filtres">
            <input
              className="search-input"
              type="text"
              placeholder="Rechercher par nom, prénom, matricule..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
            />
            <select
              className="gd-select"
              value={filtreLevel}
              onChange={(e) => setFiltreLevel(e.target.value)}
            >
              <option value="tous">Tous les niveaux</option>
              {levels.map((level) => (
                <option key={level} value={level}>{level}</option>
              ))}
            </select>
          </div>

          {/* TABLE */}
          {filtres.length === 0 ? (
            <div className="empty-state">
              <div style={{ fontSize: '32px', marginBottom: '8px' }}>👥</div>
              <p>Aucun étudiant trouvé.</p>
            </div>
          ) : (
            <div className="table-wrap">
              <table>
                <thead>
                  <tr>
                    <th>Étudiant</th>
                    <th>Matricule</th>
                    <th>Email</th>
                    <th>Niveau</th>
                    <th>Moyenne</th>
                    <th>Statut</th>
                    <th>Détail</th>
                  </tr>
                </thead>
                <tbody>
                  {filtres.map((e) => {
                    const moyenne = getMoyenneEtudiant(e.id);
                    const statut = getStatutEtudiant(moyenne);
                    return (
                      <tr key={e.id}>
                        <td>
                          <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
                            <div className="etudiant-avatar">
                              {getInitiales(e.nom, e.prenom)}
                            </div>
                            <div>
                              <div style={{ fontWeight: 500 }}>{e.prenom} {e.nom}</div>
                            </div>
                          </div>
                        </td>
                        <td style={{ color: 'var(--gray-400)', fontFamily: 'monospace' }}>
                          {e.matricule}
                        </td>
                        <td style={{ color: 'var(--gray-400)' }}>{e.email}</td>
                        <td>
                          <span className="tag green">{e.level}</span>
                        </td>
                        <td>
                          {moyenne !== null ? (
                            <strong style={{ color: parseFloat(moyenne) >= 10 ? 'var(--green-400)' : '#f09595' }}>
                              {moyenne} / 20
                            </strong>
                          ) : (
                            <span style={{ color: 'var(--gray-400)' }}>—</span>
                          )}
                        </td>
                        <td>
                          <span className={'tag ' + statut.color}>{statut.label}</span>
                        </td>
                        <td>
                          <button
                            className="btn-sm btn-outline"
                            onClick={() => ouvrirModal(e)}
                          >
                            Voir
                          </button>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          )}

          {/* MODAL DETAIL ETUDIANT */}
          {modalEtudiant && (
            <div className="modal-overlay" onClick={() => setModalEtudiant(null)}>
              <div className="modal-card" onClick={(ev) => ev.stopPropagation()}>
                <div className="modal-header">
                  <div style={{ display: 'flex', alignItems: 'center', gap: '14px' }}>
                    <div className="etudiant-avatar" style={{ width: '44px', height: '44px', fontSize: '16px' }}>
                      {getInitiales(modalEtudiant.nom, modalEtudiant.prenom)}
                    </div>
                    <div>
                      <div className="modal-title">
                        {modalEtudiant.prenom} {modalEtudiant.nom}
                      </div>
                      <div className="modal-sub">
                        {modalEtudiant.matricule} · {modalEtudiant.level}
                      </div>
                    </div>
                  </div>
                  <button className="modal-close" onClick={() => setModalEtudiant(null)}>X</button>
                </div>

                <div className="modal-body">
                  <div className="modal-info-row">
                    <span className="info-label">Email</span>
                    <span className="info-value">{modalEtudiant.email}</span>
                  </div>
                  <div className="modal-info-row">
                    <span className="info-label">Date de naissance</span>
                    <span className="info-value">{modalEtudiant.date || '—'}</span>
                  </div>
                  <div className="modal-info-row">
                    <span className="info-label">Niveau</span>
                    <span className="tag green">{modalEtudiant.level}</span>
                  </div>

                  <div style={{ marginTop: '16px' }}>
                    <div className="form-label-dark" style={{ marginBottom: '10px' }}>
                      Notes ({notesEtudiant.length})
                    </div>
                    {loadingNotes ? (
                      <p style={{ color: 'var(--gray-400)', fontSize: '13px' }}>
                        Chargement des notes...
                      </p>
                    ) : notesEtudiant.length === 0 ? (
                      <p style={{ color: 'var(--gray-400)', fontSize: '13px' }}>
                        Aucune note disponible.
                      </p>
                    ) : (
                      <div className="se-detail-grid">
                        {notesEtudiant.map((n) => (
                          <div className="se-detail-card" key={n.id}>
                            <div className="stat-label">
                              {n.devoir?.matiere?.nom || n.devoir?.titre || 'Devoir'}
                            </div>
                            <div
                              className="stat-value"
                              style={{
                                fontSize: '18px',
                                color: parseFloat(n.note) >= 10
                                  ? 'var(--green-400)'
                                  : '#f09595'
                              }}
                            >
                              {parseFloat(n.note).toFixed(2)} / 20
                            </div>
                          </div>
                        ))}
                      </div>
                    )}
                  </div>

                  {aRisqueCount > 0 && getMoyenneEtudiant(modalEtudiant.id) !== null &&
                    parseFloat(getMoyenneEtudiant(modalEtudiant.id)) < 10 && (
                    <div className="alerte-risque">
                      Cet étudiant est en difficulté. Pensez à le contacter pour l'aider.
                    </div>
                  )}
                </div>

                <div className="modal-footer">
                  <button className="btn-outline" onClick={() => setModalEtudiant(null)}>
                    Fermer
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

export default SuiviEtudiants;