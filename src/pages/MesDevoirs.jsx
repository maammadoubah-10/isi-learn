import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import Topbar from '../components/Topbar';
import Sidebar from '../components/Sidebar';
import { devoirService } from '../services/devoirService';
import { soumissionService } from '../services/soumissionService';
import { etudiantService } from '../services/etudiantService';
import api from '../services/api';
import './Dashboard.css';

function MesDevoirs() {
  const navigate = useNavigate();
  const user = JSON.parse(localStorage.getItem('user') || '{}');

  const [devoirs, setDevoirs] = useState([]);
  const [soumissions, setSoumissions] = useState([]);
  const [etudiantId, setEtudiantId] = useState(null);
  const [loading, setLoading] = useState(true);
  const [filtre, setFiltre] = useState('tous');

  useEffect(() => {
    fetchAll();
  }, []);

  const fetchAll = async () => {
    setLoading(true);
    try {
      // Récupérer l'étudiant lié au user connecté
      const etudiantsRes = await api.get('/etudiants');
      let etudiant = etudiantsRes.data.find(e => e.user_id === user.id);

      // Si aucun profil étudiant n'existe, le créer automatiquement
      if (!etudiant) {
        try {
          const newEtudiant = await etudiantService.create({
            user_id: user.id,
            prenom: user.prenom || '',
            nom: user.nom || '',
            numero_etudiant: user.numero_etudiant || `STU${user.id}`,
          });
          etudiant = newEtudiant;
        } catch (err) {
          console.error('Erreur création profil étudiant:', err);
          // Continue même si la création échoue
        }
      }

      if (etudiant) {
        setEtudiantId(etudiant.id);
        const [devoirsData, soumissionsData] = await Promise.all([
          devoirService.getAll(),
          soumissionService.getByEtudiant(etudiant.id),
        ]);
        setDevoirs(devoirsData);
        setSoumissions(soumissionsData);
      }
    } catch (err) {
      console.error('Erreur:', err);
    } finally {
      setLoading(false);
    }
  };

  // Savoir si un devoir a déjà été soumis
  const getSoumission = (devoirId) => {
    return soumissions.find(s => s.devoir_id === devoirId);
  };

  const filtered = devoirs.filter(d => {
    if (filtre === 'soumis') return getSoumission(d.id);
    if (filtre === 'non_soumis') return !getSoumission(d.id);
    if (filtre === 'corrige') {
      const s = getSoumission(d.id);
      return s && s.statut === 'corrigé';
    }
    return true;
  });

  const aCorrigerCount = devoirs.filter(d => !getSoumission(d.id)).length;

  return (
    <div className="dashboard-wrapper">
      <Topbar role="etudiant" />
      <div className="dashboard-body">
        <Sidebar role="etudiant" />
        <main className="main-content">

          <div className="main-header">
            <div>
              <h1>Mes devoirs</h1>
              <p>{aCorrigerCount} devoir(s) à soumettre</p>
            </div>
            <button className="btn-outline" onClick={fetchAll}>🔄 Actualiser</button>
          </div>

          {/* STATS */}
          <div className="stats-grid" style={{ gridTemplateColumns: 'repeat(3, 1fr)', marginBottom: '20px' }}>
            <div className="stat-card">
              <div className="stat-label">Total devoirs</div>
              <div className="stat-value green">{devoirs.length}</div>
            </div>
            <div className="stat-card">
              <div className="stat-label">Soumis</div>
              <div className="stat-value amber">{soumissions.length}</div>
            </div>
            <div className="stat-card">
              <div className="stat-label">Corrigés</div>
              <div className="stat-value purple">
                {soumissions.filter(s => s.statut === 'corrigé').length}
              </div>
            </div>
          </div>

          {/* FILTRES */}
          <div style={{ display: 'flex', gap: '8px', marginBottom: '20px' }}>
            {[
              { key: 'tous', label: 'Tous' },
              { key: 'non_soumis', label: 'À soumettre' },
              { key: 'soumis', label: 'Soumis' },
              { key: 'corrige', label: 'Corrigés' },
            ].map(f => (
              <button
                key={f.key}
                className={`cat-btn ${filtre === f.key ? 'active' : ''}`}
                onClick={() => setFiltre(f.key)}
              >
                {f.label}
              </button>
            ))}
          </div>

          {/* CONTENU */}
          {loading ? (
            <div className="empty-state">
              <div style={{ fontSize: '32px', marginBottom: '12px' }}>⏳</div>
              <p>Chargement...</p>
            </div>
          ) : !etudiantId ? (
            <div className="empty-state">
              <div style={{ fontSize: '32px', marginBottom: '12px' }}>⚠️</div>
              <p style={{ color: '#f09595' }}>Profil étudiant introuvable. Contactez l'administration.</p>
            </div>
          ) : filtered.length === 0 ? (
            <div className="empty-state">
              <div style={{ fontSize: '32px', marginBottom: '12px' }}>📝</div>
              <p>Aucun devoir trouvé.</p>
            </div>
          ) : (
            <div className="table-wrap">
              <table>
                <thead>
                  <tr>
                    <th>Titre</th>
                    <th>Matière</th>
                    <th>Type</th>
                    <th>Date limite</th>
                    <th>Statut</th>
                    <th>Note</th>
                    <th>Action</th>
                  </tr>
                </thead>
                <tbody>
                  {filtered.map(devoir => {
                    const soumission = getSoumission(devoir.id);
                    return (
                      <tr key={devoir.id}>
                        <td><strong>{devoir.titre || 'Devoir'}</strong></td>
                        <td style={{ color: 'var(--gray-400)' }}>{devoir.matiere?.nom || '—'}</td>
                        <td>
                          <span className="tag amber">
                            {devoir.type?.libelle || '—'}
                          </span>
                        </td>
                        <td style={{ color: 'var(--amber-200)' }}>{devoir.date}</td>
                        <td>
                          {!soumission ? (
                            <span className="tag" style={{ background: 'rgba(240,149,149,0.15)', color: '#f09595' }}>
                              À soumettre
                            </span>
                          ) : soumission.statut === 'corrigé' ? (
                            <span className="tag green">Corrigé</span>
                          ) : (
                            <span className="tag amber">Soumis</span>
                          )}
                        </td>
                        <td>
                          {soumission?.note != null ? (
                            <strong style={{ color: soumission.note >= 10 ? 'var(--green-400)' : '#f09595' }}>
                              {soumission.note}/20
                            </strong>
                          ) : (
                            <span style={{ color: 'var(--gray-400)' }}>—</span>
                          )}
                        </td>
                        <td>
                          {!soumission ? (
                            <button
                              className="btn-sm btn-primary"
                              onClick={() => navigate(`/devoir/${devoir.id}`)}
                            >
                              Soumettre
                            </button>
                          ) : (
                            <button
                              className="btn-sm btn-outline"
                              onClick={() => navigate(`/devoir/${devoir.id}`)}
                            >
                              Voir
                            </button>
                          )}
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          )}

        </main>
      </div>
    </div>
  );
}

export default MesDevoirs;