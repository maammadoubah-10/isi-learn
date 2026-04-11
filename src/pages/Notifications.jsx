import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import Topbar from '../components/Topbar';
import Sidebar from '../components/Sidebar';
import './Dashboard.css';
import './Notifications.css';

const mockNotifications = [
  {
    id: 1,
    type: 'devoir',
    titre: 'Devoir à rendre',
    message: 'TP React doit être rendu avant le 10 Avr 2026 à 23h59.',
    time: "Il y a 1h",
    date: "Aujourd'hui",
    lu: false,
    color: 'amber',
    lien: '/devoir/1',
  },
  {
    id: 2,
    type: 'cours',
    titre: 'Nouveau contenu disponible',
    message: 'M. Sow a publié le chapitre 3 : Réseaux de neurones.',
    time: 'Il y a 3h',
    date: "Aujourd'hui",
    lu: false,
    color: 'green',
    lien: '/cours/3',
  },
  {
    id: 3,
    type: 'note',
    titre: 'Note disponible',
    message: 'Votre devoir SQL a été corrigé par Mme. Ndiaye : 13/20.',
    time: 'Il y a 6h',
    date: "Aujourd'hui",
    lu: false,
    color: 'purple',
    lien: '/dashboard/student/notes',
  },
  {
    id: 4,
    type: 'quiz',
    titre: 'Quiz ouvert',
    message: 'Le quiz du chapitre 1 (React) est maintenant disponible.',
    time: 'Lun. 4 Avr',
    date: 'Cette semaine',
    lu: true,
    color: 'green',
    lien: '/quiz/1',
  },
  {
    id: 5,
    type: 'devoir',
    titre: 'Rappel devoir',
    message: 'N\'oubliez pas de soumettre votre modèle ER avant le 14 Avr.',
    time: 'Lun. 4 Avr',
    date: 'Cette semaine',
    lu: true,
    color: 'amber',
    lien: '/devoir/2',
  },
  {
    id: 6,
    type: 'systeme',
    titre: 'Bienvenue sur ISI·Learn',
    message: 'Complétez votre profil pour une meilleure expérience.',
    time: 'Sam. 2 Avr',
    date: 'Cette semaine',
    lu: true,
    color: 'gray',
    lien: '/dashboard/student/profil',
  },
];

const typeIcon = {
  devoir: '📝',
  cours: '📚',
  note: '📊',
  quiz: '✏️',
  systeme: '🔔',
};

function Notifications() {
  const navigate = useNavigate();
  const [notifications, setNotifications] = useState(mockNotifications);
  const [filtre, setFiltre] = useState('tous');

  const nonLues = notifications.filter((n) => !n.lu).length;

  const marquerToutLu = () => {
    setNotifications(notifications.map((n) => ({ ...n, lu: true })));
  };

  const marquerLu = (id) => {
    setNotifications(notifications.map((n) =>
      n.id === id ? { ...n, lu: true } : n
    ));
  };

  const supprimerNotif = (id) => {
    setNotifications(notifications.filter((n) => n.id !== id));
  };

  const filtrees = notifications.filter((n) => {
    if (filtre === 'tous') return true;
    if (filtre === 'nonlues') return !n.lu;
    return n.type === filtre;
  });

  const groupes = filtrees.reduce((acc, notif) => {
    if (!acc[notif.date]) acc[notif.date] = [];
    acc[notif.date].push(notif);
    return acc;
  }, {});

  return (
    <div className="dashboard-wrapper">
      <Topbar role="etudiant" />
      <div className="dashboard-body">
        <Sidebar role="etudiant" />
        <main className="main-content">

          <div className="main-header">
            <div>
              <h1>Notifications</h1>
              <p>
                {nonLues > 0
                  ? `${nonLues} notification${nonLues > 1 ? 's' : ''} non lue${nonLues > 1 ? 's' : ''}`
                  : 'Tout est à jour !'}
              </p>
            </div>
            {nonLues > 0 && (
              <button className="btn-outline" onClick={marquerToutLu}>
                Tout marquer comme lu
              </button>
            )}
          </div>

          {/* FILTRES */}
          <div className="notif-filtres">
            {[
              { key: 'tous', label: 'Toutes' },
              { key: 'nonlues', label: `Non lues (${nonLues})` },
              { key: 'devoir', label: 'Devoirs' },
              { key: 'cours', label: 'Cours' },
              { key: 'note', label: 'Notes' },
              { key: 'quiz', label: 'Quiz' },
            ].map((f) => (
              <button
                key={f.key}
                className={`cat-btn ${filtre === f.key ? 'active' : ''}`}
                onClick={() => setFiltre(f.key)}
              >
                {f.label}
              </button>
            ))}
          </div>

          {/* LISTE */}
          {Object.keys(groupes).length === 0 ? (
            <div className="empty-notif">
              <div style={{ fontSize: '40px', marginBottom: '12px' }}>🎉</div>
              <p>Aucune notification pour ce filtre.</p>
            </div>
          ) : (
            Object.entries(groupes).map(([date, notifs]) => (
              <div key={date} className="notif-groupe">
                <div className="notif-date-label">{date}</div>
                <div className="notif-list">
                  {notifs.map((notif) => (
                    <div
                      key={notif.id}
                      className={`notif-item ${!notif.lu ? 'unread' : ''}`}
                    >
                      <div className={`notif-icon-wrap ${notif.color}`}>
                        {typeIcon[notif.type]}
                      </div>
                      <div
                        className="notif-content"
                        onClick={() => {
                          marquerLu(notif.id);
                          navigate(notif.lien);
                        }}
                      >
                        <div className="notif-titre">
                          {notif.titre}
                          {!notif.lu && <span className="unread-dot"></span>}
                        </div>
                        <div className="notif-message">{notif.message}</div>
                        <div className="notif-time">{notif.time}</div>
                      </div>
                      <div className="notif-actions">
                        {!notif.lu && (
                          <button
                            className="notif-action-btn"
                            onClick={() => marquerLu(notif.id)}
                            title="Marquer comme lu"
                          >
                            ✓
                          </button>
                        )}
                        <button
                          className="notif-action-btn delete"
                          onClick={() => supprimerNotif(notif.id)}
                          title="Supprimer"
                        >
                          ✕
                        </button>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            ))
          )}

        </main>
      </div>
    </div>
  );
}

export default Notifications;