if ("scrollRestoration" in history) {
  history.scrollRestoration = "manual";
}

document.addEventListener("DOMContentLoaded", () => {
  const generateBtn = document.getElementById("generate-btn");
  const userInput = document.getElementById("user-input");

  if (generateBtn) {
    generateBtn.addEventListener("click", (e) => {
      e.preventDefault();
      handleGenUISearch();
    });
  }

  if (userInput) {
    userInput.addEventListener("keypress", (e) => {
      if (e.key === "Enter") {
        e.preventDefault();
        handleGenUISearch();
      }
    });
  }
});

/*
   GENERATIVE UI ENGINE*/
async function handleGenUISearch() {
  const userInput = document.getElementById("user-input");
  const outputArea = document.getElementById("gen-ui-output");

  if (!userInput || !outputArea) return;

  const query = userInput.value.trim();

  // 1. Guard Against Empty Input
  if (!query) {
    outputArea.innerHTML = `
      <p style="color: #8b0000; font-weight: bold; margin-top: 15px;">
        ⚠️ Please enter a topic or quote first!
      </p>`;
    return;
  }

  // 2. Render Loading State (Feedback)
  outputArea.innerHTML = `
    <div style="text-align: center; margin-top: 20px;">
      <p style="font-weight: bold; font-size: 1.1rem;">
        🎨 Generating custom Gen-UI study card for: <em>"${query}"</em>...
      </p>
      <div class="loader"></div>
    </div>
  `;
  outputArea.scrollIntoView({ behavior: "smooth", block: "start" });

  try {
    // 3. Puter AI API  generate  UI
    const styledPrompt = `GCSE English Literature revision flashcard infographic about ${query}. Strictly focus on context from the set texts: Macbeth, A Christmas Carol, Pride and Prejudice, or The Merchant of Venice. Clean dark theme, high contrast typography, detailed study key points, professional design.`;

    const generatedImg = await puter.ai.txt2img(styledPrompt);

    // 4. Generated UI Elements  into the DOM
    generatedImg.className = "gen-ui-img";
    generatedImg.alt = `Generated Revision Card for ${query}`;

    outputArea.innerHTML = `
      <div class="generated-card-wrapper" style="margin-top: 20px; text-align: center;">
        <div class="image-container">
          ${generatedImg.outerHTML}
        </div>
        <div style="margin-top: 15px;">
          <a href="${generatedImg.src}" download="revision-${query.replace(
      /\s+/g,
      "-"
    )}.png" class="tab-btn active" style="text-decoration: none; display: inline-block;">
            📥 Download Card
          </a>
        </div>
      </div>
    `;
  } catch (error) {
    console.error("Generative UI Error:", error);
    outputArea.innerHTML = `
      <p style="color: #8b0000; font-weight: bold; margin-top: 15px;">
        ❌ Failed to generate Gen-UI card. Check console or network connection.
      </p>`;
  }
}

// Updated openTab function to handle section/heading scrolling
function openTab(event, tabName, targetId = null) {
  // 1. Hide all tab content sections
  const contents = document.querySelectorAll(".tab-content");
  contents.forEach((content) => content.classList.remove("active"));

  // 2. Remove active state from all buttons
  const buttons = document.querySelectorAll(".tab-btn");
  buttons.forEach((button) => button.classList.remove("active"));

  // 3. Display target tab
  const activeTab = document.getElementById(tabName);
  if (activeTab) {
    activeTab.classList.add("active");
  }

  // 4. Highlight target tab button if applicable
  if (event && event.currentTarget) {
    event.currentTarget.classList.add("active");
  }

  // 5. Scroll directly to heading if targetId is provided
  if (targetId) {
    setTimeout(() => {
      const headingTarget = document.getElementById(targetId);
      if (headingTarget) {
        headingTarget.scrollIntoView({ behavior: "smooth", block: "start" });
      }
    }, 10);
  }
}

const AVATAR_IMAGES = {
  neutral: "images/scrooge-neutral.png",
  happy: "images/scrooge-happy.png",
  angry: "images/scrooge-angry.png",
};

let currentQuestions = [];
let currentQuestionIndex = 0;
let score = 0;
let timer = null;
let timeLeft = 20;

const QUESTION_BANK = [
  // Macbeth Questions
  {
    text: "macbeth",
    question: "Who encourages Macbeth to kill King Duncan?",
    options: ["Lady Macbeth", "Banquo", "Macduff", "King Duncan"],
    answer: 0,
  },

  {
    text: "macbeth",
    question:
      "Which character escapes the murderers sent to kill Banquo and his son?",
    options: ["Fleance", "Malcolm", "Donalbain", "Macduff"],
    answer: 0,
  },
  {
    text: "macbeth",
    question: "Which royal house is King Duncan from?",
    options: ["Scotland", "Wales", "Ireland", "England"],
    answer: 0,
  },

  // A Christmas Carol Questions
  {
    text: "carol",
    question: "Who is Scrooge's deceased business partner?",
    options: ["Jacob Marley", "Bob Cratchit", "Tiny Tim", "Belle"],
    answer: 0,
  },
  {
    text: "carol",
    question:
      "What does Scrooge buy for the Cratchit family on Christmas morning?",
    options: [
      "The prize turkey",
      "A goose",
      "A Christmas pudding",
      "A brand new stove",
    ],
    answer: 0,
  },
  {
    text: "carol",
    question: "What famous phrase does Tiny Tim say at the end of the novella?",
    options: [
      "God bless us, every one!",
      "Bah, humbug!",
      "Merry Christmas to all!",
      "A merry Christmas and a happy new year!",
    ],
    answer: 0,
  },

  // Pride and Prejudice Questions
  {
    text: "pride",
    question: "Who is the owner of Pemberley?",
    options: ["Mr. Darcy", "Mr. Bingley", "Mr. Wickham", "Mr Collins"],
    answer: 0,
  },
  {
    text: "pride",
    question: "Which Bennet daughter is the main protagonist of the novel?",
    options: ["Elizabeth", "Jane", "Lydia", "Mary"],
    answer: 0,
  },
  {
    text: "pride",
    question: "Who does Lydia Bennet scandalously run away with?",
    options: ["Mr. Wickham", "Mr. Bingley", "Mr. Collins", "Mr. Darcy"],
    answer: 0,
  },

  // Merchant of Venice Questions
  {
    text: "merchant",
    question: "What material is the winning casket made of?",
    options: ["Lead", "Gold", "Silver", "Bronze"],
    answer: 0,
  },
  {
    text: "merchant",
    question:
      "What penalty does Shylock demand if Antonio defaults on the loan?",
    options: [
      "A pound of flesh",
      "All of Antonio's ships",
      "10000 ducats",
      "Antonio's freedom",
    ],
    answer: 0,
  },
  {
    text: "merchant",
    question:
      "Which casket must suitors select to win Portia's hand in marriage?",
    options: ["Lead", "Gold", "Silver", "Bronze"],
    answer: 0,
  },
];
let activeQuestions = [];

function loadQuizQuestions() {
  const selectedPair = document.getElementById("text-pair-select").value;

  // Filter questions with selected pair
  activeQuestions = allQuestions.filter((q) => {
    if (selectedPair === "macbeth-carol")
      return q.text === "macbeth" || q.text === "carol";
    if (selectedPair === "macbeth-pride")
      return q.text === "macbeth" || q.text === "pride";
    if (selectedPair === "merchant-pride")
      return q.text === "merchant" || q.text === "pride";
    if (selectedPair === "merchant-carol")
      return q.text === "merchant" || q.text === "carol";
  });

  // Reset quiz UI with the new activeQuestions array
  renderQuiz();
}

document.addEventListener("DOMContentLoaded", () => {
  const startBtn = document.getElementById("start-btn");
  if (startBtn) {
    startBtn.addEventListener("click", startGame);
  }
});

function startGame() {
  // 1. Grab the user's selected text pair from the dropdown
  const pairSelect = document.getElementById("text-pair-select");
  const selectedPair = pairSelect ? pairSelect.value : "macbeth-carol";

  // 2. Filter QUESTION_BANK to ONLY include questions matching the 2 chosen texts
  currentQuestions = QUESTION_BANK.filter((q) => {
    if (selectedPair === "macbeth-carol")
      return q.text === "macbeth" || q.text === "carol";
    if (selectedPair === "macbeth-pride")
      return q.text === "macbeth" || q.text === "pride";
    if (selectedPair === "merchant-pride")
      return q.text === "merchant" || q.text === "pride";
    if (selectedPair === "merchant-carol")
      return q.text === "merchant" || q.text === "carol";
    return false;
  });

  // 3. Safeguard check
  if (!currentQuestions || currentQuestions.length === 0) {
    alert("No questions found !");
    return;
  }

  // 4. Reset game state
  score = 0;
  currentQuestionIndex = 0;
  document.getElementById("score").textContent = score;

  // 5. Reveal quiz card (Fixed syntax error)
  const quizCard = document.getElementById("quiz-card");
  if (quizCard) {
    quizCard.classList.remove("hidden");
  }

  // 6. Start the quiz and avatar cycle
  loadQuestion();
}

function loadQuestion() {
  updateAvatar("neutral");

  const currentQ = currentQuestions[currentQuestionIndex];

  document.getElementById("question-text").textContent = currentQ.question;

  const optionsContainer = document.getElementById("options-container");
  optionsContainer.innerHTML = "";

  currentQ.options.forEach((optionText) => {
    const btn = document.createElement("button");
    btn.className = "option-btn";
    btn.textContent = optionText;
    btn.addEventListener("click", () =>
      handleAnswer(optionText, currentQ.correct)
    );
    optionsContainer.appendChild(btn);
  });

  startTimer();
}

function handleAnswer(selectedOption, correctAnswer) {
  clearInterval(timer);

  const buttons = document.querySelectorAll(".option-btn");
  buttons.forEach((btn) => (btn.disabled = true));

  const currentQuestion = currentQuestions[currentQuestionIndex];
  const actualCorrectText = currentQuestion.options[currentQuestion.answer];

  // Works whether selectedOption is passed as the text string OR the index number
  const isCorrect =
    selectedOption === actualCorrectText ||
    Number(selectedOption) === Number(correctAnswer);

  if (isCorrect) {
    score += 10;
    document.getElementById("score").textContent = score;
    updateAvatar("happy");
  } else {
    updateAvatar("angry");
  }

  setTimeout(() => {
    currentQuestionIndex++;
    if (currentQuestionIndex < currentQuestions.length) {
      loadQuestion();
    } else {
      endGame();
    }
  }, 1500);

  setTimeout(() => {
    currentQuestionIndex++;
    if (currentQuestionIndex < currentQuestions.length) {
      loadQuestion();
    } else {
      endGame();
    }
  }, 1500);
}

function startTimer() {
  clearInterval(timer);
  timeLeft = 20;
  document.getElementById("time-left").textContent = timeLeft;

  timer = setInterval(() => {
    timeLeft--;
    document.getElementById("time-left").textContent = timeLeft;

    if (timeLeft <= 0) {
      clearInterval(timer);
      updateAvatar("angry");

      setTimeout(() => {
        currentQuestionIndex++;
        if (currentQuestionIndex < currentQuestions.length) {
          loadQuestion();
        } else {
          endGame();
        }
      }, 1500);
    }
  }, 1000);
}

function updateAvatar(state) {
  const avatarContainer = document.getElementById("character-avatar");
  if (AVATAR_IMAGES[state]) {
    avatarContainer.style.backgroundImage = `url('${AVATAR_IMAGES[state]}')`;
  }
}

function endGame() {
  clearInterval(timer);
  document.getElementById(
    "question-text"
  ).textContent = `Game Over! Final Score: ${score} points!`;
  document.getElementById("options-container").innerHTML = "";
  updateAvatar("happy");
}

document.addEventListener("DOMContentLoaded", () => {
  const userInput = document.getElementById("user-input");
  const modal = document.getElementById("learner-modal");
  const checkbox = document.getElementById("learner-agree-checkbox");
  const closeBtn = document.getElementById("close-modal-btn");

  // 1. Trigger Modal on First Search Bar Click
  if (userInput && modal) {
    userInput.addEventListener("focus", () => {
      // Check browser storage to see if user has already accepted
      const hasAccepted = localStorage.getItem("hasAcceptedLearnerStatement");

      if (!hasAccepted) {
        modal.style.display = "flex"; // Show modal
        userInput.blur(); // Remove cursor focus from input until modal is completed
      }
    });
  }

  // 2. Enable Continue Button ONLY when Checkbox is Ticked
  if (checkbox && closeBtn) {
    checkbox.addEventListener("change", () => {
      closeBtn.disabled = !checkbox.checked;
    });

    // 3. Close Modal & Save Agreement State
    closeBtn.addEventListener("click", () => {
      if (checkbox.checked) {
        localStorage.setItem("hasAcceptedLearnerStatement", "true");
        modal.style.display = "none";
        userInput.focus(); // Return cursor back to search bar
      }
    });
  }
});
