import Topbar from '../components/Topbar';
import Sidebar from '../components/Sidebar';
import './Dashboard.css';

const mockCours = [
  { id: 1, titre: 'Développement React', enseignant: 'M. Baba TOP', progression: 80, emoji: '⚛️', color: 'green' },
  { id: 2, titre: 'Base de données SQL', enseignant: 'Mme. Ndiaye', progression: 55, emoji: '🗄️', color: 'amber' },
  { id: 3, titre: 'Intelligence Artificielle', enseignant: 'M. Sow', progression: 40, emoji: '🧠', color: 'purple' },
];

const mockDevoirs = [
  { id: 1, titre: 'TP React — Composants', cours: 'Développement React', date: '10 Avr 2026', statut: 'À rendre' },
  { id: 2, titre: 'Modèle entité-relation', cours: 'Base de données SQL', date: '14 Avr 2026', statut: 'À rendre' },
];

function StudentDashboard() {
  const user = JSON.parse(localStorage.getItem('user') || '{}');

  return (
    <div className="dashboard-wrapper">
      <Topbar role="etudiant" />
      <div className="dashboard-body">
        <Sidebar role="etudiant" />
        <main className="main-content">
          <div className="main-header">
            <div>
              <h1>Bonjour, {user.prenom || 'Étudiant'} !</h1>
              <p>Vous avez 2 devoirs à rendre cette semaine.</p>
            </div>
            <button className="btn-outline">Voir le calendrier</button>
          </div>

          <div className="stats-grid">
            <div className="stat-card">
              <div className="stat-label">Cours inscrits</div>
              <div className="stat-value green">4</div>
            </div>
            <div className="stat-card">
              <div className="stat-label">Progression moyenne</div>
              <div className="stat-value amber">68%</div>
              <div className="progress-bar">
                <div className="progress-fill amber" style={{ width: '68%' }}></div>
              </div>
            </div>
            <div className="stat-card">
              <div className="stat-label">Quiz complétés</div>
              <div className="stat-value purple">12</div>
            </div>
          </div>

          <h2 className="section-label">Mes cours en cours</h2>
          <div className="cours-grid">
            {mockCours.map((cours) => (
              <div className="cours-card" key={cours.id}>
                <div className={`cours-thumb ${cours.color}`}>
                  <span>{cours.emoji}</span>
                </div>
                <div className="cours-body">
                  <div className="cours-title">{cours.titre}</div>
                  <div className="cours-teacher">{cours.enseignant}</div>
                  <div className="cours-prog">
                    <div className="progress-bar" style={{ flex: 1 }}>
                      <div
                        className={`progress-fill ${cours.color}`}
                        style={{ width: `${cours.progression}%` }}
                      ></div>
                    </div>
                    <span className={`cours-pct ${cours.color}`}>
                      {cours.progression}%
                    </span>
                  </div>
                </div>
              </div>
            ))}
          </div>

          <h2 className="section-label">Devoirs à rendre</h2>
          <div className="table-wrap">
            <table>
              <thead>
                <tr>
                  <th>Devoir</th>
                  <th>Cours</th>
                  <th>Date limite</th>
                  <th>Statut</th>
                </tr>
              </thead>
              <tbody>
                {mockDevoirs.map((d) => (
                  <tr key={d.id}>
                    <td>{d.titre}</td>
                    <td>{d.cours}</td>
                    <td>{d.date}</td>
                    <td><span className="tag amber">{d.statut}</span></td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </main>
      </div>
    </div>
  );
}

export default StudentDashboard;