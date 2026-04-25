import { state, resetMatch } from "./state.js";
import {
  validateSetup,
  applySetup,
  startRound,
  getPlayerSecretText,
  revealDoneForCurrentPlayer,
  moveToNextRevealPlayer,
  formatTime,
  beginTimer,
  stopTimer,
  lockVote
} from "./game.js";

const refs = {};

function bindRefs() {
  refs.screens = {
    setup: document.getElementById("setup-screen"),
    reveal: document.getElementById("reveal-screen"),
    play: document.getElementById("play-screen"),
    vote: document.getElementById("vote-screen"),
    result: document.getElementById("result-screen")
  };

  refs.setupForm = document.getElementById("setup-form");
  refs.playerCount = document.getElementById("player-count");
  refs.playerNames = document.getElementById("player-names");
  refs.roundMinutes = document.getElementById("round-minutes");
  refs.categorySelect = document.getElementById("category-select");
  refs.setupError = document.getElementById("setup-error");

  refs.revealTitle = document.getElementById("reveal-title");
  refs.revealInstruction = document.getElementById("reveal-instruction");
  refs.secretBox = document.getElementById("secret-box");
  refs.revealSecretBtn = document.getElementById("reveal-secret-btn");
  refs.nextPlayerBtn = document.getElementById("next-player-btn");

  refs.timer = document.getElementById("timer");
  refs.endRoundBtn = document.getElementById("end-round-btn");

  refs.voteForm = document.getElementById("vote-form");
  refs.submitVoteBtn = document.getElementById("submit-vote-btn");

  refs.resultText = document.getElementById("result-text");
  refs.citizenScore = document.getElementById("citizen-score");
  refs.spyScore = document.getElementById("spy-score");
  refs.nextRoundBtn = document.getElementById("next-round-btn");
  refs.resetMatchBtn = document.getElementById("reset-match-btn");
}

function showScreen(screenName) {
  Object.entries(refs.screens).forEach(([name, element]) => {
    element.classList.toggle("active", name === screenName);
  });
}

function renderCategoryOptions() {
  refs.categorySelect.innerHTML = "";
  const categories = Object.keys(state.categories);
  categories.forEach((category, idx) => {
    const option = document.createElement("option");
    option.value = category;
    option.textContent = category;
    if (idx === 0) {
      option.selected = true;
    }
    refs.categorySelect.append(option);
  });
}

function renderRevealState() {
  const index = state.round.revealIndex;
  const playerName = state.setup.playerNames[index];
  refs.revealTitle.textContent = `Tur: ${playerName}`;
  refs.revealInstruction.textContent = "Tryck på knappen för att se din roll i hemlighet.";

  refs.secretBox.textContent = "";
  refs.secretBox.classList.add("hidden");
  refs.revealSecretBtn.classList.remove("hidden");
  refs.nextPlayerBtn.classList.add("hidden");
}

function renderVoteOptions() {
  refs.voteForm.innerHTML = "";
  state.setup.playerNames.forEach((name, idx) => {
    const label = document.createElement("label");
    label.className = "vote-option";

    const input = document.createElement("input");
    input.type = "radio";
    input.name = "vote";
    input.value = String(idx);

    const text = document.createElement("span");
    text.textContent = name;

    label.append(input, text);
    refs.voteForm.append(label);
  });
}

function renderScore() {
  refs.citizenScore.textContent = String(state.score.citizens);
  refs.spyScore.textContent = String(state.score.spy);
}

function onSetupSubmit(event) {
  event.preventDefault();
  const payload = {
    playerCount: Number.parseInt(refs.playerCount.value, 10),
    namesInput: refs.playerNames.value,
    roundMinutes: Number.parseInt(refs.roundMinutes.value, 10),
    category: refs.categorySelect.value
  };

  const error = validateSetup(payload);
  refs.setupError.textContent = error;
  if (error) {
    return;
  }

  applySetup(payload);
  startRound();
  renderRevealState();
  showScreen("reveal");
}

function onRevealSecret() {
  const index = state.round.revealIndex;
  refs.secretBox.textContent = getPlayerSecretText(index);
  refs.secretBox.classList.remove("hidden");
  refs.revealSecretBtn.classList.add("hidden");
  refs.nextPlayerBtn.classList.remove("hidden");
  revealDoneForCurrentPlayer();
}

function onNextPlayer() {
  const allDone = moveToNextRevealPlayer();
  if (!allDone) {
    renderRevealState();
    return;
  }

  refs.timer.textContent = formatTime(state.round.timerSecondsLeft);
  beginTimer(
    (seconds) => {
      refs.timer.textContent = formatTime(seconds);
    },
    () => {
      renderVoteOptions();
      showScreen("vote");
    }
  );
  showScreen("play");
}

function onEndRound() {
  stopTimer();
  renderVoteOptions();
  showScreen("vote");
}

function onSubmitVote() {
  const selected = refs.voteForm.querySelector("input[name='vote']:checked");
  if (!selected) {
    refs.resultText.textContent = "Välj en spelare innan du låser röstningen.";
    showScreen("result");
    renderScore();
    return;
  }

  const votedOutIndex = Number.parseInt(selected.value, 10);
  const result = lockVote(votedOutIndex);
  refs.resultText.textContent = `${result.message} Hemligt ord var: "${state.round.secretWord}".`;
  renderScore();
  showScreen("result");
}

function onNextRound() {
  startRound();
  renderRevealState();
  showScreen("reveal");
}

function onResetMatch() {
  resetMatch();
  refs.setupError.textContent = "";
  refs.playerNames.value = "";
  renderScore();
  showScreen("setup");
}

export function initUi() {
  bindRefs();
  renderCategoryOptions();
  renderScore();
  showScreen("setup");

  refs.setupForm.addEventListener("submit", onSetupSubmit);
  refs.revealSecretBtn.addEventListener("click", onRevealSecret);
  refs.nextPlayerBtn.addEventListener("click", onNextPlayer);
  refs.endRoundBtn.addEventListener("click", onEndRound);
  refs.submitVoteBtn.addEventListener("click", onSubmitVote);
  refs.nextRoundBtn.addEventListener("click", onNextRound);
  refs.resetMatchBtn.addEventListener("click", onResetMatch);
}
