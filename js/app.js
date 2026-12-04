/**
 * app.js
 *
 * Core application logic for the Azure Service Decision Tool.
 * Manages application state, view routing, wizard navigation, and DOM interactions.
 *
 * This file implements the view-router pattern with hash-based navigation
 * and coordinates between the decision engine, comparison data, and UI rendering.
 */

// ---------------------------------------------------------------------------
// APPLICATION STATE
// ---------------------------------------------------------------------------

/**
 * Application state object
 *
 * @typedef {Object} AppState
 * @property {(number|null)[]} answers  - Selected answer index per question, null = unanswered
 * @property {number}          currentQ - 0-based index of the currently displayed question
 * @property {boolean}         completed - True when user has submitted a finished wizard
 * @property {Object|null}     result   - Populated after engine evaluation with Recommendation object
 *
 * State initialization:
 * - answers: Array of nulls with length equal to QUESTIONS.length (from decision-engine.js)
 * - currentQ: Starts at 0 (first question)
 * - completed: Starts as false
 * - result: Starts as null (no recommendation yet)
 *
 * Requirements: 3.6
 */
const state = {
  answers: Array(QUESTIONS.length).fill(null),
  currentQ: 0,
  completed: false,
  result: null
};

// ---------------------------------------------------------------------------
// VIEW ROUTER
// ---------------------------------------------------------------------------

/**
 * showSection(sectionId)
 *
 * Shows the target section and hides all other sections.
 * This is the core view-switching function used by the hash router.
 *
 * @param {string} sectionId - The id attribute of the section to show
 *
 * Requirements: 4.7, 12.1
 */
function showSection(sectionId) {
  // Hide all sections
  const sections = document.querySelectorAll("main > section");
  sections.forEach(section => {
    section.style.display = "none";
  });

  // Show the target section
  const targetSection = document.getElementById(sectionId);
  if (targetSection) {
    targetSection.style.display = "block";
  }
}

/**
 * navigateTo(sectionId)
 *
 * Navigates to the specified section by updating the URL hash and showing the section.
 * This wrapper function ensures the URL hash and displayed section stay in sync.
 *
 * Guard: If navigating to results without a completed session, redirects to home.
 *
 * @param {string} sectionId - The id attribute of the section to navigate to
 *
 * Requirements: 4.7, 12.1
 */
function navigateTo(sectionId) {
  // Guard: prevent accessing results page without a completed session
  if (sectionId === "section-results" && !state.completed) {
    window.location.hash = "section-home";
    return;
  }

  // Update URL hash and show section
  window.location.hash = sectionId;
  showSection(sectionId);
}

// ---------------------------------------------------------------------------
// WIZARD FUNCTIONS
// ---------------------------------------------------------------------------

/**
 * startWizard()
 *
 * Resets the wizard state and begins a new session from question 1.
 * Called when the user clicks "Start Decision Wizard" on the homepage.
 *
 * Requirements: 2.1, 12.3
 */
function startWizard() {
  // Reset state to initial values
  state.answers = Array(QUESTIONS.length).fill(null);
  state.currentQ = 0;
  state.completed = false;
  state.result = null;

  // Render the first question
  renderQuestion(0);

  // Navigate to wizard section
  navigateTo("section-wizard");
}

/**
 * renderQuestion(index)
 *
 * Renders the question at the specified index into the wizard DOM.
 * Updates question text, answer buttons, progress indicator, and navigation controls.
 *
 * @param {number} index - 0-based index of the question to render
 *
 * Requirements: 2.4, 2.5, 7.4
 */
function renderQuestion(index) {
  const question = QUESTIONS[index];
  
  // Update progress indicator
  const progressEl = document.getElementById("wizard-progress");
  progressEl.textContent = `Question ${index + 1} of ${QUESTIONS.length}`;

  // Update question text
  const questionEl = document.getElementById("wizard-question");
  questionEl.innerHTML = `<h3>${question.text}</h3>`;

  // Build answer buttons
  const answersEl = document.getElementById("wizard-answers");
  answersEl.innerHTML = "";

  question.answers.forEach((answer, answerIndex) => {
    const btn = document.createElement("button");
    btn.className = "answer-btn";
    btn.textContent = answer.text;
    btn.setAttribute("data-answer", answerIndex);
    
    // If this answer is already selected, add the .selected class
    if (state.answers[index] === answerIndex) {
      btn.classList.add("selected");
    }

    // Wire up click event
    btn.onclick = function() {
      selectAnswer(index, answerIndex);
    };

    answersEl.appendChild(btn);
  });

  // Update navigation controls
  const btnPrevious = document.getElementById("btn-previous");
  const btnNext = document.getElementById("btn-next");
  const btnSubmit = document.getElementById("btn-submit");

  // Show/hide Previous button (hidden on first question)
  if (index === 0) {
    btnPrevious.style.display = "none";
  } else {
    btnPrevious.style.display = "inline-block";
  }

  // Show Next or Submit button based on whether this is the last question
  if (index === QUESTIONS.length - 1) {
    btnNext.style.display = "none";
    btnSubmit.style.display = "inline-block";
  } else {
    btnNext.style.display = "inline-block";
    btnSubmit.style.display = "none";
  }

  // Clear any existing validation message
  document.getElementById("wizard-validation").textContent = "";
}

/**
 * selectAnswer(questionIndex, answerIndex)
 *
 * Records the user's answer selection and updates the UI to highlight the selected answer.
 *
 * @param {number} questionIndex - Index of the question being answered
 * @param {number} answerIndex - Index of the selected answer within that question
 *
 * Requirements: 2.3
 */
function selectAnswer(questionIndex, answerIndex) {
  // Update state
  state.answers[questionIndex] = answerIndex;

  // Remove .selected class from all answer buttons
  const answerButtons = document.querySelectorAll(".answer-btn");
  answerButtons.forEach(btn => {
    btn.classList.remove("selected");
  });

  // Add .selected class to the clicked button
  const selectedBtn = document.querySelector(`[data-answer="${answerIndex}"]`);
  if (selectedBtn) {
    selectedBtn.classList.add("selected");
  }
}

/**
 * goNext()
 *
 * Advances to the next question in the wizard.
 * Validates that the current question has been answered before advancing.
 *
 * Requirements: 2.4, 2.8
 */
function goNext() {
  // Validate that an answer has been selected
  if (state.answers[state.currentQ] === null) {
    showValidationMessage("Please select an answer before proceeding.");
    return;
  }

  // Advance to next question
  state.currentQ++;
  renderQuestion(state.currentQ);
}

/**
 * goPrev()
 *
 * Returns to the previous question in the wizard.
 * Does not modify the answers array; previously selected answers are preserved.
 *
 * Requirements: 2.4, 7.6
 */
function goPrev() {
  if (state.currentQ > 0) {
    state.currentQ--;
    renderQuestion(state.currentQ);
  }
}

/**
 * submitWizard()
 *
 * Completes the wizard by evaluating answers and generating a recommendation.
 * Navigates to the results page if evaluation succeeds.
 *
 * Requirements: 2.7, 3.1, 4.1
 */
function submitWizard() {
  // Validate that the current question has been answered
  if (state.answers[state.currentQ] === null) {
    showValidationMessage("Please select an answer before submitting.");
    return;
  }

  // Call the decision engine to evaluate answers
  const result = evaluate(state.answers);

  // Guard: if result is null (incomplete answers), show error
  if (!result) {
    showValidationMessage("Please answer all questions before submitting.");
    return;
  }

  // Store result and mark session as completed
  state.result = result;
  state.completed = true;

  // Render the results page
  renderResults();

  // Navigate to results section
  navigateTo("section-results");
}

/**
 * renderResults()
 *
 * Populates the results section DOM with the recommendation data from state.result.
 * Updates service name, description, and reasons list.
 *
 * Requirements: 4.2, 4.3, 4.4
 */
function renderResults() {
  if (!state.result) {
    return;
  }

  // Update service name heading
  const serviceEl = document.getElementById("result-service");
  serviceEl.textContent = state.result.service;

  // Update service description
  const descriptionEl = document.getElementById("result-description");
  descriptionEl.textContent = state.result.description;

  // Update reasons list
  const reasonsList = document.getElementById("reasons-list");
  reasonsList.innerHTML = "";

  state.result.reasons.forEach(reason => {
    const li = document.createElement("li");
    li.textContent = reason;
    reasonsList.appendChild(li);
  });
}

/**
 * showResetConfirmation()
 *
 * Displays the reset confirmation modal.
 *
 * Requirements: 7.1, 7.2
 */
function showResetConfirmation() {
  const modal = document.getElementById("modal-reset-overlay");
  if (modal) {
    modal.style.display = "flex";
  }
}

/**
 * hideResetModal()
 *
 * Hides the reset confirmation modal.
 */
function hideResetModal() {
  const modal = document.getElementById("modal-reset-overlay");
  if (modal) {
    modal.style.display = "none";
  }
}

/**
 * resetWizard()
 *
 * Resets the wizard state to initial values and returns to the first question.
 * Called after the user confirms the reset action.
 *
 * Requirements: 7.3, 12.5
 */
function resetWizard() {
  // Reset state to initial values
  state.answers = Array(QUESTIONS.length).fill(null);
  state.currentQ = 0;
  state.completed = false;
  state.result = null;

  // Hide the modal
  hideResetModal();

  // Render the first question
  renderQuestion(0);
}

/**
 * showValidationMessage(message)
 *
 * Displays a validation message to the user.
 * The message automatically clears after 3 seconds.
 *
 * @param {string} message - The validation message to display
 *
 * Requirements: 2.8
 */
function showValidationMessage(message) {
  const el = document.getElementById("wizard-validation");
  el.textContent = message;
  el.setAttribute("aria-live", "polite");
  
  // Clear the message after 3 seconds
  setTimeout(() => {
    el.textContent = "";
  }, 3000);
}

// ---------------------------------------------------------------------------
// EVENT LISTENERS
// ---------------------------------------------------------------------------

/**
 * Wire up all event listeners when the DOM is ready.
 * This includes navigation links, wizard controls, and modal buttons.
 *
 * Requirements: 12.1, 12.2, 12.3, 12.4, 12.5, 12.6, 12.9, 12.10
 */
document.addEventListener("DOMContentLoaded", function() {
  // Hash routing: respond to URL hash changes
  window.addEventListener("hashchange", function() {
    const sectionId = window.location.hash.slice(1) || "section-home";
    
    // Guard: redirect results page if no completed session
    if (sectionId === "section-results" && !state.completed) {
      navigateTo("section-home");
      return;
    }
    
    showSection(sectionId);
  });

  // Initialize: show the section corresponding to the current hash (or default to home)
  const initialHash = window.location.hash.slice(1) || "section-home";
  
  if (initialHash === "section-results" && !state.completed) {
    showSection("section-home");
    window.location.hash = "section-home";
  } else {
    showSection(initialHash);
  }

  // Wizard navigation buttons
  const btnNext = document.getElementById("btn-next");
  if (btnNext) {
    btnNext.onclick = goNext;
  }

  const btnPrevious = document.getElementById("btn-previous");
  if (btnPrevious) {
    btnPrevious.onclick = goPrev;
  }

  const btnSubmit = document.getElementById("btn-submit");
  if (btnSubmit) {
    btnSubmit.onclick = submitWizard;
  }

  const btnReset = document.getElementById("btn-reset");
  if (btnReset) {
    btnReset.onclick = showResetConfirmation;
  }

  // Reset modal buttons
  const btnConfirmReset = document.getElementById("btn-confirm-reset");
  if (btnConfirmReset) {
    btnConfirmReset.onclick = resetWizard;
  }

  const btnCancelReset = document.getElementById("btn-cancel-reset");
  if (btnCancelReset) {
    btnCancelReset.onclick = hideResetModal;
  }

  // Results page buttons
  const btnRestartWizard = document.getElementById("btn-restart-wizard");
  if (btnRestartWizard) {
    btnRestartWizard.onclick = startWizard;
  }

  const btnViewComparison = document.getElementById("btn-view-comparison");
  if (btnViewComparison) {
    btnViewComparison.onclick = function() {
      navigateTo("section-compare");
    };
  }

  // Render comparison table and use cases on page load
  renderComparisonTable("comparison-table-container");
  renderUseCases("use-cases-container");
});
