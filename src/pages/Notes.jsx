import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import Topbar from '../components/Topbar';
import Sidebar from '../components/Sidebar';
import './Dashboard.css';
import './Notes.css';

const mockNotes = {
  semestre: 'Semestre 2 · 2025-2026',
  moyenneGenerale: 14.5,
  creditsValides: 18,
  creditsTotal: 30,
  rang: 5,
  totalEtudiants: 32,
  cours: [
    {
      id: 1,
      titre: 'Développement React',
      enseignant: 'M. Baba TOP',
      noteDevoir: 16,
      noteQuiz: 15,
      noteFinale: 15.5,
      mention: 'Bien',
      credits: 6,
    },
    {
      id: 2,
      titre: 'Base de données SQL',
      enseignant: 'Mme. Ndiaye',
      noteDevoir: 13,
      noteQuiz: 14,
      noteFinale: 13.5,
      mention: 'Assez Bien',
      credits: 6,
    },
    {
      id: 3,
      titre: 'Intelligence Artificielle',
      enseignant: 'M. Sow',
      noteDevoir: 17,
      noteQuiz: 16,
      noteFinale: 16.5,
      mention: 'Très Bien',
      credits: 6,
    },
    {
      id: 4,
      titre: 'Réseaux & Protocoles',
      enseignant: 'M. Camara',
      noteDevoir: 12,
      noteQuiz: 13,
      noteFinale: 12.5,
      mention: 'Passable',
      credits: 6,
    },
  ],
  historique: [
    { semestre: 'Semestre 1 · 2025-2026', moyenne: 13.2, credits: 30 },
    { semestre: 'Semestre 2 · 2024-2025', moyenne: 12.8, credits: 28 },
  ],
};

const mentionColor = {
  'Très Bien': 'green',
  'Bien': 'green',
  'Assez Bien': 'amber',
  'Passable': 'amber',
  'Insuffisant': 'red',
};

function Notes() {
  const navigate = useNavigate();
  const [activeTab, setActiveTab] = useState('notes');

  return (
    <div className="dashboard-wrapper">
      <Topbar role="etudiant" />
      <div className="dashboard-body">
        <Sidebar role="etudiant" />
        <main className="main-content">

          <div className="main-header">
            <div>
              <h1>Notes & Résultats</h1>
              <p>{mockNotes.semestre}</p>
            </div>
            <button className="btn-outline" onClick={() => window.print()}>
              📄 Télécharger le bulletin
            </button>
          </div>

          {/* STATS */}
          <div className="stats-grid" style={{ gridTemplateColumns: 'repeat(4, 1fr)' }}>
            <div className="stat-card">
              <div className="stat-label">Moyenne générale</div>
              <div className="stat-value green">
                {mockNotes.moyenneGenerale} / 20
              </div>
            </div>
            <div className="stat-card">
              <div className="stat-label">Crédits validés</div>
              <div className="stat-value amber">
                {mockNotes.creditsValides} / {mockNotes.creditsTotal}
              </div>
              <div className="progress-bar">
                <div
                  className="progress-fill amber"
                  style={{ width: `${(mockNotes.creditsValides / mockNotes.creditsTotal) * 100}%` }}
                ></div>
              </div>
            </div>
            <div className="stat-card">
              <div className="stat-label">Rang de promotion</div>
              <div className="stat-value purple">
                {mockNotes.rang} / {mockNotes.totalEtudiants}
              </div>
            </div>
            <div className="stat-card">
              <div className="stat-label">Mention globale</div>
              <div className="stat-value green">Bien</div>
            </div>
          </div>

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
              <div className="table-wrap">
                <table>
                  <thead>
                    <tr>
                      <th>Cours</th>
                      <th>Enseignant</th>
                      <th>Note Devoir</th>
                      <th>Note Quiz</th>
                      <th>Note Finale</th>
                      <th>Crédits</th>
                      <th>Mention</th>
                    </tr>
                  </thead>
                  <tbody>
                    {mockNotes.cours.map((c) => (
                      <tr key={c.id}>
                        <td>
                          <div style={{ fontWeight: 500 }}>{c.titre}</div>
                        </td>
                        <td style={{ color: 'var(--gray-400)' }}>{c.enseignant}</td>
                        <td>{c.noteDevoir} / 20</td>
                        <td>{c.noteQuiz} / 20</td>
                        <td>
                          <strong style={{ color: c.noteFinale >= 10 ? 'var(--green-400)' : '#f09595' }}>
                            {c.noteFinale} / 20
                          </strong>
                        </td>
                        <td>{c.credits}</td>
                        <td>
                          <span className={`tag ${mentionColor[c.mention]}`}>
                            {c.mention}
                          </span>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>

              {/* GRAPHIQUE SIMPLE */}
              <div className="notes-chart">
                <h3>Aperçu des notes finales</h3>
                <div className="chart-bars">
                  {mockNotes.cours.map((c) => (
                    <div className="chart-bar-item" key={c.id}>
                      <div className="chart-bar-wrap">
                        <div
                          className={`chart-bar-fill ${c.noteFinale >= 14 ? 'green' : c.noteFinale >= 10 ? 'amber' : 'red'}`}
                          style={{ height: `${(c.noteFinale / 20) * 100}%` }}
                        ></div>
                      </div>
                      <div className="chart-bar-value">
                        {c.noteFinale}
                      </div>
                      <div className="chart-bar-label">
                        {c.titre.split(' ')[0]}
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            </>
          )}

          {/* HISTORIQUE */}
          {activeTab === 'historique' && (
            <div className="historique-list">
              <div className="table-wrap">
                <table>
                  <thead>
                    <tr>
                      <th>Semestre</th>
                      <th>Moyenne</th>
                      <th>Crédits</th>
                      <th>Statut</th>
                    </tr>
                  </thead>
                  <tbody>
                    <tr>
                      <td><strong>{mockNotes.semestre}</strong></td>
                      <td>
                        <strong style={{ color: 'var(--green-400)' }}>
                          {mockNotes.moyenneGenerale} / 20
                        </strong>
                      </td>
                      <td>{mockNotes.creditsValides} / {mockNotes.creditsTotal}</td>
                      <td><span className="tag amber">En cours</span></td>
                    </tr>
                    {mockNotes.historique.map((h, i) => (
                      <tr key={i}>
                        <td>{h.semestre}</td>
                        <td>
                          <strong style={{ color: 'var(--green-400)' }}>
                            {h.moyenne} / 20
                          </strong>
                        </td>
                        <td>{h.credits} / 30</td>
                        <td><span className="tag green">Validé</span></td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          )}

        </main>
      </div>
    </div>
  );
}

export default Notes;