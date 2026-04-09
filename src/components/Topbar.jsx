import { Link } from 'react-router-dom';
import './Topbar.css';

function Topbar({ role = 'etudiant' }) {
  const user = JSON.parse(localStorage.getItem('user') || '{}');
  const initials = user.prenom
    ? user.prenom[0] + (user.nom?.[0] || '')
    : 'AD';

  return (
    <div className="topbar">
      <div className="logo">ISI<span>·Learn</span></div>
      <nav className="topbar-nav">
        {role === 'etudiant' ? (
          <>
            <Link to="/dashboard/student">Accueil</Link>
            <Link to="/dashboard/student/cours">Mes cours</Link>
            <Link to="/catalogue">Catalogue</Link>
            <Link to="/dashboard/student/devoirs">Devoirs</Link>
          </>
        ) : (
          <>
            <Link to="/dashboard/teacher">Accueil</Link>
            <Link to="/dashboard/teacher/cours">Mes cours</Link>
            <Link to="/dashboard/teacher/devoirs">Devoirs</Link>
            <Link to="/dashboard/teacher/etudiants">Étudiants</Link>
          </>
        )}
      </nav>
      <div className="topbar-right">
        <div className="notif-dot"></div>
        <div className={`avatar ${role === 'enseignant' ? 'amber' : ''}`}>
          {initials.toUpperCase()}
        </div>
      </div>
    </div>
  );
}

export default Topbar;