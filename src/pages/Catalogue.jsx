import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import Topbar from '../components/Topbar';
import Sidebar from '../components/Sidebar';
import './Dashboard.css';
import './Catalogue.css';

const mockCours = [
  { id: 1, titre: 'Développement React', enseignant: 'M. Baba TOP', emoji: '⚛️', color: 'green', categorie: 'Web', etudiants: 32 },
  { id: 2, titre: 'Bases de données avancées', enseignant: 'Mme. Ndiaye', emoji: '🗄️', color: 'amber', categorie: 'BDD', etudiants: 28 },
  { id: 3, titre: 'Intelligence Artificielle', enseignant: 'M. Sow', emoji: '🧠', color: 'purple', categorie: 'IA', etudiants: 45 },
  { id: 4, titre: 'Réseaux & Protocoles', enseignant: 'M. Camara', emoji: '🌐', color: 'teal', categorie: 'Réseaux', etudiants: 19 },
  { id: 5, titre: 'Python & Data Science', enseignant: 'M. Fall', emoji: '🐍', color: 'amber', categorie: 'Data', etudiants: 38 },
  { id: 6, titre: 'Cybersécurité', enseignant: 'Mme. Ba', emoji: '🔐', color: 'red', categorie: 'Sécurité', etudiants: 22 },
  { id: 7, titre: 'Développement Mobile', enseignant: 'M. Diop', emoji: '📱', color: 'green', categorie: 'Mobile', etudiants: 16 },
  { id: 8, titre: 'Architecture Logicielle', enseignant: 'M. Baba TOP', emoji: '🏗️', color: 'purple', categorie: 'Web', etudiants: 24 },
];

const categories = ['Tous', 'Web', 'BDD', 'IA', 'Réseaux', 'Data', 'Sécurité', 'Mobile'];

function Catalogue() {
  const [search, setSearch] = useState('');
  const [activeCategorie, setActiveCategorie] = useState('Tous');
  const navigate = useNavigate();

  const filteredCours = mockCours.filter((cours) => {
    const matchSearch =
      cours.titre.toLowerCase().includes(search.toLowerCase()) ||
      cours.enseignant.toLowerCase().includes(search.toLowerCase());
    const matchCategorie =
      activeCategorie === 'Tous' || cours.categorie === activeCategorie;
    return matchSearch && matchCategorie;
  });

  return (
    <div className="dashboard-wrapper">
      <Topbar role="etudiant" />
      <div className="dashboard-body">
        <Sidebar role="etudiant" />
        <main className="main-content">
          <div className="main-header">
            <div>
              <h1>Catalogue des cours</h1>
              <p>{filteredCours.length} cours disponibles</p>
            </div>
            <input
              className="search-input"
              type="text"
              placeholder="Rechercher un cours, enseignant..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
            />
          </div>

          <div className="categories">
            {categories.map((cat) => (
              <button
                key={cat}
                className={`cat-btn ${activeCategorie === cat ? 'active' : ''}`}
                onClick={() => setActiveCategorie(cat)}
              >
                {cat}
              </button>
            ))}
          </div>

          {filteredCours.length === 0 ? (
            <div className="empty-state">
              <div style={{ fontSize: '40px', marginBottom: '12px' }}>🔍</div>
              <p>Aucun cours trouvé pour cette recherche.</p>
            </div>
          ) : (
            <div className="cours-grid" style={{ gridTemplateColumns: 'repeat(4, 1fr)' }}>
              {filteredCours.map((cours) => (
                <div
                  className="cours-card"
                  key={cours.id}
                  onClick={() => navigate(`/cours/${cours.id}`)}
                  style={{ cursor: 'pointer' }}
                >
                  <div className={`cours-thumb ${cours.color}`} style={{ height: '90px', fontSize: '32px' }}>
                    {cours.emoji}
                  </div>
                  <div className="cours-body">
                    <div className="cours-title">{cours.titre}</div>
                    <div className="cours-teacher">{cours.enseignant}</div>
                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginTop: '10px' }}>
                      <span className={`tag ${cours.color}`}>{cours.categorie}</span>
                      <span style={{ fontSize: '11px', color: 'var(--gray-400)' }}>
                        {cours.etudiants} étudiants
                      </span>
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