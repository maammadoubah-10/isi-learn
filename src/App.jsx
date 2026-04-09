import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import Login from './pages/Login';
import Register from './pages/Register';
import StudentDashboard from './pages/StudentDashboard';
import Catalogue from './pages/Catalogue';
import CoursDetail from './pages/CoursDetail';
import Lecteur from './pages/Lecteur';
import Quiz from './pages/Quiz';
import SoumissionDevoir from './pages/SoumissionDevoir';
import Notes from './pages/Notes';
import Profil from './pages/Profil';

function App() {
  return (
    <BrowserRouter>
      <Routes>
        <Route path="/" element={<Navigate to="/login" />} />
        <Route path="/login" element={<Login />} />
        <Route path="/register" element={<Register />} />
        <Route path="/dashboard/student" element={<StudentDashboard />} />
        <Route path="/catalogue" element={<Catalogue />} />
        <Route path="/cours/:id" element={<CoursDetail />} />
        <Route path="/cours/:id/lecteur" element={<Lecteur />} />
        <Route path="/quiz/:id" element={<Quiz />} />
        <Route path="/devoir/:id" element={<SoumissionDevoir />} />
        <Route path="/dashboard/student/notes" element={<Notes />} />
        <Route path="/dashboard/student/profil" element={<Profil />} />
      </Routes>
    </BrowserRouter>
  );
}

export default App;