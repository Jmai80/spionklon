import { state, clearRoundState } from "./state.js";

function randomInt(maxExclusive) {
  return Math.floor(Math.random() * maxExclusive);
}

function pickRandomWord(category) {
  const words = state.categories[category] || [];
  if (!words.length) {
    return "";
  }
  return words[randomInt(words.length)];
}

export function validateSetup({ playerCount, roundMinutes, category }) {
  if (Number.isNaN(playerCount) || playerCount < 3 || playerCount > 12) {
    return "Antal spelare måste vara mellan 3 och 12.";
  }
  if (Number.isNaN(roundMinutes) || roundMinutes < 1 || roundMinutes > 15) {
    return "Rundtid måste vara mellan 1 och 15 minuter.";
  }
  if (!category || !state.categories[category] || state.categories[category].length < 1) {
    return "Välj en kategori med minst ett ord.";
  }
  return "";
}

export function applySetup({ playerCount, namesInput, roundMinutes, category }) {
  state.setup.playerCount = playerCount;
  state.setup.roundSeconds = roundMinutes * 60;
  state.setup.category = category;

  const cleanedNames = namesInput
    .split(",")
    .map((name) => name.trim())
    .filter(Boolean);

  const generatedNames = Array.from({ length: playerCount }, (_, i) => `Spelare ${i + 1}`);
  state.setup.playerNames = generatedNames.map((defaultName, idx) => cleanedNames[idx] || defaultName);
}

export function startRound() {
  clearRoundState();
  state.round.spyIndex = randomInt(state.setup.playerCount);
  state.round.secretWord = pickRandomWord(state.setup.category);
  state.round.timerSecondsLeft = state.setup.roundSeconds;
}

export function getPlayerSecretText(playerIndex) {
  if (playerIndex === state.round.spyIndex) {
    return "Du är spionen. Försök lista ut ordet utan att avslöja dig.";
  }
  return `Hemligt ord: ${state.round.secretWord}`;
}

export function revealDoneForCurrentPlayer() {
  state.round.hasSeenSecret = true;
}

export function moveToNextRevealPlayer() {
  state.round.hasSeenSecret = false;
  state.round.revealIndex += 1;
  return state.round.revealIndex >= state.setup.playerCount;
}

export function formatTime(totalSeconds) {
  const minutes = Math.floor(totalSeconds / 60)
    .toString()
    .padStart(2, "0");
  const seconds = (totalSeconds % 60).toString().padStart(2, "0");
  return `${minutes}:${seconds}`;
}

export function beginTimer(onTick, onEnd) {
  if (state.round.timerId) {
    clearInterval(state.round.timerId);
  }

  onTick(state.round.timerSecondsLeft);
  state.round.timerId = setInterval(() => {
    state.round.timerSecondsLeft -= 1;
    onTick(Math.max(0, state.round.timerSecondsLeft));

    if (state.round.timerSecondsLeft <= 0) {
      clearInterval(state.round.timerId);
      state.round.timerId = null;
      onEnd();
    }
  }, 1000);
}

export function stopTimer() {
  if (state.round.timerId) {
    clearInterval(state.round.timerId);
    state.round.timerId = null;
  }
}

export function lockVote(votedOutIndex) {
  state.round.votesLocked = true;
  state.round.votedOutIndex = votedOutIndex;

  const spyCaught = votedOutIndex === state.round.spyIndex;
  if (spyCaught) {
    state.score.citizens += 1;
    return {
      spyCaught: true,
      message: `${state.setup.playerNames[votedOutIndex]} var spionen. Gruppen får 1 poäng.`
    };
  }

  state.score.spy += 1;
  return {
    spyCaught: false,
    message: `${state.setup.playerNames[votedOutIndex]} var inte spionen. Spionen (${state.setup.playerNames[state.round.spyIndex]}) får 1 poäng.`
  };
}
