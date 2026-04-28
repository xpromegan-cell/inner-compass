const calendarEvents = [
  { time: "09:00", title: "Team planning", area: "Career / work", important: true },
  { time: "11:30", title: "Call with sister", area: "Family", important: false },
  { time: "14:00", title: "Product presentation", area: "Career / work", important: true },
  { time: "18:30", title: "Evening reset", area: "Life balance", important: false }
];

const coaches = [
  { name: "Mara Liepa", meta: "ICF PCC / Career / English, Latvian / EUR 95", note: "Career direction, confidence, and work transitions." },
  { name: "Daniel Brooks", meta: "ICF ACC / Relationships / English / EUR 70", note: "Communication patterns and personal boundaries." },
  { name: "Elena Ruiz", meta: "ICF MCC / Purpose / English, Spanish / EUR 160", note: "Meaning, leadership identity, and major life decisions." }
];

const questionSeeds = [
  "What would feel most supportive for you today?",
  "Looking at your calendar, where do you most want to be intentional?",
  "What support would help you show up well for your next important moment?",
  "What goal feels meaningful enough to protect time for today?",
  "What would you like to learn about yourself from how today unfolds?"
];

const defaultState = {
  signedIn: false,
  currentQuestion: 0,
  questions: [...questionSeeds],
  answers: Array(questionSeeds.length).fill(""),
  goals: [
    {
      id: crypto.randomUUID(),
      area: "Habits / discipline",
      title: "Build a steady reflection habit",
      action: "Complete a 10-minute evening check-in",
      time: "18:30",
      status: "Synced",
      shared: false
    }
  ],
  feedback: [],
  feedbackRequired: ["Product presentation"],
  archive: [],
  comparingArchiveId: "",
  support: { event: "", type: "", messages: [] },
  mood: "",
  skin: "linen",
  calendarMode: "important",
  style: "Gentle reflective",
  source: "Calendar, goals, and random life area",
  tone: "Gentle",
  summary: "Choose your mood and answer the first question. The AI coach will stay in inquiry, helping you notice what matters before turning it into action."
};

let state = loadState();

function loadState() {
  const saved = localStorage.getItem("inner-compass-demo");
  if (!saved) return structuredClone(defaultState);
  try {
    return { ...structuredClone(defaultState), ...JSON.parse(saved) };
  } catch {
    return structuredClone(defaultState);
  }
}

function saveState() {
  localStorage.setItem("inner-compass-demo", JSON.stringify(state));
}

function render() {
  document.body.dataset.skin = state.skin;
  document.querySelector("#app").innerHTML = state.signedIn ? appTemplate() : authTemplate();
  bindEvents();
  saveState();
}

function authTemplate() {
  return `
    <main class="auth-wrap">
      <section class="auth-card ritual-card">
        <div class="brand-orb">IC</div>
        <p class="section-kicker">AI coaching calendar</p>
        <h1>A quiet place to meet your day.</h1>
        <p>Connect Google Calendar, reflect with ICF-style questions, and let your intentions become gentle anchors in real time.</p>
        <button class="google-button" id="googleSignIn" type="button"><span>G</span> Continue with Google</button>
        <small>Prototype only: Google registration and calendar permission are simulated.</small>
      </section>
    </main>
  `;
}

function appTemplate() {
  const stats = [
    {
      number: state.feedback.length + state.goals.length + 8,
      title: "Moments of follow-through",
      subtitle: "Tasks completed this month",
      target: "tasks",
      aria: "Open completed tasks section"
    },
    {
      number: state.goals.length,
      title: "Intentions currently alive",
      subtitle: "Active goals you are nurturing",
      target: "goals",
      aria: "Open active goals section"
    },
    {
      number: calendarEvents.length,
      title: "Calendar anchors today",
      subtitle: "Events shaping your day",
      target: "calendar",
      aria: "Open calendar coaching section"
    },
    {
      number: Math.max(5, state.answers.filter(Boolean).length + state.goals.length + state.feedback.length),
      title: "Insights gathered",
      subtitle: "Reflections from this week",
      target: "archive",
      aria: "Open insights and question archive section"
    }
  ];

  return `
    <main class="app-shell">
      <header class="hero">
        <div class="top-pill">
          <div class="brand"><span class="brand-orb small">IC</span> Inner Compass</div>
          <div class="skin-list top-skins" aria-label="Appearance skin">
            ${["linen", "forest", "dusk"].map((skin) => `<button class="skin-dot skin-${skin} ${state.skin === skin ? "active" : ""}" data-skin="${skin}" title="${skin} skin" type="button"></button>`).join("")}
          </div>
          <div class="connected"><span>Google Calendar connected</span><button class="soft-button compact" id="signOut" type="button">Sign out</button></div>
        </div>
        <p class="date-label">${new Date().toLocaleDateString(undefined, { weekday: "long", month: "long", day: "numeric" })}</p>
        <h1>How are you <em>truly</em><br />showing up today?</h1>
        <p class="hero-copy">A soft pause before the day begins. Notice what is present, choose what matters, and let your calendar hold the next gentle commitment.</p>
        <section class="insight-grid">${stats.map(statCard).join("")}</section>
      </header>
      ${navTemplate()}
      ${todayTemplate()}
      ${calendarTemplate()}
      ${goalsTemplate()}
      ${feedbackTemplate()}
      ${archiveTemplate()}
      ${coachTemplate()}
      ${tasksTemplate()}
      ${settingsTemplate()}
      <footer class="footer-actions">
        <button class="soft-button" id="resetDemo" type="button">Reset demo</button>
        <button class="primary-button" id="quickSchedule" type="button">Schedule focus block</button>
      </footer>
    </main>
  `;
}

function settingsTemplate() {
  return `
    <section id="settings" class="section-stack">
      <p class="section-kicker">Settings</p>
      <h2 class="section-title">Shape the way coaching meets you</h2>
      <article class="settings-bar ritual-card">
      ${selectMarkup("Coaching style", "styleInput", state.style, ["Gentle reflective", "Deep inquiry", "Practical accountability", "Executive focus"])}
      ${selectMarkup("Question source", "sourceInput", state.source, ["Calendar, goals, and random life area", "Calendar events first", "Goals first", "Random life area"])}
      ${selectMarkup("Reminder tone", "toneInput", state.tone, ["Gentle", "Direct", "Warm and encouraging"])}
      <div>
        <p class="section-kicker">Calendar coaching mode</p>
        <div class="settings-radios">
          ${[
            ["all", "Coach me on all events"],
            ["important", "Important events only"],
            ["selected", "Only events I select"],
            ["goals", "Events connected to my goals"]
          ].map(([value, label]) => `<label class="soft-row"><input name="calendarMode" value="${value}" type="radio" ${state.calendarMode === value ? "checked" : ""} />${label}</label>`).join("")}
        </div>
      </div>
      </article>
    </section>
  `;
}

function navTemplate() {
  const items = [["Today", "today"], ["Calendar", "calendar"], ["Goals", "goals"], ["Feedback", "feedback"], ["Q&A archive", "archive"], ["Find coach", "coach"], ["Settings", "settings"]];
  return `<nav class="nav-list">${items.map(([label, id], index) => `<button class="nav-item ${index === 0 ? "active" : ""}" data-target="${id}" type="button">${label}</button>`).join("")}</nav>`;
}

function todayTemplate() {
  const moods = ["Open and energised", "Calm and focused", "A little scattered", "Heavy but here", "Curious and reflective", "Uncertain"];
  return `
    <section id="today" class="section-stack">
      <article class="ritual-card panel">
        <p class="section-kicker">Morning check-in</p>
        <h2>What is the honest weather inside you?</h2>
        <div class="mood-list">${moods.map((mood) => `<button class="mood-chip ${state.mood === mood ? "selected" : ""}" data-mood="${escapeHtml(mood)}" type="button">${mood}</button>`).join("")}</div>
        ${state.mood ? `<p class="support-copy">That's a meaningful place to begin.</p>` : ""}
      </article>
      <section id="coaching" class="coaching-grid">
        <article class="ritual-card panel question-card">
          <div class="panel-heading"><p class="section-kicker">Central coaching question</p><span>${state.currentQuestion + 1}/${state.questions.length}</span></div>
          <h2>${escapeHtml(state.questions[state.currentQuestion] || questionSeeds[0])}</h2>
          <textarea id="answerInput" placeholder="Let the answer arrive slowly. A sentence is enough to begin.">${escapeHtml(state.answers[state.currentQuestion] || "")}</textarea>
          <div class="prompt-row">
            <button class="soft-button" data-prompt="What I need most today is..." type="button">Explore support</button>
            <button class="soft-button" data-prompt="The intention I want to carry is..." type="button">Clarify intention</button>
          </div>
          <div class="button-row">
            <button class="soft-button" id="previousQuestion" type="button">Back</button>
            <button class="primary-button" id="nextQuestion" type="button">Create next question</button>
          </div>
        </article>
        <article class="ritual-card panel mirror-card">
          <p class="section-kicker">AI coaching mirror</p>
          <p>${escapeHtml(state.summary)}</p>
          <button class="soft-button wide" id="generateSummary" type="button">Reflect on answers</button>
        </article>
      </section>
    </section>
  `;
}

function calendarTemplate() {
  return `
    <section id="calendar" class="section-stack">
      <p class="section-kicker">Google Calendar coaching</p>
      <h2 class="section-title">What your calendar is asking of you today</h2>
      <p class="section-copy">The calendar is treated as context for presence, not pressure. Each event can become a gentle preparation or reflection moment.</p>
      <div class="calendar-layout">
        <article class="ritual-card panel">
          <p class="section-kicker">Current coaching mode</p>
          <h2>${calendarModeLabel()}</h2>
          <p class="section-copy left-copy">You can change this preference in Settings at the bottom of the page.</p>
        </article>
        <article class="ritual-card panel timeline">
          ${calendarEvents.map((event) => `
            <div class="timeline-item">
              <p>${escapeHtml(event.title)}</p>
              <span>${event.time} / ${escapeHtml(event.area)} / ${event.important ? "invites preparation" : "gentle anchor"}</span>
              <button class="soft-button compact" data-support="${escapeHtml(event.title)}" type="button">Need support?</button>
            </div>
          `).join("")}
        </article>
      </div>
      ${supportTemplate()}
    </section>
  `;
}

function tasksTemplate() {
  const completed = [
    "Prepared for Product presentation",
    "Completed evening check-in",
    "Scheduled focus block",
    "Captured after-event learning"
  ];
  return `
    <section id="tasks" class="section-stack">
      <p class="section-kicker">Completed tasks</p>
      <h2 class="section-title">Moments where intention became action</h2>
      <div class="card-grid">${completed.map((task) => `<article class="ritual-card mini-card"><h3>${escapeHtml(task)}</h3><p>Completed this month</p></article>`).join("")}</div>
    </section>
  `;
}

function calendarModeLabel() {
  const labels = {
    all: "Coach me on all events",
    important: "Important events only",
    selected: "Only events I select",
    goals: "Events connected to my goals"
  };
  return labels[state.calendarMode] || labels.important;
}

function supportTemplate() {
  if (!state.support.event) return "";
  return `
    <article id="support-chat" class="ritual-card panel support-chat">
      <p class="section-kicker">Support chat</p>
      <h2>${escapeHtml(state.support.event)}</h2>
      <div class="prompt-row">
        <button class="soft-button ${state.support.type === "info" ? "selected-soft" : ""}" data-support-type="info" type="button">Info support</button>
        <button class="soft-button ${state.support.type === "emotional" ? "selected-soft" : ""}" data-support-type="emotional" type="button">Emotional support</button>
      </div>
      <div class="chat-window">${state.support.messages.map((message) => `<div class="chat-message ${message.role}"><strong>${message.role === "ai" ? "AI coach" : "You"}</strong><p>${escapeHtml(message.text)}</p></div>`).join("")}</div>
      <div class="chat-compose"><input id="chatInput" placeholder="Reply to the AI coach..." /><button class="primary-button" id="sendChat" type="button">Send</button></div>
    </article>
  `;
}

function goalsTemplate() {
  return `
    <section id="goals" class="section-stack">
      <p class="section-kicker">Intentions into action</p>
      <h2 class="section-title">Goals that still feel human</h2>
      <article class="ritual-card panel goal-form">
        ${selectMarkup("Life area", "lifeAreaInput", "Career / work", ["Career / work", "Relationships", "Emotional wellbeing", "Purpose / meaning", "Habits / discipline", "Family", "Creativity", "Life balance"])}
        ${inputMarkup("Goal", "goalInput", "Create a calmer morning routine")}
        ${inputMarkup("Next action", "actionInput", "Prepare before the 10:00 meeting")}
        ${selectMarkup("When", "timeInput", "09:00", ["09:00", "12:30", "16:00", "18:30"])}
        <button class="primary-button" id="addAction" type="button">Add goal</button>
      </article>
      <div class="card-grid">${state.goals.map((goal) => `<article class="ritual-card mini-card"><p class="section-kicker">${escapeHtml(goal.area)}</p><h3>${escapeHtml(goal.title)}</h3><p>${escapeHtml(goal.action)} / ${escapeHtml(goal.time)} / ${goal.shared ? "shared with manager" : "private"}</p></article>`).join("")}</div>
    </section>
  `;
}

function feedbackTemplate() {
  return `
    <section id="feedback" class="section-stack">
      <p class="section-kicker">After-event reflection</p>
      <h2 class="section-title">Let the day teach you something</h2>
      <article class="ritual-card panel">
        ${selectMarkup("Event for feedback", "feedbackEventInput", calendarEvents[0].title, calendarEvents.map((event) => event.title))}
        <div class="feedback-list">
          <p class="section-kicker">Ask feedback after</p>
          ${calendarEvents.map((event) => `<label class="soft-row"><input data-feedback-required="${escapeHtml(event.title)}" type="checkbox" ${state.feedbackRequired.includes(event.title) ? "checked" : ""} />${event.time} / ${escapeHtml(event.title)}</label>`).join("")}
        </div>
        ${textareaMarkup("How did it go?", "feedbackWent")}
        ${textareaMarkup("What did you learn?", "feedbackLearned")}
        ${textareaMarkup("What would you do differently?", "feedbackDifferent")}
        <label class="soft-row"><input id="followUpInput" type="checkbox" />Schedule a follow-up coaching reflection</label>
        <button class="primary-button fit" id="saveFeedback" type="button">Save feedback</button>
      </article>
    </section>
  `;
}

function archiveTemplate() {
  const today = { id: "current", date: new Date().toLocaleDateString(undefined, { month: "long", day: "numeric", year: "numeric" }), questions: state.questions, answers: state.answers };
  return `
    <section id="archive" class="section-stack">
      <p class="section-kicker">Q&A archive</p>
      <h2 class="section-title">Return to the questions and notice what changed</h2>
      <div class="archive-list">${[today, ...state.archive].map((entry) => `
        <article class="ritual-card mini-card">
          <div class="archive-head"><h3>${escapeHtml(entry.date)} question set</h3><button class="soft-button compact" data-answer-again="${escapeHtml(entry.id)}" type="button">Answer questions again</button></div>
          <details><summary>View questions and answers</summary>${entry.questions.map((question, index) => `<p><strong>Q:</strong> ${escapeHtml(question)}<br /><strong>A:</strong> ${escapeHtml(entry.answers[index] || "No answer yet")}</p>`).join("")}</details>
          <p class="compare-box">${escapeHtml(entry.compare || "Answer this set again later and AI can comment on what changed.")}</p>
        </article>
      `).join("")}</div>
    </section>
  `;
}

function coachTemplate() {
  return `
    <section id="coach" class="section-stack">
      <p class="section-kicker">Human coaching</p>
      <h2 class="section-title">Find a live coach when the moment needs another person</h2>
      <article class="ritual-card panel">
        <div class="coach-filters">
          ${["Career / work,Relationships,Purpose / meaning,Leadership", "English,Latvian,Russian,Spanish", "Under EUR 75,EUR 75-150,EUR 150+", "ICF certified,EMCC certified,Any verified coach"].map((list) => `<select>${list.split(",").map((item) => `<option>${item}</option>`).join("")}</select>`).join("")}
        </div>
        <div class="card-grid">${coaches.map((coach) => `<article class="mini-card coach-card"><h3>${escapeHtml(coach.name)}</h3><span>${escapeHtml(coach.meta)}</span><p>${escapeHtml(coach.note)}</p><button class="soft-button compact" type="button">View profile</button></article>`).join("")}</div>
      </article>
    </section>
  `;
}

function bindEvents() {
  document.querySelector("#googleSignIn")?.addEventListener("click", () => {
    state.signedIn = true;
    showToast("Google account connected. Calendar access simulated.");
    render();
  });
  document.querySelector("#signOut")?.addEventListener("click", () => {
    state.signedIn = false;
    render();
  });
  document.querySelectorAll(".nav-item").forEach((button) => {
    button.addEventListener("click", () => {
      document.querySelectorAll(".nav-item").forEach((item) => item.classList.remove("active"));
      button.classList.add("active");
      document.querySelector(`#${button.dataset.target}`)?.scrollIntoView({ behavior: "smooth", block: "start" });
    });
  });
  document.querySelectorAll("[data-skin]").forEach((button) => {
    button.addEventListener("click", () => {
      state.skin = button.dataset.skin;
      showToast(`${state.skin} skin applied.`);
      render();
    });
  });
  document.querySelectorAll("[data-mood]").forEach((button) => {
    button.addEventListener("click", () => {
      state.mood = button.dataset.mood;
      showToast("That's a meaningful place to begin.");
      render();
    });
  });
  ["styleInput", "sourceInput", "toneInput"].forEach((id) => {
    document.querySelector(`#${id}`)?.addEventListener("change", (event) => {
      state[id.replace("Input", "")] = event.target.value;
      showToast("Personalization saved.");
      render();
    });
  });
  document.querySelector("#answerInput")?.addEventListener("input", (event) => {
    state.answers[state.currentQuestion] = event.target.value;
    saveState();
  });
  document.querySelectorAll("[data-prompt]").forEach((button) => {
    button.addEventListener("click", () => {
      document.querySelector("#answerInput").value = button.dataset.prompt;
      state.answers[state.currentQuestion] = button.dataset.prompt;
      saveState();
    });
  });
  document.querySelector("#previousQuestion")?.addEventListener("click", () => {
    state.currentQuestion = Math.max(0, state.currentQuestion - 1);
    render();
  });
  document.querySelector("#nextQuestion")?.addEventListener("click", nextQuestion);
  document.querySelector("#generateSummary")?.addEventListener("click", () => {
    state.summary = "What stands out is not only what you want to do, but how you want to meet the day. What choice would honor that?";
    render();
  });
  document.querySelectorAll("input[name='calendarMode']").forEach((input) => {
    input.addEventListener("change", () => {
      state.calendarMode = input.value;
      showToast("Calendar coaching preference saved.");
      render();
    });
  });
  document.querySelectorAll("[data-support]").forEach((button) => {
    button.addEventListener("click", () => requestSupport(button.dataset.support));
  });
  document.querySelectorAll("[data-support-type]").forEach((button) => {
    button.addEventListener("click", () => chooseSupport(button.dataset.supportType));
  });
  document.querySelector("#sendChat")?.addEventListener("click", sendChat);
  document.querySelector("#addAction")?.addEventListener("click", addAction);
  document.querySelectorAll("[data-feedback-required]").forEach((input) => {
    input.addEventListener("change", () => {
      const title = input.dataset.feedbackRequired;
      state.feedbackRequired = input.checked ? [...new Set([...state.feedbackRequired, title])] : state.feedbackRequired.filter((item) => item !== title);
      showToast("Feedback reminder preference saved.");
      render();
    });
  });
  document.querySelector("#saveFeedback")?.addEventListener("click", saveFeedback);
  document.querySelectorAll("[data-answer-again]").forEach((button) => {
    button.addEventListener("click", () => answerAgain(button.dataset.answerAgain));
  });
  document.querySelector("#resetDemo")?.addEventListener("click", () => {
    state = structuredClone(defaultState);
    showToast("Demo reset.");
    render();
  });
  document.querySelector("#quickSchedule")?.addEventListener("click", () => {
    state.goals.unshift({ id: crypto.randomUUID(), area: "Life balance", title: "Protect reflective space", action: "15-minute coaching check-in", time: "09:00", status: "Synced", shared: false });
    showToast("Focus block scheduled.");
    render();
  });
}

function buildLiveQuestion(answer) {
  const event = calendarEvents.find((item) => item.important) || calendarEvents[0];
  const goal = state.goals[0];
  const lower = answer.toLowerCase();
  if (lower.includes("meeting") || lower.includes("work") || lower.includes("presentation")) return `When you think about ${event.title}, what outcome would feel meaningful and within your influence?`;
  if (lower.includes("family") || lower.includes("relationship")) return "What quality of presence would you like to bring into that relationship today?";
  if (lower.includes("tired") || lower.includes("heavy") || lower.includes("stress")) return "What would support you to honour your energy while still keeping one important commitment?";
  if (goal) return `How does your goal "${goal.title}" connect with the way you want to show up today?`;
  return "What are you noticing now that might be important to stay with a little longer?";
}

function nextQuestion() {
  const answer = (state.answers[state.currentQuestion] || "").trim();
  if (!answer) {
    showToast("Write a short reflection first.");
    return;
  }
  if (state.currentQuestion === state.questions.length - 1) {
    archiveCompletedSession();
    const nextEvent = calendarEvents.find((event) => event.important) || calendarEvents[0];
    state.summary = `Based on your mood, replies, and today's calendar, the invitation is to prepare intentionally for ${nextEvent.title}, protect one realistic intention, and reflect after the moment has passed.`;
    showToast("Daily check-in completed.");
    render();
    return;
  }
  state.questions[state.currentQuestion + 1] = buildLiveQuestion(answer);
  state.currentQuestion += 1;
  render();
}

function archiveCompletedSession() {
  const completedAnswers = state.answers.map((answer) => answer.trim());
  if (!completedAnswers.some(Boolean)) return;
  if (state.comparingArchiveId) {
    const original = state.archive.find((entry) => entry.id === state.comparingArchiveId);
    if (original) original.compare = compareAnswers(original.answers, completedAnswers);
    state.comparingArchiveId = "";
    return;
  }
  const date = new Date().toLocaleDateString(undefined, { month: "long", day: "numeric", year: "numeric" });
  if (state.archive.some((entry) => entry.date === date)) return;
  state.archive.unshift({ id: crypto.randomUUID(), date, questions: [...state.questions], answers: completedAnswers, compare: "" });
}

function compareAnswers(previous, current) {
  const previousText = previous.join(" ").toLowerCase();
  const currentText = current.join(" ").toLowerCase();
  if (currentText.length > previousText.length && (currentText.includes("will") || currentText.includes("action"))) return "AI comparison: your newer answers sound more concrete and action-oriented. There is more ownership around what you will do next.";
  if (currentText.includes("calm") && !previousText.includes("calm")) return "AI comparison: calm appears more clearly in the new answers, suggesting a shift toward steadier intention.";
  return "AI comparison: your answers changed in tone and emphasis. What feels more true now than it did the first time?";
}

function requestSupport(eventTitle) {
  state.support = { event: eventTitle, type: "", messages: [{ role: "ai", text: `Before ${eventTitle}, what kind of support would feel most useful?` }] };
  showToast("Choose info or emotional support.");
  render();
  window.setTimeout(() => document.querySelector("#support-chat")?.scrollIntoView({ behavior: "smooth" }), 30);
}

function chooseSupport(type) {
  const opening = type === "info"
    ? `What information would make you feel prepared for ${state.support.event}, and what do you already know?`
    : `What emotion is most present as you think about ${state.support.event}, and what would help you meet it with care?`;
  state.support.type = type;
  state.support.messages.push({ role: "ai", text: opening });
  render();
}

function sendChat() {
  const input = document.querySelector("#chatInput");
  const text = input.value.trim();
  if (!text) return;
  const reply = state.support.type === "info"
    ? "What is the smallest next piece of information that would change how you prepare?"
    : "What would it look like to support yourself kindly while staying connected to your intention?";
  state.support.messages.push({ role: "user", text }, { role: "ai", text: reply });
  render();
}

function addAction() {
  const title = document.querySelector("#goalInput").value.trim();
  const action = document.querySelector("#actionInput").value.trim();
  if (!title || !action) {
    showToast("Add both a goal and a next action.");
    return;
  }
  state.goals.unshift({
    id: crypto.randomUUID(),
    area: document.querySelector("#lifeAreaInput").value,
    title,
    action,
    time: document.querySelector("#timeInput").value,
    status: "Synced",
    shared: false
  });
  showToast("Goal added and linked to reminders.");
  render();
}

function saveFeedback() {
  const feedback = {
    event: document.querySelector("#feedbackEventInput").value,
    went: document.querySelector("#feedbackWent").value.trim(),
    learned: document.querySelector("#feedbackLearned").value.trim(),
    different: document.querySelector("#feedbackDifferent").value.trim(),
    followUp: document.querySelector("#followUpInput").checked
  };
  state.feedback.unshift(feedback);
  if (feedback.followUp) {
    state.goals.unshift({ id: crypto.randomUUID(), area: "Life balance", title: "Follow up on event learning", action: "15-minute reflection after today's event", time: "18:30", status: "Synced", shared: false });
  }
  showToast("Feedback saved. Future questions will adapt.");
  render();
}

function answerAgain(entryId) {
  const entry = entryId === "current" ? { id: "current", questions: [...state.questions] } : state.archive.find((item) => item.id === entryId);
  if (!entry) return;
  state.comparingArchiveId = entryId === "current" ? "" : entryId;
  state.questions = [...entry.questions];
  state.answers = Array(state.questions.length).fill("");
  state.currentQuestion = 0;
  showToast("Question set loaded. Answer again to compare changes.");
  render();
  window.setTimeout(() => document.querySelector("#coaching")?.scrollIntoView({ behavior: "smooth" }), 30);
}

function statCard(card) {
  return `
    <a class="ritual-card stat-card reflection-link" href="#${card.target}" aria-label="${escapeHtml(card.aria)}">
      <div class="stat-top">
        <strong>${card.number}</strong>
        <span class="stat-arrow" aria-hidden="true">→</span>
      </div>
      <h3>${escapeHtml(card.title)}</h3>
      <p>${escapeHtml(card.subtitle)}</p>
    </a>
  `;
}

function selectMarkup(label, id, value, options) {
  return `<label><span>${label}</span><select id="${id}">${options.map((option) => `<option value="${escapeHtml(option)}" ${option === value ? "selected" : ""}>${escapeHtml(option)}</option>`).join("")}</select></label>`;
}

function inputMarkup(label, id, placeholder) {
  return `<label><span>${label}</span><input id="${id}" placeholder="${escapeHtml(placeholder)}" /></label>`;
}

function textareaMarkup(label, id) {
  return `<label><span>${label}</span><textarea id="${id}"></textarea></label>`;
}

function showToast(message) {
  const toast = document.querySelector("#toast");
  toast.textContent = message;
  toast.classList.add("visible");
  window.clearTimeout(showToast.timeout);
  showToast.timeout = window.setTimeout(() => toast.classList.remove("visible"), 2400);
}

function escapeHtml(value) {
  return String(value)
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;")
    .replaceAll("'", "&#039;");
}

render();
