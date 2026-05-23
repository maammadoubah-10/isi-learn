import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import Login from './pages/Login';
import Register from './pages/Register';
import StudentDashboard from './pages/StudentDashboard';
import StudentMesCours from './pages/StudentMesCours';
import Catalogue from './pages/Catalogue';
import CoursDetail from './pages/CoursDetail';
import Lecteur from './pages/Lecteur';
import Quiz from './pages/Quiz';
import SoumissionDevoir from './pages/SoumissionDevoir';
import Notes from './pages/Notes';
import Profil from './pages/Profil';
import Notifications from './pages/Notifications';
import TeacherDashboard from './pages/TeacherDashboard';
import GestionDevoirs from './pages/GestionDevoirs';
import GestionEtudiants from './pages/GestionEtudiants';
import SuiviEtudiants from './pages/SuiviEtudiants';
import CreerQuiz from './pages/CreerQuiz';
import MesCours from './pages/MesCours';
import MesDevoirs from './pages/MesDevoirs';
function App() {
  return (
    <BrowserRouter>
      <Routes>
        <Route path="/" element={<Navigate to="/login" />} />
        <Route path="/login" element={<Login />} />
        <Route path="/register" element={<Register />} />
        <Route path="/dashboard/student" element={<StudentDashboard />} />
        <Route path="/dashboard/student/cours" element={<StudentMesCours />} />
        <Route path="/catalogue" element={<Catalogue />} />
        <Route path="/cours/:id" element={<CoursDetail />} />
        <Route path="/cours/:id/lecteur" element={<Lecteur />} />
        <Route path="/dashboard/teacher/cours" element={<MesCours />} />
        <Route path="/quiz/:id" element={<Quiz />} />
        <Route path="/devoir/:id" element={<SoumissionDevoir />} />
        <Route path="/dashboard/student/notes" element={<Notes />} />
        <Route path="/dashboard/student/profil" element={<Profil />} />
        <Route path="/dashboard/student/notifications" element={<Notifications />} />
        <Route path="/dashboard/teacher" element={<TeacherDashboard />} />
        <Route path="/dashboard/teacher/devoirs" element={<GestionDevoirs />} />
        <Route path="/dashboard/teacher/etudiants" element={<SuiviEtudiants />} />
        <Route path="/dashboard/teacher/etudiants/gestion" element={<GestionEtudiants />} />
        <Route path="/dashboard/teacher/quiz/create" element={<CreerQuiz />} />
        <Route path="/dashboard/student/devoirs" element={<MesDevoirs />} />

      </Routes>
    </BrowserRouter>
  );
}

export default App;