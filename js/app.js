import { state } from "./state.js";
import { initUi } from "./ui.js";

async function loadWords() {
  const response = await fetch("./data/words.json");
  if (!response.ok) {
    throw new Error("Kunde inte ladda ordlistor.");
  }
  state.categories = await response.json();
}

async function boot() {
  const fallback = document.body;
  try {
    await loadWords();
    initUi();
  } catch (error) {
    fallback.innerHTML = `<main class="app"><section class="card screen active"><h2>Fel</h2><p>Kunde inte starta appen: ${error.message}</p></section></main>`;
  }
}

boot();
