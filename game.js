
  // ---------- QUIZ DATA (Enhanced but keeping original spirit) ----------
  const quiz = [
    {
      q: "HTML stands for?",
      options: [
        "Hyper Text Markup Language",
        "Home Tool Markup Language",
        "Hyper Tool Markup"
      ],
      answer: 0    // index 0 is correct
    },
    {
      q: "CSS used for?",
      options: [
        "Styling web pages",
        "Writing backend logic",
        "Managing databases"
      ],
      answer: 0
    },
    {
      q: "JavaScript is a?",
      options: [
        "Programming Language",
        "Web Browser",
        "Code Editor"
      ],
      answer: 0
    }
  ];

  // Game state
  let currentQuestionIndex = 0;
  let userScore = 0;
  let gameActive = true;        // to avoid double answers after finish
  let waitingForNext = false;    // prevent multiple clicks on options before next loads

  // DOM elements
  const quizContainer = document.getElementById("quizRoot");
  const questionEl = document.getElementById("question");
  const answersContainer = document.getElementById("answers");
  const nextButton = document.getElementById("nextBtn");
  const scoreDisplay = document.getElementById("score");

  // Helper: Update score display (visible during gameplay)
  function updateScoreDisplay() {
    if (gameActive && currentQuestionIndex < quiz.length) {
      scoreDisplay.innerText = ` Score: ${userScore} / ${quiz.length}`;
    } else if (!gameActive && currentQuestionIndex >= quiz.length) {
      // final screen handled separately, but keep safe
    } else {
      scoreDisplay.innerText = ` Score: ${userScore}`;
    }
  }

  // Load current question based on global index
  function loadCurrentQuestion() {
    // safety check: if game finished or index out of range, don't load normally
    if (!gameActive || currentQuestionIndex >= quiz.length) {
      return;
    }

    const qData = quiz[currentQuestionIndex];
    if (!qData) return;

    // Update question text
    questionEl.innerText = qData.q;

    // Build answers HTML (buttons)
    let answersHtml = "";
    qData.options.forEach((opt, idx) => {
      answersHtml += `
        <button class="option" data-opt-index="${idx}">
          ${escapeHtml(opt)}
        </button>
      `;
    });
    answersContainer.innerHTML = answersHtml;

    // Attach event listeners to each option button dynamically
    const optionButtons = document.querySelectorAll(".option");
    optionButtons.forEach(btn => {
      btn.addEventListener("click", (event) => {
        // prevent double answering if already waiting for next or game inactive
        if (waitingForNext || !gameActive || currentQuestionIndex >= quiz.length) return;
        
        const selectedIndex = parseInt(btn.getAttribute("data-opt-index"), 10);
        // Add visual feedback
        btn.classList.add("option-click-feedback");
        setTimeout(() => btn.classList.remove("option-click-feedback"), 180);
        
        // Check answer against current question's correct answer
        const isCorrect = (selectedIndex === qData.answer);
        if (isCorrect) {
          userScore++;
          updateScoreDisplay();
          // Optional: subtle success highlight on clicked option
          btn.style.backgroundColor = "#2c8c5e";
          btn.style.borderColor = "#a5f0c0";
          setTimeout(() => {
            if (btn) {
              btn.style.backgroundColor = "";
              btn.style.borderColor = "";
            }
          }, 250);
        } else {
          // wrong answer feedback : show but don't increment score
          btn.style.backgroundColor = "#aa3e4d";
          btn.style.borderColor = "#ffaaae";
          setTimeout(() => {
            if (btn) {
              btn.style.backgroundColor = "";
              btn.style.borderColor = "";
            }
          }, 280);
          
          // OPTIONAL: reveal correct answer highlight? (enhancement but not intrusive)
          // For better UX, we can indicate correct answer briefly without auto-advance confusion
          const correctIdx = qData.answer;
          const allOptions = document.querySelectorAll(".option");
          if (allOptions[correctIdx] && allOptions[correctIdx] !== btn) {
            allOptions[correctIdx].style.backgroundColor = "#2c6e5e";
            allOptions[correctIdx].style.borderColor = "#bbffcc";
            setTimeout(() => {
              if (allOptions[correctIdx]) {
                allOptions[correctIdx].style.backgroundColor = "";
                allOptions[correctIdx].style.borderColor = "";
              }
            }, 600);
          }
        }
        
        // Disable further clicks on all option buttons after answering
        waitingForNext = true;
        const allOpts = document.querySelectorAll(".option");
        allOpts.forEach(opt => {
          opt.disabled = true;
          opt.style.opacity = "0.7";
          opt.style.cursor = "default";
        });
        
        // After answering, we do NOT automatically call nextQuestion — wait for Next button click
        // But we set a flag so next button will proceed without re-answering.
        // Also change next button text maybe? keep simple
      });
    });
    
    // Ensure next button is enabled (reset text)
    nextButton.disabled = false;
    nextButton.style.opacity = "1";
    nextButton.innerText = "➡ Next Question";
    waitingForNext = false;   // we allow answering again? Actually after answering, waitingForNext becomes true.
    // But we set initially false, then clicking option sets waitingForNext = true and disables options.
    // The next button will reset state for next question.
    // Important: If no answer selected yet, waitingForNext stays false. After answer, it's true.
    // Edge case: user might spam next before answering: we must prevent moving forward without answering.
    // So we add logic inside handleNextQuestion.
  }

  // Small helper to escape HTML for safety
  function escapeHtml(str) {
    return str.replace(/[&<>]/g, function(m) {
      if (m === '&') return '&amp;';
      if (m === '<') return '&lt;';
      if (m === '>') return '&gt;';
      return m;
    }).replace(/[\uD800-\uDBFF][\uDC00-\uDFFF]/g, function(c) {
      return c;
    });
  }

  // Next question handler
  function handleNextQuestion() {
    // If game is finished (index beyond length), restart or do nothing.
    if (!gameActive && currentQuestionIndex >= quiz.length) {
      // We may still call restart via a potential restart button, but handle gracefully
      return;
    }
    
    // If currently waiting for answer (i.e., user hasn't answered current question yet)
    // meaning waitingForNext is false because no answer selected? Actually waitingForNext becomes true AFTER an answer is selected.
    // If user tries to click "Next" before choosing any option -> prevent.
    if (!waitingForNext && currentQuestionIndex < quiz.length) {
      // flash warning message in score area
      const originalMsg = scoreDisplay.innerText;
      scoreDisplay.innerText = "Please select an answer first! ";
      scoreDisplay.style.color = "#ffb347";
      setTimeout(() => {
        if (scoreDisplay && gameActive && currentQuestionIndex < quiz.length) {
          scoreDisplay.innerText = originalMsg;
          scoreDisplay.style.color = "";
        } else if (scoreDisplay) {
          scoreDisplay.style.color = "";
        }
      }, 1000);
      return;
    }
    
    // If we are at the end of quiz already (should not happen because next disabled on finish, but double-check)
    if (currentQuestionIndex >= quiz.length) {
      return;
    }
    
    // Move to next question index
    currentQuestionIndex++;
    
    // Check if we finished all questions
    if (currentQuestionIndex < quiz.length) {
      // Load next question, reset flags & enable fresh options
      gameActive = true;
      waitingForNext = false;   // new question has not been answered yet
      // enable next button
      nextButton.disabled = false;
      nextButton.innerText = "➡ Next Question";
      // Reload the question with fresh options
      loadCurrentQuestion();
      updateScoreDisplay();
    } else {
      // QUIZ FINISHED - Show final score screen with restart option
      finishQuiz();
    }
  }

  // Finish quiz: replace content with summary + restart button
  function finishQuiz() {
    gameActive = false;
    // Clear answers area and hide next button or repurpose
    // We'll replace inner HTML of quiz-box except wrapper? Better: replace content dynamically inside quizRoot but keep same outer div style.
    // Preserve smooth transition: we update inner content of .quiz-box with final screen.
    const finalScore = userScore;
    const totalQuestions = quiz.length;
    const percentage = Math.round((finalScore / totalQuestions) * 100);
    let message = "";
    if (percentage === 100) message = " Perfect! Mastermind! ";
    else if (percentage >= 66) message = " Great job! Keep learning ";
    else if (percentage >= 40) message = " Good attempt! Review & try again ";
    else message = "Don't give up! One more round will help! ";
    
    // Build final screen with restart button
    const finalHtml = `
      <h1> Quiz Completed </h1>
      <div style="font-size: 2.5rem; margin: 0.8rem 0; font-weight: bold; background: linear-gradient(145deg, #f5e67b, #ffcf4a); background-clip: text; -webkit-background-clip: text; color: transparent;">${finalScore} / ${totalQuestions}</div>
      <p style="font-size: 1.2rem; background: #191b3c; display: inline-block; padding: 0.3rem 1.2rem; border-radius: 40px;">⭐ Accuracy: ${percentage}% ⭐</p>
      <p style="margin-top: 1rem; font-size: 1rem;">${message}</p>
      <button id="restartQuizBtn" class="restart-btn"> Play Again </button>
    `;
    
    // replace content inside quiz-box but keep the class container
    quizContainer.innerHTML = finalHtml;
    
    // Re-attach restart event
    const restartBtn = document.getElementById("restartQuizBtn");
    if (restartBtn) {
      restartBtn.addEventListener("click", () => {
        resetAndRestartQuiz();
      });
    }
  }
  
  // full reset: restore original state, shuffle not needed but reset counters
  function resetAndRestartQuiz() {
    // Reset global variables
    currentQuestionIndex = 0;
    userScore = 0;
    gameActive = true;
    waitingForNext = false;
    
    // Rebuild the original quiz box structure using DOM
    // Instead of rewriting entire HTML, we can reconstruct within quizContainer
    // But easier: replace innerHTML with fresh structure (preserve same styling)
    quizContainer.innerHTML = `
      <h1> Quiz Game </h1>
      <div id="question">Loading challenge...</div>
      <div id="answers"></div>
      <button id="nextBtn" onclick="handleNextQuestion()">➡ Next Question</button>
      <div id="score"></div>
    `;
    
    // Re-fetch global references (since elements are recreated)
    // Reassign global DOM variables inside this function (or from outer scope)
    window.questionEl = document.getElementById("question");
    window.answersContainer = document.getElementById("answers");
    window.nextButton = document.getElementById("nextBtn");
    window.scoreDisplay = document.getElementById("score");
    
    // Update references used in load functions (important!)
    // We'll reassign original references if needed but the functions will use the new elements.
    // Since we are inside reset, we need to sync the outer variables with the new elements.
    // Because other functions like loadCurrentQuestion use these globals.
    if (questionEl && answersContainer && nextButton && scoreDisplay) {
      // update outer references 
      Object.assign(window, {
        questionEl: document.getElementById("question"),
        answersContainer: document.getElementById("answers"),
        nextButton: document.getElementById("nextBtn"),
        scoreDisplay: document.getElementById("score")
      });
    }
    
    // Reassign important global function references (ensure nextBtn onclick works)
    const newNextBtn = document.getElementById("nextBtn");
    if (newNextBtn) {
      // remove any previous listener and set fresh
      newNextBtn.onclick = handleNextQuestion;
    }
    
    // Reset state used by helper functions
    currentQuestionIndex = 0;
    userScore = 0;
    gameActive = true;
    waitingForNext = false;
    
    // Reload first question
    loadCurrentQuestion();
    updateScoreDisplay();
  }
  
  // Override window references to ensure consistency after reset but also initial load
  // This ensures the global functions are bound correctly.
  window.handleNextQuestion = handleNextQuestion;
  
  // initial load function call
  function initGame() {
    currentQuestionIndex = 0;
    userScore = 0;
    gameActive = true;
    waitingForNext = false;
    if (questionEl && answersContainer && nextButton && scoreDisplay) {
      loadCurrentQuestion();
      updateScoreDisplay();
    } else {
      // fallback: reassign if elements not set
      window.questionEl = document.getElementById("question");
      window.answersContainer = document.getElementById("answers");
      window.nextButton = document.getElementById("nextBtn");
      window.scoreDisplay = document.getElementById("score");
      loadCurrentQuestion();
      updateScoreDisplay();
    }
  }
  
  // Fix any missing references before init
  // Set global references from current DOM
  (function fixReferences() {
    window.questionEl = document.getElementById("question");
    window.answersContainer = document.getElementById("answers");
    window.nextButton = document.getElementById("nextBtn");
    window.scoreDisplay = document.getElementById("score");
    // Ensure the next button has the correct handler
    const nxt = document.getElementById("nextBtn");
    if (nxt) nxt.onclick = handleNextQuestion;
  })();
  
  // Start game
  initGame();