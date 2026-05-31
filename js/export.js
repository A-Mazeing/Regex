import { TOTAL_LEVELS, TASKS_PER_LEVEL } from "./levels.js";

function escapeCsv(value) {
  const text = String(value ?? "");
  const escaped = text.replaceAll('"', '""');
  return `"${escaped}"`;
}

export function exportResultsCsv(state) {
  const headers = ["name", "datum", "geschaffte_level"];
  for (let level = 1; level <= TOTAL_LEVELS; level += 1) {
    for (let task = 0; task < TASKS_PER_LEVEL; task += 1) {
      headers.push(`level${level}_aufgabe${task + 1}`);
    }
  }

  const now = new Date().toLocaleDateString("de-DE");
  const solvedLevels = countSolvedLevels(state);
  const row = [state.studentName || "", now, `${solvedLevels}/${TOTAL_LEVELS}`];

  for (let level = 1; level <= TOTAL_LEVELS; level += 1) {
    for (let task = 0; task < TASKS_PER_LEVEL; task += 1) {
      const hit = state.taskResults.find(
        (entry) => entry.levelId === level && entry.taskIndex === task
      );
      if (!hit) {
        row.push("offen");
      } else {
        row.push(hit.correct ? `richtig (${hit.usedAttempts})` : "nicht geschafft");
      }
    }
  }

  const csvLines = [
    headers.map(escapeCsv).join(","),
    row.map(escapeCsv).join(",")
  ];

  const csvText = `${csvLines.join("\n")}\n`;
  const blob = new Blob([csvText], { type: "text/csv;charset=utf-8" });
  const url = URL.createObjectURL(blob);
  const anchor = document.createElement("a");
  anchor.href = url;
  anchor.download = `regex-ergebnis-${Date.now()}.csv`;
  document.body.append(anchor);
  anchor.click();
  anchor.remove();
  URL.revokeObjectURL(url);
}

function countSolvedLevels(state) {
  let solved = 0;
  for (let level = 1; level <= TOTAL_LEVELS; level += 1) {
    const levelTasks = state.taskResults.filter((entry) => entry.levelId === level);
    if (levelTasks.length === TASKS_PER_LEVEL && levelTasks.every((entry) => entry.correct)) {
      solved += 1;
    }
  }
  return solved;
}
