export function createInitialState() {
  return {
    studentName: "",
    levelIndex: -1,
    taskIndex: 0,
    mode: "theory",
    completedTasks: 0,
    attempts: {},
    taskResults: []
  };
}

export function getAttemptKey(levelId, taskIndex) {
  return `${levelId}-${taskIndex}`;
}

export function getAttempts(state, levelId, taskIndex) {
  return state.attempts[getAttemptKey(levelId, taskIndex)] ?? 0;
}

export function increaseAttempts(state, levelId, taskIndex) {
  const key = getAttemptKey(levelId, taskIndex);
  const next = (state.attempts[key] ?? 0) + 1;
  state.attempts[key] = next;
  return next;
}

export function markTaskSolved(state, levelId, taskIndex, usedAttempts) {
  const alreadyRecorded = state.taskResults.some(
    (entry) => entry.levelId === levelId && entry.taskIndex === taskIndex
  );

  if (!alreadyRecorded) {
    state.completedTasks += 1;
    state.taskResults.push({
      levelId,
      taskIndex,
      correct: true,
      usedAttempts
    });
  }
}

export function markTaskFailed(state, levelId, taskIndex, usedAttempts) {
  const alreadyRecorded = state.taskResults.some(
    (entry) => entry.levelId === levelId && entry.taskIndex === taskIndex
  );

  if (!alreadyRecorded) {
    state.completedTasks += 1;
    state.taskResults.push({
      levelId,
      taskIndex,
      correct: false,
      usedAttempts
    });
  }
}

export function getProgressPercent(solvedTasks, totalTasks) {
  if (totalTasks <= 0) {
    return 0;
  }
  return Math.round((solvedTasks / totalTasks) * 100);
}

export function getLevelStatus(state, totalLevels) {
  const result = [];
  for (let levelId = 1; levelId <= totalLevels; levelId += 1) {
    const levelTasks = state.taskResults.filter((entry) => entry.levelId === levelId);
    if (levelTasks.length === 0) {
      result.push({ levelId, status: "offen" });
      continue;
    }

    if (levelTasks.length < 2) {
      result.push({ levelId, status: "in Arbeit" });
      continue;
    }

    const allCorrect = levelTasks.every((entry) => entry.correct);
    result.push({ levelId, status: allCorrect ? "geschafft" : "nicht geschafft" });
  }
  return result;
}

export function buildCertificateData(state, totalLevels) {
  const now = new Date();
  const levelStatus = getLevelStatus(state, totalLevels);
  const solvedLevels = levelStatus.filter((entry) => entry.status === "geschafft").length;

  return {
    studentName: state.studentName || "Unbekannt",
    solvedLevels,
    totalLevels,
    date: now.toLocaleDateString("de-DE")
  };
}
