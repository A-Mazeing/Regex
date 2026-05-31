// Geändert: Theorie-Tabellen ergänzt, Aufgaben als realistische Text-Spurensuche mit Beweisstück-Block umgesetzt,
// unendliche Versuche eingeführt, Weiter-Button ergänzt und Lösung erst nach 20 Sekunden auf Klick sichtbar gemacht.
import { levels, TASKS_PER_LEVEL } from "./levels.js";
import {
  createInitialState,
  getAttempts,
  getProgressPercent,
  increaseAttempts,
  markTaskFailed,
  markTaskSolved
} from "./scoring.js";

const STORAGE_KEY = "regex-game-state-v3";
const TOTAL_TASKS = levels.length * TASKS_PER_LEVEL;
const SOLUTION_DELAY_SECONDS = 20;
const app = document.querySelector("#app");

let state = loadState();
let solutionTimerId = null;
render();

function loadState() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) {
      return createInitialState();
    }
    const parsed = JSON.parse(raw);
    return { ...createInitialState(), ...parsed };
  } catch (_error) {
    return createInitialState();
  }
}

function saveState() {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
}

function clearSolutionTimer() {
  if (solutionTimerId !== null) {
    clearInterval(solutionTimerId);
    solutionTimerId = null;
  }
}

function resetGame() {
  clearSolutionTimer();
  state = createInitialState();
  saveState();
  render();
}

function render() {
  clearSolutionTimer();

  if (state.levelIndex < 0) {
    renderIntro();
    return;
  }

  if (state.levelIndex >= levels.length) {
    renderSummary();
    return;
  }

  if (state.mode === "theory") {
    renderTheory();
    return;
  }

  renderPractice();
}

function renderIntro() {
  app.innerHTML = `
    <section class="panel">
      <div class="card">
        <span class="badge">Einsatzlage</span>
        <h2>Willkommen bei der Detektiv-Akademie</h2>
        <p>
          Ein Fall liegt auf dem Tisch: Eine wichtige Zeugin ist verschwunden. Auf einem beschlagnahmten
          Rechner befinden sich tausende Datensätze - E-Mails, Chats, Notizen und Browserverläufe.
          Manuell würden Sie Monate vor diesem Berg sitzen.
        </p>
        <p>
          Bevor Sie an die echten Falldaten dürfen, müssen Sie die Geheimsprache der Mustererkennung
          beherrschen: <strong>reguläre Ausdrücke</strong>. Durchlaufen Sie 7 Trainings-Module - jedes
          davon eine Akte, die geschlossen werden will.
        </p>
        <label for="studentName">Name der Ermittler:in in Ausbildung</label>
        <input id="studentName" type="text" placeholder="z. B. Alex Beispiel" value="${escapeHtml(state.studentName)}" />
        <div class="btn-row">
          <button class="primary" id="startGame">Ermittlungen aufnehmen</button>
          <button class="secondary" id="resetGame">Akte schließen und neu beginnen</button>
        </div>
      </div>
    </section>
  `;

  document.querySelector("#startGame").addEventListener("click", () => {
    const studentName = document.querySelector("#studentName").value.trim();
    state.studentName = studentName;
    state.levelIndex = 0;
    state.taskIndex = 0;
    state.mode = "theory";
    saveState();
    render();
  });

  document.querySelector("#resetGame").addEventListener("click", resetGame);
}

function renderTheory() {
  const level = levels[state.levelIndex];
  const progress = getProgressPercent(state.completedTasks, TOTAL_TASKS);

  app.innerHTML = `
    <section class="progress-wrap">
      <div class="progress-top">
        <span>Trainings-Modul ${level.id}/7 - ${escapeHtml(level.topic)}</span>
        <span>Ausbildungsstand: ${progress}%</span>
      </div>
      <div class="progress-track" aria-label="Ausbildungsstand">
        <div class="progress-fill" style="width:${progress}%"></div>
      </div>
    </section>

    <section class="panel">
      <div class="card">
        <span class="badge">Briefing</span>
        <h2>${escapeHtml(level.title)}</h2>
        <p>${escapeHtml(level.explanation)}</p>

        <table class="symbol-table">
          <thead>
            <tr>
              <th>Symbol</th>
              <th>Bedeutung</th>
              <th>Beispiel</th>
            </tr>
          </thead>
          <tbody>
            ${level.symbolGuide
              .map(
                (row) => `
                <tr>
                  <td><code>${escapeHtml(row.symbol)}</code></td>
                  <td>${escapeHtml(row.meaning)}</td>
                  <td>${escapeHtml(row.example)}</td>
                </tr>
              `
              )
              .join("")}
          </tbody>
        </table>

        <div class="btn-row">
          <button class="primary" id="startPractice">Einsatz starten</button>
          <button class="secondary" id="resetGame">Akte schließen und neu beginnen</button>
        </div>
      </div>
    </section>
  `;

  document.querySelector("#startPractice").addEventListener("click", () => {
    state.mode = "practice";
    saveState();
    render();
  });

  document.querySelector("#resetGame").addEventListener("click", resetGame);
}

function renderPractice() {
  const level = levels[state.levelIndex];
  const task = level.tasks[state.taskIndex];
  const progress = getProgressPercent(state.completedTasks, TOTAL_TASKS);
  const isCaseTask = Array.isArray(task.multiRegex);

  const inputSection = isCaseTask
    ? task.multiRegex
        .map(
          (entry) => `
            <div class="regex-entry">
              <label for="regexInput-${entry.key}">${escapeHtml(entry.label)}</label>
              <input id="regexInput-${entry.key}" type="text" autocomplete="off" />
              <div id="matchPreview-${entry.key}" class="match-preview">Treffer: -</div>
              <div id="status-${entry.key}" class="status hint" hidden></div>
            </div>
          `
        )
        .join("")
    : `
        <label for="regexInput">Ihr Regex-Muster (ohne / /)</label>
        <input id="regexInput" type="text" autocomplete="off" />
        <div id="statusBox" class="status hint" hidden></div>
      `;

  const solutionText = isCaseTask
    ? task.multiRegex.map((entry) => `${entry.label}: ${entry.solution}`).join(" | ")
    : task.solution;

  app.innerHTML = `
    <section class="progress-wrap">
      <div class="progress-top">
        <span>Trainings-Modul ${level.id}/7 - ${escapeHtml(level.topic)}</span>
        <span>Übungsfall ${state.taskIndex + 1}/2</span>
        <span>Akten-Fortschritt: ${progress}%</span>
      </div>
      <div class="progress-track" aria-label="Akten-Fortschritt">
        <div class="progress-fill" style="width:${progress}%"></div>
      </div>
    </section>

    <section class="panel">
      <div class="card">
        <span class="badge">Feldübung</span>
        <h3>${escapeHtml(task.briefing)}</h3>
        <p class="small">${escapeHtml(task.prompt)}</p>

        <div class="evidence-box ${isCaseTask ? "long" : ""}">
          <div class="evidence-head">Beweisstück (Textausschnitt)</div>
          <pre id="evidenceText">${escapeHtml(task.evidenceText)}</pre>
        </div>

        ${inputSection}

        <div class="btn-row">
          <button class="primary" id="checkAnswer">Hinweis prüfen</button>
          <button class="secondary" id="showSolutionBtn">Lösung anfordern (20 s)</button>
          <button class="secondary" id="nextTaskBtn">Weiter zum nächsten Übungsfall</button>
        </div>

        <div id="statusBox" class="status hint" hidden></div>
        <div id="solutionBox" class="status hint" hidden></div>
      </div>
    </section>
  `;

  const evidenceText = document.querySelector("#evidenceText");
  const statusBox = document.querySelector("#statusBox");
  const solutionBox = document.querySelector("#solutionBox");
  const showSolutionBtn = document.querySelector("#showSolutionBtn");

  if (isCaseTask) {
    const firstInput = document.querySelector(`#regexInput-${task.multiRegex[0].key}`);
    firstInput?.focus();

    task.multiRegex.forEach((entry) => {
      const input = document.querySelector(`#regexInput-${entry.key}`);
      const preview = document.querySelector(`#matchPreview-${entry.key}`);

      input.addEventListener("input", () => {
        const pattern = input.value.trim();
        evidenceText.innerHTML = buildHighlightedEvidence(task.evidenceText, pattern, true);
        preview.textContent = `Treffer: ${collectMatches(task.evidenceText, pattern).join(" | ") || "-"}`;
      });

      input.addEventListener("keydown", (event) => {
        if (event.key === "Enter") {
          runCheck();
        }
      });
    });
  } else {
    const input = document.querySelector("#regexInput");
    input.focus();
    input.addEventListener("input", () => {
      evidenceText.innerHTML = buildHighlightedEvidence(task.evidenceText, input.value.trim(), false);
    });

    input.addEventListener("keydown", (event) => {
      if (event.key === "Enter") {
        runCheck();
      }
    });
  }

  document.querySelector("#checkAnswer").addEventListener("click", runCheck);
  document.querySelector("#nextTaskBtn").addEventListener("click", () => {
    if (!isTaskRecorded(level.id, state.taskIndex)) {
      markTaskFailed(state, level.id, state.taskIndex, getAttempts(state, level.id, state.taskIndex));
      saveState();
    }
    advanceTask();
  });

  showSolutionBtn.addEventListener("click", () => {
    startSolutionCountdown(showSolutionBtn, solutionBox, solutionText);
  });

  function runCheck() {
    const currentAttempts = increaseAttempts(state, level.id, state.taskIndex);
    saveState();

    if (isCaseTask) {
      let allCorrect = true;

      task.multiRegex.forEach((entry) => {
        const value = document.querySelector(`#regexInput-${entry.key}`).value.trim();
        const entryStatus = document.querySelector(`#status-${entry.key}`);
        const result = evaluateEntryRegex(entry, value);

        if (result.ok) {
          showStatus(entryStatus, "ok", "Trefferbild passt.");
          return;
        }

        allCorrect = false;
        if (result.error === "leer") {
          showStatus(entryStatus, "hint", "Bitte Regex eingeben.");
        } else if (result.error === "syntax") {
          showStatus(entryStatus, "error", "Syntaxfehler im Regex.");
        } else {
          showStatus(entryStatus, "hint", `Noch nicht korrekt. Hinweis: ${entry.hint}`);
        }
      });

      if (allCorrect) {
        markTaskSolved(state, level.id, state.taskIndex, currentAttempts);
        saveState();
        showStatus(statusBox, "ok", "Alle Teilaufgaben korrekt. Diese Fallstufe ist bestanden.");
      } else {
        showStatus(statusBox, "hint", "Mindestens ein Muster passt noch nicht vollständig.");
      }
      return;
    }

    const input = document.querySelector("#regexInput");
    const result = evaluateRegex(task, input.value.trim());

    if (result.ok) {
      markTaskSolved(state, level.id, state.taskIndex, currentAttempts);
      saveState();
      showStatus(statusBox, "ok", "Treffer bestätigt. Sie können weitergehen oder den Fall weiter prüfen.");
      return;
    }

    if (result.error === "leer") {
      showStatus(statusBox, "hint", "Bitte geben Sie zuerst ein Regex-Muster ein.");
      return;
    }

    if (result.error === "syntax") {
      showStatus(statusBox, "error", "Formfehler im Regex. Prüfen Sie Klammern, Zeichen und Sonderzeichen.");
      return;
    }

    if (result.error === "anker") {
      showStatus(statusBox, "hint", "Für diesen Übungsfall prüfen Sie den gesamten Eintrag. Nutzen Sie ^ am Anfang und $ am Ende.");
      return;
    }

    showStatus(statusBox, "hint", `Noch kein Treffer. Ermittlungshinweis: ${task.hint}`);
  }
}

function startSolutionCountdown(button, solutionBox, solution) {
  if (button.dataset.running === "true") {
    return;
  }

  let remaining = SOLUTION_DELAY_SECONDS;
  button.dataset.running = "true";
  button.disabled = true;
  button.textContent = `Lösung erscheint in ${remaining} s`;

  solutionBox.hidden = false;
  solutionBox.className = "status hint";
  solutionBox.textContent = "Lösung angefordert. Bitte warten...";

  solutionTimerId = setInterval(() => {
    remaining -= 1;
    if (remaining <= 0) {
      clearSolutionTimer();
      button.textContent = "Lösung anzeigen";
      button.disabled = false;
      button.dataset.running = "false";
      solutionBox.textContent = `Musterlösung: ${solution}`;
      return;
    }
    button.textContent = `Lösung erscheint in ${remaining} s`;
  }, 1000);
}

function showStatus(node, type, message) {
  node.hidden = false;
  node.className = `status ${type}`;
  node.textContent = message;
}

function isTaskRecorded(levelId, taskIndex) {
  return state.taskResults.some(
    (entry) => entry.levelId === levelId && entry.taskIndex === taskIndex
  );
}

function evaluateRegex(task, userPattern) {
  const parsed = parseUserRegex(userPattern);
  if (parsed.error === "leer") {
    return { ok: false, error: "leer" };
  }

  if (parsed.error === "syntax") {
    return { ok: false, error: "syntax" };
  }

  const { pattern, flags } = parsed;

  if (task.requireAnchors && (!pattern.startsWith("^") || !pattern.endsWith("$"))) {
    return { ok: false, error: "anker" };
  }

  let regex;
  try {
    regex = new RegExp(`^(?:${pattern})$`, stripStatefulFlags(flags));
  } catch (_error) {
    return { ok: false, error: "syntax" };
  }

  const positive = task.tests.shouldMatch.every((sample) => safeTest(regex, sample));
  const negative = task.tests.shouldNotMatch.every((sample) => !safeTest(regex, sample));
  return { ok: positive && negative };
}

function evaluateEntryRegex(entry, userPattern) {
  const parsed = parseUserRegex(userPattern);
  if (parsed.error === "leer") {
    return { ok: false, error: "leer" };
  }

  if (parsed.error === "syntax") {
    return { ok: false, error: "syntax" };
  }

  let regex;
  try {
    regex = new RegExp(`^(?:${parsed.pattern})$`, stripStatefulFlags(parsed.flags));
  } catch (_error) {
    return { ok: false, error: "syntax" };
  }

  const positive = entry.tests.shouldMatch.every((sample) => safeTest(regex, sample));
  const negative = entry.tests.shouldNotMatch.every((sample) => !safeTest(regex, sample));
  return { ok: positive && negative };
}

function safeTest(regex, sample) {
  regex.lastIndex = 0;
  return regex.test(sample);
}

function buildHighlightedEvidence(text, pattern, useGlobal = false) {
  const parsed = parseUserRegex(pattern);
  if (parsed.error) {
    return escapeHtml(text);
  }

  let regex;
  try {
    regex = useGlobal
      ? new RegExp(parsed.pattern, mergeFlags(parsed.flags, "g"))
      : new RegExp(`^(?:${parsed.pattern})$`, stripStatefulFlags(parsed.flags));
  } catch (_error) {
    return escapeHtml(text);
  }

  if (useGlobal) {
    return highlightGlobal(text, regex);
  }

  const lines = text.split("\n");
  return lines
    .map((line) => {
      const colonIndex = line.indexOf(":");
      let label = "";
      let valuePart = line;

      if (colonIndex >= 0) {
        label = line.slice(0, colonIndex + 1);
        valuePart = line.slice(colonIndex + 1);
      }

      const segments = valuePart.split("|");
      const renderedSegments = segments
        .map((segment) => {
          const trimmed = segment.trim();
          if (!trimmed) {
            return escapeHtml(segment);
          }
          if (safeTest(regex, trimmed)) {
            return `<mark>${escapeHtml(segment)}</mark>`;
          }
          return escapeHtml(segment);
        })
        .join("<span class=\"sep\">|</span>");

      return `${escapeHtml(label)}${renderedSegments}`;
    })
    .join("\n");
}

function highlightGlobal(text, regex) {
  let cursor = 0;
  let output = "";
  let count = 0;

  while (count < 600) {
    const match = regex.exec(text);
    if (!match) {
      break;
    }

    const hit = match[0];
    const start = match.index;
    const end = start + hit.length;

    output += escapeHtml(text.slice(cursor, start));
    output += `<mark>${escapeHtml(hit)}</mark>`;
    cursor = end;
    count += 1;

    if (hit.length === 0) {
      regex.lastIndex += 1;
    }
  }

  output += escapeHtml(text.slice(cursor));
  return output;
}

function collectMatches(text, pattern) {
  const parsed = parseUserRegex(pattern);
  if (parsed.error) {
    return [];
  }

  let regex;
  try {
    regex = new RegExp(parsed.pattern, mergeFlags(parsed.flags, "g"));
  } catch (_error) {
    return [];
  }

  const hits = [];
  let guard = 0;
  while (guard < 250) {
    const match = regex.exec(text);
    if (!match) {
      break;
    }

    const hit = match[0];
    if (hit && !hits.includes(hit)) {
      hits.push(hit);
    }

    if (hit.length === 0) {
      regex.lastIndex += 1;
    }
    guard += 1;
  }

  return hits;
}

function parseUserRegex(input) {
  const value = String(input ?? "").trim();
  if (!value) {
    return { error: "leer" };
  }

  if (value.startsWith("/")) {
    const lastSlash = value.lastIndexOf("/");
    if (lastSlash > 0) {
      const pattern = value.slice(1, lastSlash);
      const flags = value.slice(lastSlash + 1);
      try {
        // Syntaxprüfung inkl. Flags
        // eslint-disable-next-line no-new
        new RegExp(pattern, flags);
        return { pattern, flags };
      } catch (_error) {
        return { error: "syntax" };
      }
    }
  }

  try {
    // eslint-disable-next-line no-new
    new RegExp(value);
    return { pattern: value, flags: "" };
  } catch (_error) {
    return { error: "syntax" };
  }
}

function stripStatefulFlags(flags) {
  return String(flags ?? "")
    .replaceAll("g", "")
    .replaceAll("y", "");
}

function mergeFlags(flags, extra) {
  const base = stripStatefulFlags(flags);
  const merged = `${base}${extra}`;
  return [...new Set(merged.split(""))].join("");
}

function advanceTask() {
  clearSolutionTimer();

  if (state.taskIndex < TASKS_PER_LEVEL - 1) {
    state.taskIndex += 1;
    saveState();
    renderPractice();
    return;
  }

  state.levelIndex += 1;
  state.taskIndex = 0;
  state.mode = "theory";
  saveState();

  if (state.levelIndex >= levels.length) {
    renderSummary();
  } else {
    renderTheory();
  }
}

function renderSummary() {
  app.innerHTML = `
    <section class="panel">
      <div class="card">
        <span class="badge">Einsatz beendet</span>
        <p>Die aktuelle Akte ist abgeschlossen.</p>
        <div class="btn-row">
          <button class="primary" id="backToStart">Zur Startseite</button>
        </div>
      </div>
    </section>
  `;

  document.querySelector("#backToStart").addEventListener("click", resetGame);
}

function escapeHtml(value) {
  return String(value)
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;")
    .replaceAll("'", "&#39;");
}
