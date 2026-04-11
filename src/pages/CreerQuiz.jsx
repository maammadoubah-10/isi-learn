import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import Topbar from '../components/Topbar';
import Sidebar from '../components/Sidebar';
import './Dashboard.css';
import './CreerQuiz.css';

const questionVide = () => ({
  id: Date.now(),
  texte: '',
  type: 'qcm',
  options: ['', '', '', ''],
  reponse: 0,
});

function CreerQuiz() {
  const navigate = useNavigate();

  const [titre, setTitre] = useState('');
  const [cours, setCours] = useState('Développement React');
  const [duree, setDuree] = useState(15);
  const [notePassage, setNotePassage] = useState(10);
  const [questions, setQuestions] = useState([questionVide()]);
  const [activeQuestion, setActiveQuestion] = useState(0);
  const [saved, setSaved] = useState(false);

  const ajouterQuestion = () => {
    const nv = questionVide();
    setQuestions([...questions, nv]);
    setActiveQuestion(questions.length);
  };

  const supprimerQuestion = (index) => {
    if (questions.length === 1) return;
    const updated = questions.filter((_, i) => i !== index);
    setQuestions(updated);
    setActiveQuestion(Math.min(activeQuestion, updated.length - 1));
  };

  const updateQuestion = (index, field, value) => {
    const updated = questions.map((q, i) =>
      i === index ? { ...q, [field]: value } : q
    );
    setQuestions(updated);
  };

  const updateOption = (qIndex, oIndex, value) => {
    const updated = questions.map((q, i) => {
      if (i !== qIndex) return q;
      const options = q.options.map((o, j) => j === oIndex ? value : o);
      return { ...q, options };
    });
    setQuestions(updated);
  };

  const ajouterOption = (qIndex) => {
    const updated = questions.map((q, i) => {
      if (i !== qIndex) return q;
      return { ...q, options: [...q.options, ''] };
    });
    setQuestions(updated);
  };

  const supprimerOption = (qIndex, oIndex) => {
    const updated = questions.map((q, i) => {
      if (i !== qIndex) return q;
      if (q.options.length <= 2) return q;
      const options = q.options.filter((_, j) => j !== oIndex);
      const reponse = q.reponse >= options.length ? 0 : q.reponse;
      return { ...q, options, reponse };
    });
    setQuestions(updated);
  };

  const handlePublier = () => {
    if (!titre) return;
    setSaved(true);
    setTimeout(() => navigate('/dashboard/teacher'), 2000);
  };

  const q = questions[activeQuestion];

  if (saved) {
    return (
      <div className="dashboard-wrapper">
        <Topbar role="enseignant" />
        <div className="dashboard-body">
          <Sidebar role="enseignant" />
          <main className="main-content">
            <div className="submit-success">
              <div className="success-icon">✓</div>
              <h1>Quiz publie avec succes !</h1>
              <p>Le quiz <strong>{titre}</strong> est maintenant disponible pour les etudiants.</p>
              <p style={{ marginTop: '6px', color: 'var(--gray-400)' }}>
                Redirection vers le tableau de bord...
              </p>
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

          <div className="main-header">
            <div>
              <h1>Creer un quiz</h1>
              <p>{questions.length} question(s) ajoutee(s)</p>
            </div>
            <div style={{ display: 'flex', gap: '10px' }}>
              <button className="btn-outline" onClick={() => navigate('/dashboard/teacher')}>
                Annuler
              </button>
              <button
                className="btn-primary"
                onClick={handlePublier}
                disabled={!titre}
              >
                Publier le quiz
              </button>
            </div>
          </div>

          <div className="quiz-create-layout">

            {/* SIDEBAR GAUCHE */}
            <div className="quiz-create-sidebar">
              <div className="qc-infos">
                <div className="form-group">
                  <label className="form-label-dark">Titre du quiz</label>
                  <input
                    className="modal-input"
                    value={titre}
                    onChange={(e) => setTitre(e.target.value)}
                    placeholder="Ex: Quiz Chapitre 1"
                  />
                </div>
                <div className="form-group">
                  <label className="form-label-dark">Cours associe</label>
                  <select
                    className="gd-select"
                    style={{ width: '100%' }}
                    value={cours}
                    onChange={(e) => setCours(e.target.value)}
                  >
                    <option>Développement React</option>
                    <option>Base de données SQL</option>
                    <option>Node.js et APIs REST</option>
                  </select>
                </div>
                <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '10px' }}>
                  <div className="form-group">
                    <label className="form-label-dark">Duree (min)</label>
                    <input
                      type="number"
                      className="modal-input"
                      value={duree}
                      onChange={(e) => setDuree(e.target.value)}
                      min="5"
                    />
                  </div>
                  <div className="form-group">
                    <label className="form-label-dark">Note passage</label>
                    <input
                      type="number"
                      className="modal-input"
                      value={notePassage}
                      onChange={(e) => setNotePassage(e.target.value)}
                      min="0"
                      max="20"
                    />
                  </div>
                </div>
              </div>

              <div className="sidebar-label" style={{ marginTop: '16px' }}>
                Questions ({questions.length})
              </div>

              <div className="questions-list">
                {questions.map((q, index) => (
                  <div
                    key={q.id}
                    className={`question-nav-item ${index === activeQuestion ? 'active' : ''}`}
                    onClick={() => setActiveQuestion(index)}
                  >
                    <div className="qni-num">{index + 1}</div>
                    <div className="qni-text">
                      {q.texte ? q.texte.substring(0, 30) + (q.texte.length > 30 ? '...' : '') : 'Question ' + (index + 1)}
                    </div>
                    <span className="tag" style={{
                      fontSize: '9px',
                      padding: '2px 6px',
                      background: q.type === 'qcm' ? 'rgba(29,158,117,0.15)' : 'rgba(186,117,23,0.15)',
                      color: q.type === 'qcm' ? 'var(--green-400)' : 'var(--amber-200)',
                    }}>
                      {q.type === 'qcm' ? 'QCM' : 'V/F'}
                    </span>
                  </div>
                ))}
              </div>

              <button
                className="btn-outline"
                style={{ width: '100%', marginTop: '10px' }}
                onClick={ajouterQuestion}
              >
                + Ajouter une question
              </button>
            </div>

            {/* ZONE EDITION */}
            <div className="quiz-create-main">
              <div className="qc-question-card">
                <div className="qc-question-header">
                  <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
                    <span style={{ fontSize: '13px', fontWeight: 600, color: 'var(--green-400)' }}>
                      Question {activeQuestion + 1}
                    </span>
                    <select
                      className="gd-select"
                      style={{ fontSize: '12px', padding: '5px 10px' }}
                      value={q.type}
                      onChange={(e) => updateQuestion(activeQuestion, 'type', e.target.value)}
                    >
                      <option value="qcm">QCM</option>
                      <option value="vf">Vrai / Faux</option>
                    </select>
                  </div>
                  {questions.length > 1 && (
                    <button
                      className="btn-sm btn-outline"
                      style={{ color: '#f09595', borderColor: '#A32D2D' }}
                      onClick={() => supprimerQuestion(activeQuestion)}
                    >
                      Supprimer
                    </button>
                  )}
                </div>

                <div className="form-group" style={{ marginTop: '16px' }}>
                  <label className="form-label-dark">Enonce de la question</label>
                  <textarea
                    className="modal-textarea"
                    value={q.texte}
                    onChange={(e) => updateQuestion(activeQuestion, 'texte', e.target.value)}
                    placeholder="Ecrivez votre question ici..."
                    style={{ height: '80px' }}
                  />
                </div>

                {q.type === 'qcm' && (
                  <div className="form-group">
                    <label className="form-label-dark">
                      Options de reponse — cliquez le bouton pour marquer la bonne reponse
                    </label>
                    <div className="options-editor">
                      {q.options.map((option, oIndex) => (
                        <div key={oIndex} className="option-editor-row">
                          <button
                            className={`reponse-btn ${q.reponse === oIndex ? 'correct' : ''}`}
                            onClick={() => updateQuestion(activeQuestion, 'reponse', oIndex)}
                            title="Marquer comme bonne reponse"
                          >
                            {q.reponse === oIndex ? '✓' : oIndex + 1}
                          </button>
                          <input
                            className="modal-input"
                            value={option}
                            onChange={(e) => updateOption(activeQuestion, oIndex, e.target.value)}
                            placeholder={'Option ' + (oIndex + 1)}
                          />
                          {q.options.length > 2 && (
                            <button
                              className="option-delete-btn"
                              onClick={() => supprimerOption(activeQuestion, oIndex)}
                            >
                              ✕
                            </button>
                          )}
                        </div>
                      ))}
                      {q.options.length < 6 && (
                        <button
                          className="btn-outline btn-sm"
                          style={{ alignSelf: 'flex-start', marginTop: '6px' }}
                          onClick={() => ajouterOption(activeQuestion)}
                        >
                          + Ajouter un choix
                        </button>
                      )}
                    </div>
                  </div>
                )}

                {q.type === 'vf' && (
                  <div className="form-group">
                    <label className="form-label-dark">Bonne reponse</label>
                    <div style={{ display: 'flex', gap: '10px', marginTop: '8px' }}>
                      <button
                        className={`vf-btn ${q.reponse === 0 ? 'active-vf' : ''}`}
                        onClick={() => updateQuestion(activeQuestion, 'reponse', 0)}
                      >
                        Vrai
                      </button>
                      <button
                        className={`vf-btn ${q.reponse === 1 ? 'active-vf' : ''}`}
                        onClick={() => updateQuestion(activeQuestion, 'reponse', 1)}
                      >
                        Faux
                      </button>
                    </div>
                  </div>
                )}

              </div>

              <div className="qc-navigation">
                <button
                  className="btn-outline"
                  onClick={() => setActiveQuestion(activeQuestion - 1)}
                  disabled={activeQuestion === 0}
                >
                  Question precedente
                </button>
                <span style={{ fontSize: '12px', color: 'var(--gray-400)' }}>
                  {activeQuestion + 1} / {questions.length}
                </span>
                {activeQuestion < questions.length - 1 ? (
                  <button
                    className="btn-outline"
                    onClick={() => setActiveQuestion(activeQuestion + 1)}
                  >
                    Question suivante
                  </button>
                ) : (
                  <button className="btn-primary" onClick={ajouterQuestion}>
                    + Nouvelle question
                  </button>
                )}
              </div>
            </div>

          </div>

        </main>
      </div>
    </div>
  );
}

export default CreerQuiz;