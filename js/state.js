export const state = {
  categories: {},
  setup: {
    playerCount: 5,
    playerNames: [],
    roundSeconds: 300,
    category: ""
  },
  round: {
    secretWord: "",
    spyIndex: -1,
    revealIndex: 0,
    hasSeenSecret: false,
    timerSecondsLeft: 0,
    timerId: null,
    votesLocked: false,
    votedOutIndex: -1
  },
  score: {
    citizens: 0,
    spy: 0
  }
};

export function clearRoundState() {
  if (state.round.timerId) {
    clearInterval(state.round.timerId);
  }

  state.round.secretWord = "";
  state.round.spyIndex = -1;
  state.round.revealIndex = 0;
  state.round.hasSeenSecret = false;
  state.round.timerSecondsLeft = state.setup.roundSeconds;
  state.round.timerId = null;
  state.round.votesLocked = false;
  state.round.votedOutIndex = -1;
}

export function resetMatch() {
  clearRoundState();
  state.score.citizens = 0;
  state.score.spy = 0;
}
