const grid = document.getElementById("grid");
const searchInput = document.getElementById("search");
const emptyState = document.getElementById("empty-state");
const detailOverlay = document.getElementById("detail");
const detailContent = document.getElementById("detail-content");
const closeDetailBtn = document.getElementById("close-detail");
const surpriseBtn = document.getElementById("surprise");
const startQuizBtn = document.getElementById("start-quiz");
const quizOverlay = document.getElementById("quiz");
const quizContent = document.getElementById("quiz-content");
const closeQuizBtn = document.getElementById("close-quiz");

function cardHtml(d) {
  return `
    <article class="card" data-id="${d.id}" tabindex="0" role="button" aria-label="${d.name}">
      <div class="card-icon">${d.icon}</div>
      <h2>${d.name}</h2>
      <p>${d.blurb}</p>
      <div class="tags">${d.topics.map(t => `<span class="tag">${t}</span>`).join("")}</div>
    </article>
  `;
}

function renderGrid(list) {
  grid.innerHTML = list.map(cardHtml).join("");
  emptyState.hidden = list.length > 0;

  grid.querySelectorAll(".card").forEach(card => {
    card.addEventListener("click", () => openDetail(card.dataset.id));
    card.addEventListener("keydown", e => {
      if (e.key === "Enter" || e.key === " ") {
        e.preventDefault();
        openDetail(card.dataset.id);
      }
    });
  });
}

function matches(d, query) {
  if (!query) return true;
  const haystack = [d.name, d.blurb, ...d.topics].join(" ").toLowerCase();
  return haystack.includes(query);
}

function applyFilter() {
  const query = searchInput.value.trim().toLowerCase();
  renderGrid(DISCIPLINES.filter(d => matches(d, query)));
}

function openDetail(id) {
  const d = DISCIPLINES.find(item => item.id === id);
  if (!d) return;

  detailContent.innerHTML = `
    <div class="detail-icon">${d.icon}</div>
    <h2>${d.name}</h2>
    <p>${d.blurb}</p>
    <h3>Common topics</h3>
    <div class="tags">${d.topics.map(t => `<span class="tag">${t}</span>`).join("")}</div>
    <h3>Career paths</h3>
    <ul>${d.careers.map(c => `<li>${c}</li>`).join("")}</ul>
    <h3>Fun fact</h3>
    <p class="fact">${d.fact}</p>
  `;
  detailOverlay.hidden = false;
}

function closeDetail() {
  detailOverlay.hidden = true;
}

searchInput.addEventListener("input", applyFilter);
closeDetailBtn.addEventListener("click", closeDetail);
detailOverlay.addEventListener("click", e => {
  if (e.target === detailOverlay) closeDetail();
});
document.addEventListener("keydown", e => {
  if (e.key === "Escape" && !detailOverlay.hidden) closeDetail();
});

surpriseBtn.addEventListener("click", () => {
  const pick = DISCIPLINES[Math.floor(Math.random() * DISCIPLINES.length)];
  openDetail(pick.id);
});

let quizStep = 0;
let quizScores = {};

function startQuiz() {
  quizStep = 0;
  quizScores = {};
  DISCIPLINES.forEach(d => { quizScores[d.id] = 0; });
  quizOverlay.hidden = false;
  renderQuizStep();
}

function renderQuizStep() {
  if (quizStep >= QUIZ.length) {
    renderQuizResult();
    return;
  }

  const q = QUIZ[quizStep];
  quizContent.innerHTML = `
    <p class="quiz-progress">Question ${quizStep + 1} of ${QUIZ.length}</p>
    <h2>${q.question}</h2>
    <div class="quiz-options">
      ${q.options.map((opt, i) => `<button class="quiz-option" data-index="${i}">${opt.text}</button>`).join("")}
    </div>
  `;

  quizContent.querySelectorAll(".quiz-option").forEach(btn => {
    btn.addEventListener("click", () => {
      const opt = q.options[Number(btn.dataset.index)];
      Object.entries(opt.scores).forEach(([id, points]) => {
        quizScores[id] = (quizScores[id] || 0) + points;
      });
      quizStep += 1;
      renderQuizStep();
    });
  });
}

function renderQuizResult() {
  const topScore = Math.max(...Object.values(quizScores));
  const topIds = Object.keys(quizScores).filter(id => quizScores[id] === topScore);
  const matches = topIds.map(id => DISCIPLINES.find(d => d.id === id)).slice(0, 2);

  quizContent.innerHTML = `
    <p class="quiz-progress">Your match</p>
    ${matches.map(d => `
      <div class="quiz-match">
        <div class="detail-icon">${d.icon}</div>
        <h2>${d.name}</h2>
        <p>${d.blurb}</p>
        <button class="quiz-view" data-id="${d.id}">View details</button>
      </div>
    `).join("")}
    <button id="retake-quiz">Retake quiz</button>
  `;

  quizContent.querySelectorAll(".quiz-view").forEach(btn => {
    btn.addEventListener("click", () => {
      quizOverlay.hidden = true;
      openDetail(btn.dataset.id);
    });
  });

  document.getElementById("retake-quiz").addEventListener("click", startQuiz);
}

function closeQuiz() {
  quizOverlay.hidden = true;
}

startQuizBtn.addEventListener("click", startQuiz);
closeQuizBtn.addEventListener("click", closeQuiz);
quizOverlay.addEventListener("click", e => {
  if (e.target === quizOverlay) closeQuiz();
});
document.addEventListener("keydown", e => {
  if (e.key === "Escape" && !quizOverlay.hidden) closeQuiz();
});

renderGrid(DISCIPLINES);
