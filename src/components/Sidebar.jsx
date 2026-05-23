import { Link, useLocation, useNavigate } from 'react-router-dom';
import './Sidebar.css';

function Sidebar({ role = 'etudiant' }) {
  const location = useLocation();
  const navigate = useNavigate();

  const studentLinks = [
    { path: '/dashboard/student', label: 'Tableau de bord', icon: '⊞' },
    { path: '/dashboard/student/cours', label: 'Mes cours', icon: '📚', badge: 4 },
    { path: '/dashboard/student/devoirs', label: 'Devoirs', icon: '📝', badge: 2 },
    { path: '/dashboard/student/quiz', label: 'Quiz & Évaluations', icon: '✏️' },
    { path: '/dashboard/student/notes', label: 'Notes & Résultats', icon: '📊' },
    { path: '/dashboard/student/profil', label: 'Profil', icon: '👤' },
    { path: '/dashboard/student/notifications', label: 'Notifications', icon: '🔔', badge: 3 },
  ];

  const teacherLinks = [
    { path: '/dashboard/teacher', label: 'Tableau de bord', icon: '⊞' },
    { path: '/dashboard/teacher/cours', label: 'Mes cours', icon: '📚', badge: 3 },
    { path: '/dashboard/teacher/devoirs', label: 'Gestion devoirs', icon: '📝', badge: 8 },
    { path: '/dashboard/teacher/etudiants', label: 'Suivi étudiants', icon: '👥' },
    { path: '/dashboard/teacher/etudiants/gestion', label: 'Gérer les étudiants', icon: '👨‍🎓' },
    { path: '/dashboard/teacher/quiz/create', label: 'Créer un quiz', icon: '✏️' },
    { path: '/dashboard/teacher/cours/create', label: 'Créer un cours', icon: '➕' },
  ];

  const links = role === 'etudiant' ? studentLinks : teacherLinks;

  const handleLogout = () => {
    localStorage.removeItem('token');
    localStorage.removeItem('user');
    navigate('/login');
  };

  return (
    <div className="sidebar">
      <div className="sidebar-label">
        {role === 'etudiant' ? 'Espace étudiant' : 'Espace enseignant'}
      </div>
      {links.map((link) => (
        <Link
          key={link.path}
          to={link.path}
          className={`sidebar-item ${location.pathname === link.path ? 'active' : ''}`}
        >
          <span className="sidebar-icon">{link.icon}</span>
          <span>{link.label}</span>
          {link.badge && <span className="badge-num">{link.badge}</span>}
        </Link>
      ))}
      <div className="sidebar-bottom">
        <button className="logout-btn" onClick={handleLogout}>
          🚪 Déconnexion
        </button>
      </div>
    </div>
  );
}

export default Sidebar;