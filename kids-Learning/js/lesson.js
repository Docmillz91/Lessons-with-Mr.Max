// Shared lesson logic for the English and Spanish pages.
// Each page sets window.LESSON with its answers and messages before loading this file.

(function () {
  const L = window.LESSON;

  // Compare answers without caring about case, accents, or an extra "lobe"/"lóbulo".
  function normalize(text) {
    return text
      .trim()
      .toLowerCase()
      .normalize("NFD")
      .replace(/[̀-ͯ]/g, "")
      .replace(/\b(lobe|lobulo)\b/g, "")
      .replace(/\s+/g, " ")
      .trim();
  }

  // Pronunciation buttons: tap or click to hear the word. Only one plays at a time.
  let current = null;
  document.querySelectorAll(".speech").forEach(button => {
    const audio = new Audio(button.dataset.audio);
    button.addEventListener("click", () => {
      if (current && current !== audio) {
        current.pause();
        current.currentTime = 0;
      }
      audio.currentTime = 0;
      audio.play();
      current = audio;
    });
  });

  // Matching game: tap a lobe name, then tap the box it belongs in.
  // Works the same with a finger, a mouse, or a keyboard.
  let picked = null;
  const chips = document.querySelectorAll(".chip");
  const zones = document.querySelectorAll(".drop-zone");

  chips.forEach(chip => {
    chip.addEventListener("click", () => {
      chips.forEach(c => c.classList.remove("picked"));
      if (picked === chip) {
        picked = null;
        return;
      }
      picked = chip;
      chip.classList.add("picked");
    });
  });

  zones.forEach(zone => {
    zone.addEventListener("click", () => {
      const slot = zone.querySelector(".slot");
      zone.classList.remove("correct", "incorrect");
      if (!picked) {
        // Tapping a filled box without a name picked clears it.
        delete zone.dataset.selected;
        slot.textContent = L.emptySlot;
        return;
      }
      zone.dataset.selected = picked.dataset.value;
      slot.textContent = picked.textContent;
      picked.classList.remove("picked");
      picked = null;
    });
  });

  const gameButton = document.getElementById("checkGame");
  if (gameButton) {
    gameButton.addEventListener("click", () => {
      let correct = 0;
      zones.forEach(zone => {
        const right = zone.dataset.selected === zone.dataset.answer;
        zone.classList.toggle("correct", right);
        zone.classList.toggle("incorrect", !right);
        if (right) correct++;
      });
      document.getElementById("feedback").textContent = L.score(correct, zones.length);
    });
  }

  // Fill in the blanks.
  const blanksButton = document.getElementById("checkBlanks");
  if (blanksButton) {
    blanksButton.addEventListener("click", () => {
      const ids = Object.keys(L.blanks);
      let correct = 0;
      ids.forEach(id => {
        const input = document.getElementById(id);
        const right = normalize(input.value) === normalize(L.blanks[id]);
        input.classList.toggle("correct", right);
        input.classList.toggle("incorrect", !right);
        if (right) correct++;
      });
      document.getElementById("fillBlankFeedback").textContent = L.score(correct, ids.length);
    });
  }

  // Multiple choice.
  const quizButton = document.getElementById("checkQuiz");
  if (quizButton) {
    quizButton.addEventListener("click", () => {
      const names = Object.keys(L.quiz);
      let correct = 0;
      names.forEach(name => {
        const chosen = document.querySelector(`input[name="${name}"]:checked`);
        if (chosen && chosen.value === L.quiz[name]) correct++;
      });
      document.getElementById("quizFeedback").textContent = L.score(correct, names.length);
    });
  }
})();
