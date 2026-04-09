import { useState } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import Topbar from '../components/Topbar';
import './Dashboard.css';
import './Quiz.css';

const mockQuiz = {
  1: {
    titre: 'Quiz Chapitre 1 — Intro React',
    cours: 'Développement React',
    duree: 15,
    questions: [
      {
        id: 1,
        texte: "Qu'est-ce que React ?",
        options: [
          'Un langage de programmation',
          'Une bibliothèque JavaScript pour construire des interfaces',
          'Un framework CSS',
          'Un serveur web',
        ],
        reponse: 1,
      },
      {
        id: 2,
        texte: 'Quelle est la différence principale entre state et props dans React ?',
        options: [
          'State et props sont identiques',
          'State est local et mutable, props sont externes et immuables',
          'Props permettent de modifier le state d\'un composant enfant',
          'Aucune des réponses ci-dessus',
        ],
        reponse: 1,
      },
      {
        id: 3,
        texte: 'Quel hook React permet de gérer un état local ?',
        options: [
          'useEffect',
          'useContext',
          'useState',
          'useRef',
        ],
        reponse: 2,
      },
      {
        id: 4,
        texte: 'Que signifie JSX ?',
        options: [
          'JavaScript XML',
          'Java Syntax Extension',
          'JSON XML',
          'JavaScript Extra',
        ],
        reponse: 0,
      },
      {
        id: 5,
        texte: 'Comment passer des données d\'un composant parent à un enfant ?',
        options: [
          'Via le state',
          'Via les props',
          'Via useEffect',
          'Via localStorage',
        ],
        reponse: 1,
      },
    ],
  },
};

function Quiz() {
  const { id } = useParams();
  const navigate = useNavigate();
  const quiz = mockQuiz[id] || mockQuiz[1];

  const [currentQuestion, setCurrentQuestion] = useState(0);
  const [selectedOptions, setSelectedOptions] = useState({});
  const [quizTermine, setQuizTermine] = useState(false);
  const [timeLeft, setTimeLeft] = useState(quiz.duree * 60);

  const question = quiz.questions[currentQuestion];
  const totalQuestions = quiz.questions.length;
  const progression = Math.round(((currentQuestion + 1) / totalQuestions) * 100);

  const handleSelect = (index) => {
    if (quizTermine) return;
    setSelectedOptions({ ...selectedOptions, [currentQuestion]: index });
  };

  const handleNext = () => {
    if (currentQuestion < totalQuestions - 1) {
      setCurrentQuestion(currentQuestion + 1);
    } else {
      setQuizTermine(true);
    }
  };

  const handlePrev = () => {
    if (currentQuestion > 0) setCurrentQuestion(currentQuestion - 1);
  };

  const calculerScore = () => {
    let score = 0;
    quiz.questions.forEach((q, index) => {
      if (selectedOptions[index] === q.reponse) score++;
    });
    return score;
  };

  const formatTime = (seconds) => {
    const m = Math.floor(seconds / 60).toString().padStart(2, '0');
    const s = (seconds % 60).toString().padStart(2, '0');
    return `${m}:${s}`;
  };

  // Écran résultats
  if (quizTermine) {
    const score = calculerScore();
    const pourcentage = Math.round((score / totalQuestions) * 100);
    const reussi = pourcentage >= 50;

    return (
      <div className="dashboard-wrapper">
        <Topbar role="etudiant" />
        <div className="quiz-result-wrapper">
          <div className="quiz-result-card">
            <div className={`result-icon ${reussi ? 'success' : 'fail'}`}>
              {reussi ? '🎉' : '😔'}
            </div>
            <h1 className="result-title">
              {reussi ? 'Félicitations !' : 'Quiz échoué'}
            </h1>
            <p className="result-sub">
              {reussi
                ? 'Vous avez réussi ce quiz avec succès.'
                : 'Révisez et réessayez pour améliorer votre score.'}
            </p>
            <div className="result-score">
              <div className={`score-value ${reussi ? 'green' : 'red'}`}>
                {score} / {totalQuestions}
              </div>
              <div className="score-label">Bonnes réponses</div>
            </div>
            <div className="result-progress">
              <div className="progress-bar" style={{ marginTop: 0 }}>
                <div
                  className={`progress-fill ${reussi ? 'green' : 'red'}`}
                  style={{ width: `${pourcentage}%` }}
                ></div>
              </div>
              <div className={`score-pct ${reussi ? 'green' : 'red'}`}>
                {pourcentage}%
              </div>
            </div>

            <div className="result-details">
              {quiz.questions.map((q, index) => (
                <div key={q.id} className="result-item">
                  <div className={`result-dot ${selectedOptions[index] === q.reponse ? 'correct' : 'wrong'}`}>
                    {selectedOptions[index] === q.reponse ? '✓' : '✗'}
                  </div>
                  <div className="result-q-text">{q.texte}</div>
                </div>
              ))}
            </div>

            <div className="result-actions">
              <button
                className="btn-outline-full"
                onClick={() => {
                  setCurrentQuestion(0);
                  setSelectedOptions({});
                  setQuizTermine(false);
                  setTimeLeft(quiz.duree * 60);
                }}
              >
                Recommencer
              </button>
              <button
                className="btn-primary-full"
                onClick={() => navigate(`/cours/${id}`)}
              >
                Retour au cours
              </button>
            </div>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="dashboard-wrapper">
      <Topbar role="etudiant" />
      <div className="quiz-wrapper">
        <div className="quiz-card">

          {/* HEADER */}
          <div className="quiz-header">
            <div>
              <div className="quiz-titre">{quiz.titre}</div>
              <div className="quiz-cours">{quiz.cours}</div>
            </div>
            <div className="quiz-timer">
              ⏱ {formatTime(timeLeft)} restantes
            </div>
          </div>

          {/* PROGRESSION */}
          <div className="quiz-progression">
            <div className="quiz-progress-info">
              <span>Question {currentQuestion + 1} sur {totalQuestions}</span>
              <span>{Object.keys(selectedOptions).length} / {totalQuestions} répondues</span>
            </div>
            <div className="quiz-dots">
              {quiz.questions.map((_, index) => (
                <div
                  key={index}
                  className={`quiz-dot 
                    ${index === currentQuestion ? 'current' : ''}
                    ${selectedOptions[index] !== undefined ? 'answered' : ''}
                  `}
                  onClick={() => setCurrentQuestion(index)}
                ></div>
              ))}
            </div>
          </div>

          {/* QUESTION */}
          <div className="question-box">
            <div className="question-num">Question {currentQuestion + 1}</div>
            <div className="question-text">{question.texte}</div>
            <div className="options-list">
              {question.options.map((option, index) => (
                <div
                  key={index}
                  className={`option-item ${selectedOptions[currentQuestion] === index ? 'selected' : ''}`}
                  onClick={() => handleSelect(index)}
                >
                  <div className={`option-circle ${selectedOptions[currentQuestion] === index ? 'selected' : ''}`}>
                    {selectedOptions[currentQuestion] === index && (
                      <div className="option-dot"></div>
                    )}
                  </div>
                  <span>{option}</span>
                </div>
              ))}
            </div>
          </div>

          {/* NAVIGATION */}
          <div className="quiz-nav">
            <button
              className="btn-outline"
              onClick={handlePrev}
              disabled={currentQuestion === 0}
            >
              ← Question précédente
            </button>
            <button
              className={`btn-primary ${currentQuestion === totalQuestions - 1 ? 'submit' : ''}`}
              onClick={handleNext}
            >
              {currentQuestion === totalQuestions - 1
                ? 'Terminer le quiz ✓'
                : 'Question suivante →'}
            </button>
          </div>

        </div>
      </div>
    </div>
  );
}

export default Quiz;