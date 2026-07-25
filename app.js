"use strict";

const STORAGE_KEY = "teamEventScoreboardV1";
const APP_VERSION = 8;
const RANK_POINTS = [450, 420, 390, 360, 330, 300, 270, 240];
const ROUND_COUNT = 5;

const EVENTS = [
  {
    id: "bowling",
    title: "ボウリング",
    description: "3ゲームの合計を入力",
    rule: "各自3ゲームのスコアを入力します。3ゲームの実スコア合計を、そのまま個人点として使います。最低点・最高点の制限はありません。チーム点は4人分の合計です。",
    type: "direct",
    fields: [
      { key: "g1", label: "1ゲーム", short: "1G", min: 0, max: 300 },
      { key: "g2", label: "2ゲーム", short: "2G", min: 0, max: 300 },
      { key: "g3", label: "3ゲーム", short: "3G", min: 0, max: 300 }
    ]
  },
  {
    id: "pudding",
    title: "2.5kgプリン大食い",
    description: "食べた量とチーム結果を入力",
    rule: "個人点＝250＋食べた量（g）÷5＋チーム補正です。先に完食したチームは各自＋20点、後に完食は補正なし、残食・ギブアップは各自－20点です。最終得点は240～450点に収めます。",
    type: "direct",
    fields: [
      { key: "grams", label: "食べた量（g）", short: "食べた量", min: 0, max: 2500, wide: true }
    ]
  },
  {
    id: "pokemon",
    title: "ポケモンチャンピオン",
    description: "1～8位決定トーナメント",
    rule: "全員が3試合を行う順位決定トーナメントです。準々決勝の勝者は1～4位側、敗者は5～8位側へ進み、決勝・3位・5位・7位決定戦で全順位を確定します。順位点は1位450点～8位240点です。",
    type: "tournament"
  },
  {
    id: "ito",
    title: "ITO",
    description: "ラウンド得点をそのまま加算",
    rule: "各ラウンドで、自分のカードが正しい位置なら30点、正解から1つ隣なら20点、2つ以上離れたら0点です。並びに失敗した場合は、最も原因になったと思う人へ戦犯票を投じられます。戦犯票は1票につき－5点、1ラウンド最大－20点で、ラウンド得点は0点未満になりません。8人全員の位置入力が完了したラウンドだけを自動集計し、獲得点をそのまま個人点・チーム点へ加算します。",
    type: "ito"
  },
  {
    id: "smash",
    title: "スマブラ",
    description: "勝者側＋敗者側トーナメント",
    rule: "勝者側トーナメントの敗者が、敗者側トーナメントへ段階的に合流する14試合方式です。勝者側優勝者は最終決戦で待機し、敗者側を勝ち上がった1人と優勝を争います。最終決戦のリセット戦は行いません。順位点は従来どおり1位450点～8位240点です。同じ段階で敗退した5・6位、7・8位は同率として該当順位点を平均します。",
    type: "tournament"
  },
  {
    id: "wordwolf",
    title: "ワードウルフ",
    description: "ラウンド得点をそのまま加算",
    rule: "使用するアプリの役職抽選をそのまま使用します。市民はワードウルフへの正解投票30点・誤投票0点、ワードウルフは処刑されず勝利30点・処刑後に市民側のお題を当てた場合20点・敗北0点です。8人全員の入力が完了したラウンドだけを自動集計し、獲得点をそのまま個人点・チーム点へ加算します。",
    type: "wordwolf"
  },
  {
    id: "futsal",
    title: "フットサル",
    description: "試合結果と個人成績を入力",
    rule: "個人点＝240＋試合結果補正（勝利40点・引分20点）＋ゴール×30＋アシスト×20＋相手チームからの貢献票×10です。最終得点は240～450点に収めます。",
    type: "direct",
    fields: [
      { key: "goals", label: "ゴール", short: "ゴール", min: 0, max: 99 },
      { key: "assists", label: "アシスト", short: "アシスト", min: 0, max: 99 },
      { key: "votes", label: "貢献票", short: "貢献票", min: 0, max: 4 }
    ]
  }
];

const POKEMON_TOURNAMENT_MATCHES = [
  { id: "q1", label: "準々決勝 1", section: "準々決勝" },
  { id: "q2", label: "準々決勝 2", section: "準々決勝" },
  { id: "q3", label: "準々決勝 3", section: "準々決勝" },
  { id: "q4", label: "準々決勝 4", section: "準々決勝" },
  { id: "s1", label: "1～4位側 準決勝 1", section: "順位決定準決勝" },
  { id: "s2", label: "1～4位側 準決勝 2", section: "順位決定準決勝" },
  { id: "l1", label: "5～8位側 準決勝 1", section: "順位決定準決勝" },
  { id: "l2", label: "5～8位側 準決勝 2", section: "順位決定準決勝" },
  { id: "final", label: "決勝", section: "順位決定戦" },
  { id: "third", label: "3位決定戦", section: "順位決定戦" },
  { id: "fifth", label: "5位決定戦", section: "順位決定戦" },
  { id: "seventh", label: "7位決定戦", section: "順位決定戦" }
];

const SMASH_TOURNAMENT_MATCHES = [
  { id: "q1", label: "1回戦 1", section: "勝者側 1回戦" },
  { id: "q2", label: "1回戦 2", section: "勝者側 1回戦" },
  { id: "q3", label: "1回戦 3", section: "勝者側 1回戦" },
  { id: "q4", label: "1回戦 4", section: "勝者側 1回戦" },
  { id: "w1", label: "2回戦 1", section: "勝者側 2回戦" },
  { id: "w2", label: "2回戦 2", section: "勝者側 2回戦" },
  { id: "wfinal", label: "勝者側 決勝", section: "勝者側 決勝" },
  { id: "l1", label: "敗者側 1回戦 1", section: "敗者側 1回戦" },
  { id: "l2", label: "敗者側 1回戦 2", section: "敗者側 1回戦" },
  { id: "l3", label: "敗者側 2回戦 1", section: "敗者側 2回戦" },
  { id: "l4", label: "敗者側 2回戦 2", section: "敗者側 2回戦" },
  { id: "l5", label: "敗者側 3回戦", section: "敗者側 3回戦" },
  { id: "lfinal", label: "敗者側 決勝", section: "敗者側 決勝" },
  { id: "grand", label: "最終決戦", section: "最終決戦" }
];

function getTournamentMatches(eventId) {
  return eventId === "smash" ? SMASH_TOURNAMENT_MATCHES : POKEMON_TOURNAMENT_MATCHES;
}

const WORDWOLF_OPTIONS = [
  { value: "", label: "未入力", score: null },
  { value: "citizen_correct", label: "市民：ワードウルフへ正しく投票（30点）", score: 30 },
  { value: "citizen_wrong", label: "市民：間違った人へ投票（0点）", score: 0 },
  { value: "wolf_safe", label: "ワードウルフ：処刑されず勝利（30点）", score: 30 },
  { value: "wolf_guess", label: "ワードウルフ：処刑後にお題正解（20点）", score: 20 },
  { value: "wolf_lose", label: "ワードウルフ：処刑され敗北（0点）", score: 0 }
];

const ITO_POSITION_SCORES = { 0: 0, 1: 20, 2: 30 };
const ITO_BLAME_PENALTY_PER_VOTE = 5;
const ITO_BLAME_PENALTY_CAP = 20;

const activeRounds = { ito: 0, wordwolf: 0 };
let saveTimer = null;
let state = loadState();

const elements = {
  participantsGrid: document.getElementById("participantsGrid"),
  teamValidation: document.getElementById("teamValidation"),
  teamCountPill: document.getElementById("teamCountPill"),
  eventsContainer: document.getElementById("eventsContainer"),
  entryProgressText: document.getElementById("entryProgressText"),
  entryProgressBar: document.getElementById("entryProgressBar"),
  nextIncompleteButton: document.getElementById("nextIncompleteButton"),
  completedEventsPill: document.getElementById("completedEventsPill"),
  saveStatus: document.getElementById("saveStatus"),
  exportButton: document.getElementById("exportButton"),
  importInput: document.getElementById("importInput"),
  resetButton: document.getElementById("resetButton"),
  revealResultsButton: document.getElementById("revealResultsButton"),
  hideResultsButton: document.getElementById("hideResultsButton"),
  exportLogButton: document.getElementById("exportLogButton"),
  resultsSection: document.getElementById("resultsSection"),
  teamCards: document.getElementById("teamCards"),
  eventWins: document.getElementById("eventWins"),
  individualRanking: document.getElementById("individualRanking")
};

initialize();

function initialize() {
  normalizeState();
  elements.resultsSection.hidden = true;
  elements.resultsSection.setAttribute("aria-hidden", "true");
  renderParticipants();
  renderEvents();
  bindGlobalActions();
  updateAll();

  if ("serviceWorker" in navigator && location.protocol.startsWith("http")) {
    navigator.serviceWorker.register("sw.js").catch((error) => console.warn("Service Worker registration failed", error));
  }
}

function createDefaultState() {
  const players = Array.from({ length: 8 }, (_, index) => ({
    id: `p${index + 1}`,
    name: `参加者${index + 1}`,
    team: index < 4 ? "A" : "B"
  }));

  return {
    version: APP_VERSION,
    players,
    events: {
      bowling: { players: blankPlayerFields(players, ["g1", "g2", "g3"]) },
      pudding: { players: blankPlayerFields(players, ["grams"]), teamStatus: { A: "", B: "" } },
      pokemon: { tournament: { seeds: [], winners: {} } },
      ito: { rounds: blankRounds(players), blameVotes: blankNumericRounds(players) },
      smash: { tournament: { seeds: [], winners: {} } },
      wordwolf: { rounds: blankRounds(players) },
      futsal: { players: blankPlayerFields(players, ["goals", "assists", "votes"]), result: "" }
    }
  };
}

function blankPlayerFields(players, fields) {
  return Object.fromEntries(players.map((player) => [
    player.id,
    Object.fromEntries(fields.map((field) => [field, ""]))
  ]));
}

function blankRounds(players) {
  return Object.fromEntries(players.map((player) => [player.id, Array(ROUND_COUNT).fill("")]));
}

function blankNumericRounds(players) {
  return Object.fromEntries(players.map((player) => [player.id, Array(ROUND_COUNT).fill(0)]));
}

function loadState() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    return raw ? JSON.parse(raw) : createDefaultState();
  } catch (error) {
    console.warn("保存データを読み込めなかったため初期状態を使用します。", error);
    return createDefaultState();
  }
}

function normalizeState() {
  const defaults = createDefaultState();

  if (!state || !Array.isArray(state.players) || state.players.length !== 8) {
    state = defaults;
    return;
  }

  state.version = APP_VERSION;
  state.players = state.players.map((player, index) => ({
    id: player.id || `p${index + 1}`,
    name: typeof player.name === "string" ? player.name : `参加者${index + 1}`,
    team: player.team === "B" ? "B" : "A"
  }));
  state.events ??= {};

  normalizeDirectEvent("bowling", ["g1", "g2", "g3"]);
  normalizeDirectEvent("pudding", ["grams"]);
  state.events.pudding.teamStatus = {
    A: state.events.pudding.teamStatus?.A || "",
    B: state.events.pudding.teamStatus?.B || ""
  };
  normalizeTournamentEvent("pokemon");
  normalizeRoundEvent("ito");
  normalizeItoBlameVotes();
  normalizeTournamentEvent("smash");
  normalizeRoundEvent("wordwolf");
  normalizeDirectEvent("futsal", ["goals", "assists", "votes"]);
  state.events.futsal.result = state.events.futsal.result || "";
}

function normalizeDirectEvent(eventId, fields) {
  state.events[eventId] ??= {};
  state.events[eventId].players ??= {};
  state.players.forEach((player) => {
    const current = state.events[eventId].players[player.id] || {};
    state.events[eventId].players[player.id] = Object.fromEntries(fields.map((field) => [field, current[field] ?? ""]));
  });
}

function normalizeTournamentEvent(eventId) {
  state.events[eventId] ??= {};
  state.events[eventId].tournament ??= { seeds: [], winners: {} };
  if (!Array.isArray(state.events[eventId].tournament.seeds)) state.events[eventId].tournament.seeds = [];
  if (!state.events[eventId].tournament.winners || typeof state.events[eventId].tournament.winners !== "object") {
    state.events[eventId].tournament.winners = {};
  }
  sanitizeTournament(eventId);
}

function normalizeRoundEvent(eventId) {
  state.events[eventId] ??= {};
  state.events[eventId].rounds ??= {};
  state.players.forEach((player) => {
    const values = Array.isArray(state.events[eventId].rounds[player.id])
      ? state.events[eventId].rounds[player.id].slice(0, ROUND_COUNT)
      : [];
    while (values.length < ROUND_COUNT) values.push("");
    state.events[eventId].rounds[player.id] = values.map((value) => value ?? "");
  });
}

function normalizeItoBlameVotes() {
  state.events.ito.blameVotes ??= {};
  state.players.forEach((player) => {
    const values = Array.isArray(state.events.ito.blameVotes[player.id])
      ? state.events.ito.blameVotes[player.id].slice(0, ROUND_COUNT)
      : [];
    while (values.length < ROUND_COUNT) values.push(0);
    state.events.ito.blameVotes[player.id] = values.map((value) => clamp(Math.trunc(toNumber(value)), 0, 8));
  });
}

function saveState() {
  clearTimeout(saveTimer);
  localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
  elements.saveStatus.textContent = "保存中…";
  elements.saveStatus.style.color = "#fde68a";
  saveTimer = setTimeout(() => {
    elements.saveStatus.textContent = "自動保存済み";
    elements.saveStatus.style.color = "#d1fae5";
  }, 180);
}

function renderParticipants() {
  elements.participantsGrid.innerHTML = state.players.map((player, index) => `
    <div class="participant-setting team-${player.team.toLowerCase()}" data-player-setting="${player.id}">
      <span class="participant-number">${index + 1}</span>
      <label>
        <span class="field-label">参加者名</span>
        <input class="text-input" type="text" maxlength="24" value="${escapeHtml(player.name)}" data-player-name-input="${player.id}" aria-label="参加者${index + 1}の名前">
      </label>
      <label class="team-field">
        <span class="field-label">チーム</span>
        <select class="select-input participant-team-select team-${player.team.toLowerCase()}" data-player-team-select="${player.id}" aria-label="${escapeHtml(displayName(player))}のチーム">
          <option value="A" ${player.team === "A" ? "selected" : ""}>Aチーム</option>
          <option value="B" ${player.team === "B" ? "selected" : ""}>Bチーム</option>
        </select>
      </label>
    </div>
  `).join("");

  elements.participantsGrid.querySelectorAll("[data-player-name-input]").forEach((input) => {
    input.addEventListener("input", () => {
      const player = getPlayer(input.dataset.playerNameInput);
      player.name = input.value.trimStart();
      refreshParticipantNames(player.id);
      saveState();
      updateAll();
    });
  });

  elements.participantsGrid.querySelectorAll("[data-player-team-select]").forEach((select) => {
    select.addEventListener("change", () => {
      const player = getPlayer(select.dataset.playerTeamSelect);
      player.team = select.value;
      updateParticipantTeamAppearance(player.id);
      ["pokemon", "smash"].forEach((eventId) => resetTournamentIfTeamInvalid(eventId));
      const openIds = getOpenEventIds();
      renderEvents(openIds);
      saveState();
      updateAll();
    });
  });
}

function renderEvents(openIds = null) {
  const previouslyOpen = openIds || getOpenEventIds();
  elements.eventsContainer.innerHTML = EVENTS.map((event, index) => renderEventCard(event, index, previouslyOpen)).join("");
  bindEventActions();
}

function getOpenEventIds() {
  return Array.from(elements.eventsContainer?.querySelectorAll(".event-card[open]") || []).map((card) => card.dataset.eventId);
}

function renderEventCard(event, index, openIds) {
  const complete = isEventComplete(event.id);
  const shouldOpen = openIds?.includes(event.id) || (!openIds?.length && index === firstIncompleteIndex());

  return `
    <details class="event-card panel" data-event-id="${event.id}" ${shouldOpen ? "open" : ""}>
      <summary>
        <span class="event-number">${String(index + 1).padStart(2, "0")}</span>
        <div class="event-title-block">
          <h3 class="event-title">${escapeHtml(event.title)}</h3>
          <p class="event-description">${escapeHtml(event.description)}</p>
        </div>
        <div class="event-summary-meta">
          <span class="status-badge ${complete ? "complete" : ""}" data-event-status="${event.id}">${complete ? "入力完了" : eventProgressLabel(event.id)}</span>
        </div>
      </summary>
      <div class="event-content">
        <details class="rule-details">
          <summary>ルール・採点方法を確認</summary>
          <p class="rule-text">${escapeHtml(event.rule)}</p>
        </details>
        <div class="event-special">${renderEventSpecial(event)}</div>
        <div class="event-input-area">${renderEventInput(event)}</div>
        <div class="event-footer" data-event-footer="${event.id}"></div>
      </div>
    </details>
  `;
}

function renderEventSpecial(event) {
  if (event.id === "pudding") {
    return `
      <div class="special-grid">
        ${["A", "B"].map((team) => `
          <div class="special-card">
            <label>
              <span class="field-label">${team}チームの結果</span>
              <select class="select-input" data-pudding-status="${team}">
                <option value="" ${state.events.pudding.teamStatus[team] === "" ? "selected" : ""}>未選択</option>
                <option value="first" ${state.events.pudding.teamStatus[team] === "first" ? "selected" : ""}>先に完食（各自＋20）</option>
                <option value="complete" ${state.events.pudding.teamStatus[team] === "complete" ? "selected" : ""}>後に完食（補正なし）</option>
                <option value="leftover" ${state.events.pudding.teamStatus[team] === "leftover" ? "selected" : ""}>残食・ギブアップ（各自－20）</option>
              </select>
            </label>
          </div>
        `).join("")}
      </div>
      <p class="validation-message" id="puddingValidation"></p>
    `;
  }

  if (event.id === "futsal") {
    return `
      <div class="special-grid">
        <div class="special-card">
          <label>
            <span class="field-label">試合結果</span>
            <select class="select-input" data-futsal-result>
              <option value="" ${state.events.futsal.result === "" ? "selected" : ""}>未選択</option>
              <option value="A" ${state.events.futsal.result === "A" ? "selected" : ""}>Aチーム勝利</option>
              <option value="draw" ${state.events.futsal.result === "draw" ? "selected" : ""}>引き分け</option>
              <option value="B" ${state.events.futsal.result === "B" ? "selected" : ""}>Bチーム勝利</option>
            </select>
          </label>
        </div>
        <div class="special-card">
          <span class="field-label">入力補助</span>
          <button type="button" class="button" data-fill-futsal-zero>空欄を0で埋める</button>
        </div>
      </div>
    `;
  }

  if (event.type === "tournament") {
    const ready = countTeams().A === 4 && countTeams().B === 4;
    const hasSeeds = state.events[event.id].tournament.seeds.length === 8;
    return `
      <div class="tournament-actions">
        <button type="button" class="button primary" data-create-tournament="${event.id}" ${ready ? "" : "disabled"}>${hasSeeds ? "組み合わせを再抽選" : "組み合わせを作成"}</button>
        <button type="button" class="button" data-reset-tournament="${event.id}" ${hasSeeds ? "" : "disabled"}>トーナメント結果を消去</button>
      </div>
      ${ready ? "" : '<p class="validation-message">チームを4人ずつにすると組み合わせを作成できます。</p>'}
    `;
  }

  return "";
}

function renderEventInput(event) {
  if (event.type === "direct") return renderDirectInputs(event);
  if (event.type === "tournament") return renderTournament(event.id);
  if (event.type === "ito") return renderIto();
  if (event.type === "wordwolf") return renderWordwolf();
  return "";
}

function renderDirectInputs(event) {
  return `
    <div class="player-entry-list">
      ${state.players.map((player) => {
        const data = state.events[event.id].players[player.id];
        const score = calculateEventScore(event.id, player.id);
        return `
          <div class="player-entry team-${player.team.toLowerCase()}" data-score-card="${event.id}:${player.id}">
            <div class="player-entry-header">
              <div class="player-identity">
                <span class="team-badge ${player.team.toLowerCase()}">${player.team}</span>
                <span class="player-name" data-player-name-id="${player.id}">${escapeHtml(displayName(player))}</span>
              </div>
              <span class="live-score ${score === null ? "empty" : ""}" data-live-score="${event.id}:${player.id}">${score === null ? "未入力" : `${formatScore(score)}点`}</span>
            </div>
            <div class="input-grid">
              ${event.fields.map((field) => `
                <label class="input-field ${field.wide ? "wide" : ""}">
                  <span class="field-label">${escapeHtml(field.short || field.label)}</span>
                  <input
                    class="number-input"
                    type="number"
                    inputmode="numeric"
                    pattern="[0-9]*"
                    min="${field.min}"
                    max="${field.max}"
                    step="1"
                    value="${escapeHtml(String(data[field.key] ?? ""))}"
                    data-direct-input="${event.id}:${player.id}:${field.key}"
                    aria-label="${escapeHtml(displayName(player))} ${escapeHtml(field.label)}"
                  >
                </label>
              `).join("")}
            </div>
          </div>
        `;
      }).join("")}
    </div>
  `;
}

function renderIto() {
  const roundIndex = activeRounds.ito;
  const completedRounds = getCompletedRoundIndexes("ito");
  return `
    ${renderRoundTabs("ito", roundIndex)}
    <p class="round-instructions">正しい位置＝30点／1つ隣＝20点／2つ以上離れた＝0点。戦犯票は1票－5点（最大－20点・ラウンド最低0点）です。</p>
    ${renderRoundSummary("ito", roundIndex)}
    <div class="round-player-list">
      ${state.players.map((player) => {
        const selected = state.events.ito.rounds[player.id][roundIndex];
        const blameVotes = Number(state.events.ito.blameVotes[player.id][roundIndex] || 0);
        const total = roundTotal("ito", player.id, completedRounds);
        const currentRoundScore = hasRoundValue("ito", player.id, roundIndex)
          ? calculateItoRoundScore(player.id, roundIndex)
          : null;
        return `
          <div class="round-player-entry team-${player.team.toLowerCase()}">
            <div class="round-player-header">
              <div class="player-identity">
                <span class="team-badge ${player.team.toLowerCase()}">${player.team}</span>
                <span class="player-name" data-player-name-id="${player.id}">${escapeHtml(displayName(player))}</span>
              </div>
              <span class="live-score ${completedRounds.length ? "" : "empty"}">${completedRounds.length ? `累計 ${formatScore(total)}点` : "未集計"}</span>
            </div>
            <div class="score-choice" role="group" aria-label="${escapeHtml(displayName(player))} ラウンド${roundIndex + 1}の位置結果">
              ${[
                { value: 0, score: 0, label: "2つ以上" },
                { value: 1, score: 20, label: "1つ隣" },
                { value: 2, score: 30, label: "正しい" }
              ].map((option) => `
                <button type="button" class="choice-button ${String(selected) === String(option.value) ? "selected" : ""}" data-ito-choice="${player.id}:${roundIndex}:${option.value}">
                  <strong>${option.score}</strong>${option.label}
                </button>
              `).join("")}
            </div>
            <div class="ito-blame-row">
              <label class="ito-blame-field">
                <span class="field-label">戦犯票</span>
                <select class="select-input ito-blame-select" data-ito-blame="${player.id}:${roundIndex}" aria-label="${escapeHtml(displayName(player))} ラウンド${roundIndex + 1}の戦犯票">
                  ${Array.from({ length: 9 }, (_, votes) => `<option value="${votes}" ${blameVotes === votes ? "selected" : ""}>${votes}票${votes ? `（－${Math.min(votes * ITO_BLAME_PENALTY_PER_VOTE, ITO_BLAME_PENALTY_CAP)}点）` : ""}</option>`).join("")}
                </select>
              </label>
              <div class="ito-round-score ${currentRoundScore === null ? "empty" : ""}">
                <span>このR</span>
                <strong>${currentRoundScore === null ? "未入力" : `${formatScore(currentRoundScore)}点`}</strong>
              </div>
            </div>
          </div>
        `;
      }).join("")}
    </div>
    <p class="round-note">並びが成功した場合は全員0票のままで構いません。失敗時だけ、投票結果を該当者へ入力してください。</p>
    ${renderRoundNavigation("ito", roundIndex)}
  `;
}

function renderWordwolf() {
  const roundIndex = activeRounds.wordwolf;
  const completedRounds = getCompletedRoundIndexes("wordwolf");
  return `
    ${renderRoundTabs("wordwolf", roundIndex)}
    <p class="round-instructions">各ラウンドの結果を選ぶと、0点・20点・30点がそのまま累積されます。</p>
    ${renderRoundSummary("wordwolf", roundIndex)}
    <div class="round-player-list">
      ${state.players.map((player) => {
        const selected = state.events.wordwolf.rounds[player.id][roundIndex];
        const total = roundTotal("wordwolf", player.id, completedRounds);
        return `
          <div class="round-player-entry team-${player.team.toLowerCase()}">
            <div class="round-player-header">
              <div class="player-identity">
                <span class="team-badge ${player.team.toLowerCase()}">${player.team}</span>
                <span class="player-name" data-player-name-id="${player.id}">${escapeHtml(displayName(player))}</span>
              </div>
              <span class="live-score ${completedRounds.length ? "" : "empty"}">${completedRounds.length ? `累計 ${formatScore(total)}点` : "未集計"}</span>
            </div>
            <label>
              <span class="field-label">ラウンド${roundIndex + 1}の結果</span>
              <select class="select-input" data-wordwolf-choice="${player.id}:${roundIndex}" aria-label="${escapeHtml(displayName(player))} ラウンド${roundIndex + 1}の結果">
                ${WORDWOLF_OPTIONS.map((option) => `<option value="${option.value}" ${selected === option.value ? "selected" : ""}>${escapeHtml(option.label)}</option>`).join("")}
              </select>
            </label>
          </div>
        `;
      }).join("")}
    </div>
    ${renderRoundNavigation("wordwolf", roundIndex)}
  `;
}

function renderRoundTabs(eventId, activeIndex) {
  return `
    <div class="round-toolbar" role="tablist" aria-label="ラウンド選択">
      ${Array.from({ length: ROUND_COUNT }, (_, index) => {
        const completed = state.players.every((player) => hasRoundValue(eventId, player.id, index));
        return `<button type="button" class="round-tab ${index === activeIndex ? "active" : ""}" data-round-tab="${eventId}:${index}">R${index + 1}${completed ? " ✓" : ""}</button>`;
      }).join("")}
    </div>
  `;
}

function renderRoundSummary(eventId, activeIndex) {
  const completedRounds = getCompletedRoundIndexes(eventId);
  const entered = getRoundEnteredCount(eventId, activeIndex);
  const completedText = completedRounds.length
    ? `集計対象：${completedRounds.map((index) => `R${index + 1}`).join("・")}（${completedRounds.length}ラウンド・得点を直接加算）`
    : "集計対象：まだありません";
  const activeComplete = completedRounds.includes(activeIndex);
  const activeText = activeComplete
    ? `R${activeIndex + 1}は8人全員入力済みです。`
    : entered > 0
      ? `R${activeIndex + 1}入力中（${entered}/8人）。8人全員の入力後に自動で集計されます。`
      : `R${activeIndex + 1}は未入力です。`;
  return `<div class="round-summary"><strong>${completedText}</strong><span>${activeText}</span></div>`;
}

function renderRoundNavigation(eventId, roundIndex) {
  return `
    <div class="round-navigation">
      <button type="button" class="button" data-round-move="${eventId}:${Math.max(0, roundIndex - 1)}" ${roundIndex === 0 ? "disabled" : ""}>前のラウンド</button>
      <button type="button" class="button primary" data-round-move="${eventId}:${Math.min(ROUND_COUNT - 1, roundIndex + 1)}" ${roundIndex === ROUND_COUNT - 1 ? "disabled" : ""}>次のラウンド</button>
    </div>
  `;
}

function renderTournament(eventId) {
  const tournament = state.events[eventId].tournament;
  if (tournament.seeds.length !== 8) {
    const explanation = eventId === "smash"
      ? "上の「組み合わせを作成」を押すと、初戦が別チーム同士になる勝者側＋敗者側トーナメントを作成します。"
      : "上の「組み合わせを作成」を押すと、初戦が別チーム同士になるように組み合わせます。";
    return `<p class="round-instructions">${explanation}</p>`;
  }

  sanitizeTournament(eventId);
  const matches = getTournamentMatches(eventId);
  const sections = [...new Set(matches.map((match) => match.section))];
  const placements = getTournamentPlacements(eventId);

  return `
    ${eventId === "smash" ? '<p class="round-instructions">勝者側で一度負けた選手は敗者側へ移動します。最終決戦は1試合のみで、リセット戦は行いません。</p>' : ""}
    ${sections.map((section) => `
      <section class="tournament-section">
        <h4>${section}</h4>
        <div class="match-grid">
          ${matches.filter((match) => match.section === section).map((match) => renderMatchCard(eventId, match)).join("")}
        </div>
      </section>
    `).join("")}
    <div class="tournament-ranking">
      ${placements.map((placement) => `<div class="ranking-chip"><strong>${placement.label}・${formatScore(placement.score)}点</strong><span>${placement.playerId ? escapeHtml(displayName(getPlayer(placement.playerId))) : "未確定"}</span></div>`).join("")}
    </div>
  `;
}

function renderMatchCard(eventId, match) {
  const participants = getMatchParticipants(eventId, match.id);
  const winnerId = state.events[eventId].tournament.winners[match.id] || "";
  return `
    <article class="match-card">
      <p class="match-label">${escapeHtml(match.label)}</p>
      ${participants.map((playerId) => playerId
        ? renderMatchPlayerButton(eventId, match.id, playerId, winnerId)
        : '<div class="waiting-player">前の試合待ち</div>'
      ).join("")}
    </article>
  `;
}

function renderMatchPlayerButton(eventId, matchId, playerId, winnerId) {
  const player = getPlayer(playerId);
  return `
    <button type="button" class="match-player-button ${winnerId === playerId ? "winner" : ""}" data-match-winner="${eventId}:${matchId}:${playerId}">
      <span class="team-badge ${player.team.toLowerCase()}">${player.team}</span>
      <span class="match-name" data-player-name-id="${player.id}">${escapeHtml(displayName(player))}</span>
    </button>
  `;
}

function bindEventActions(root = elements.eventsContainer) {
  root.querySelectorAll("[data-direct-input]").forEach((input) => {
    const handler = () => {
      const [eventId, playerId, field] = input.dataset.directInput.split(":");
      state.events[eventId].players[playerId][field] = input.value;
      validateNumberInput(input);
      saveState();
      updateAll();
    };
    input.addEventListener("input", handler);
    input.addEventListener("change", handler);
  });

  root.querySelectorAll("[data-pudding-status]").forEach((select) => {
    select.addEventListener("change", () => {
      state.events.pudding.teamStatus[select.dataset.puddingStatus] = select.value;
      saveState();
      updateAll();
    });
  });

  root.querySelector("[data-futsal-result]")?.addEventListener("change", (event) => {
    state.events.futsal.result = event.target.value;
    saveState();
    updateAll();
  });

  root.querySelector("[data-fill-futsal-zero]")?.addEventListener("click", () => {
    state.players.forEach((player) => {
      ["goals", "assists", "votes"].forEach((field) => {
        if (!hasValue(state.events.futsal.players[player.id][field])) state.events.futsal.players[player.id][field] = "0";
      });
    });
    const openIds = getOpenEventIds();
    renderEvents(openIds);
    saveState();
    updateAll();
  });

  root.querySelectorAll("[data-create-tournament]").forEach((button) => {
    button.addEventListener("click", () => {
      createTournament(button.dataset.createTournament, true);
      const openIds = getOpenEventIds();
      renderEvents(openIds);
      saveState();
      updateAll();
    });
  });

  root.querySelectorAll("[data-reset-tournament]").forEach((button) => {
    button.addEventListener("click", () => {
      const eventId = button.dataset.resetTournament;
      if (!confirm("このトーナメントの組み合わせと全試合結果を消去しますか？")) return;
      state.events[eventId].tournament = { seeds: [], winners: {} };
      const openIds = getOpenEventIds();
      renderEvents(openIds);
      saveState();
      updateAll();
    });
  });

  root.querySelectorAll("[data-match-winner]").forEach((button) => {
    button.addEventListener("click", () => {
      const [eventId, matchId, playerId] = button.dataset.matchWinner.split(":");
      state.events[eventId].tournament.winners[matchId] = playerId;
      sanitizeTournament(eventId);
      const openIds = getOpenEventIds();
      renderEvents(openIds);
      saveState();
      updateAll();
      requestAnimationFrame(() => {
        document.querySelector(`[data-event-id="${eventId}"]`)?.scrollIntoView({ block: "nearest" });
      });
    });
  });

  root.querySelectorAll("[data-round-tab]").forEach((button) => {
    button.addEventListener("click", () => {
      const [eventId, round] = button.dataset.roundTab.split(":");
      activeRounds[eventId] = Number(round);
      rerenderSingleEvent(eventId);
    });
  });

  root.querySelectorAll("[data-round-move]").forEach((button) => {
    button.addEventListener("click", () => {
      const [eventId, round] = button.dataset.roundMove.split(":");
      activeRounds[eventId] = Number(round);
      rerenderSingleEvent(eventId);
    });
  });

  root.querySelectorAll("[data-ito-choice]").forEach((button) => {
    button.addEventListener("click", () => {
      const [playerId, round, value] = button.dataset.itoChoice.split(":");
      state.events.ito.rounds[playerId][Number(round)] = Number(value);
      saveState();
      rerenderSingleEvent("ito");
      updateAll();
    });
  });

  root.querySelectorAll("[data-ito-blame]").forEach((select) => {
    select.addEventListener("change", () => {
      const [playerId, round] = select.dataset.itoBlame.split(":");
      state.events.ito.blameVotes[playerId][Number(round)] = clamp(Math.trunc(toNumber(select.value)), 0, 8);
      saveState();
      rerenderSingleEvent("ito");
      updateAll();
    });
  });

  root.querySelectorAll("[data-wordwolf-choice]").forEach((select) => {
    select.addEventListener("change", () => {
      const [playerId, round] = select.dataset.wordwolfChoice.split(":");
      state.events.wordwolf.rounds[playerId][Number(round)] = select.value;
      saveState();
      rerenderSingleEvent("wordwolf");
      updateAll();
    });
  });
}

function rerenderSingleEvent(eventId) {
  const card = elements.eventsContainer.querySelector(`[data-event-id="${eventId}"]`);
  const event = EVENTS.find((item) => item.id === eventId);
  if (!card || !event) return;
  const wrapper = document.createElement("div");
  wrapper.innerHTML = renderEventCard(event, EVENTS.indexOf(event), [eventId]);
  const replacement = wrapper.firstElementChild;
  card.replaceWith(replacement);
  bindEventActions(replacement);
  updateAll();
}

function validateNumberInput(input) {
  if (input.value === "") {
    input.classList.remove("input-error");
    return;
  }
  const value = Number(input.value);
  const invalid = !Number.isFinite(value) || value < Number(input.min) || value > Number(input.max);
  input.classList.toggle("input-error", invalid);
}

function bindGlobalActions() {
  elements.nextIncompleteButton.addEventListener("click", () => {
    const event = EVENTS.find((item) => !isEventComplete(item.id));
    if (!event) {
      elements.revealResultsButton.scrollIntoView({ behavior: "smooth", block: "center" });
      return;
    }
    const card = elements.eventsContainer.querySelector(`[data-event-id="${event.id}"]`);
    if (card) {
      card.open = true;
      card.scrollIntoView({ behavior: "smooth", block: "start" });
    }
  });

  elements.exportButton.addEventListener("click", exportJson);
  elements.exportLogButton.addEventListener("click", exportCompetitionLog);
  elements.importInput.addEventListener("change", importJson);
  elements.resetButton.addEventListener("click", resetAllData);

  elements.revealResultsButton.addEventListener("click", () => {
    elements.resultsSection.hidden = false;
    elements.resultsSection.setAttribute("aria-hidden", "false");
    updateSummaries();
    requestAnimationFrame(() => elements.resultsSection.scrollIntoView({ behavior: "smooth", block: "start" }));
  });

  elements.hideResultsButton.addEventListener("click", () => {
    elements.resultsSection.hidden = true;
    elements.resultsSection.setAttribute("aria-hidden", "true");
    elements.revealResultsButton.scrollIntoView({ behavior: "smooth", block: "center" });
  });
}

function updateAll() {
  updateTeamValidation();
  updatePuddingValidation();
  updateEventViews();
  updateProgress();
  if (!elements.resultsSection.hidden) updateSummaries();
}

function updateTeamValidation() {
  const counts = countTeams();
  elements.teamCountPill.innerHTML = `
    <span class="team-count team-a-count">Aチーム ${counts.A}人</span>
    <span class="team-count team-b-count">Bチーム ${counts.B}人</span>
  `;
  elements.teamValidation.textContent = counts.A === 4 && counts.B === 4
    ? ""
    : `チーム人数を4人ずつにしてください（現在：A ${counts.A}人 / B ${counts.B}人）。`;
}

function updatePuddingValidation() {
  const target = document.getElementById("puddingValidation");
  if (!target) return;
  const { A, B } = state.events.pudding.teamStatus;
  target.textContent = A === "first" && B === "first" ? "両チームを同時に「先に完食」にはできません。" : "";
}

function updateEventViews() {
  EVENTS.forEach((event) => {
    const status = document.querySelector(`[data-event-status="${event.id}"]`);
    const complete = isEventComplete(event.id);
    if (status) {
      status.textContent = event.type === "ito" || event.type === "wordwolf"
        ? eventProgressLabel(event.id)
        : complete ? "入力完了" : eventProgressLabel(event.id);
      status.classList.toggle("complete", complete);
    }

    if (event.type === "direct") {
      state.players.forEach((player) => {
        const score = calculateEventScore(event.id, player.id);
        const target = document.querySelector(`[data-live-score="${event.id}:${player.id}"]`);
        if (target) {
          target.textContent = score === null ? "未入力" : `${formatScore(score)}点`;
          target.classList.toggle("empty", score === null);
        }
      });
    }

    const footer = document.querySelector(`[data-event-footer="${event.id}"]`);
    if (footer) footer.innerHTML = renderEventFooter(event.id);
  });
}

function renderEventFooter(eventId) {
  const totals = getEventTeamTotals(eventId);
  const complete = isEventComplete(eventId);
  const winner = determineWinner(totals.A, totals.B);
  return `
    <div class="event-total"><span>Aチーム合計</span><strong>${formatScore(totals.A)}</strong></div>
    <div class="event-total"><span>Bチーム合計</span><strong>${formatScore(totals.B)}</strong></div>
    <div class="event-winner">${complete ? winnerLabel(winner) : "入力途中"}</div>
  `;
}

function updateProgress() {
  const completed = EVENTS.filter((event) => isEventComplete(event.id)).length;
  const text = `${completed} / ${EVENTS.length}競技入力`;
  elements.entryProgressText.textContent = text;
  elements.completedEventsPill.textContent = text;
  elements.entryProgressBar.style.width = `${completed / EVENTS.length * 100}%`;
  elements.nextIncompleteButton.textContent = completed === EVENTS.length ? "全競技入力済み・結果発表へ" : "次の未入力競技へ";
}

function updateSummaries() {
  const entries = state.players.map((player) => {
    const scores = EVENTS.map((event) => calculateEventScore(event.id, player.id));
    return {
      player,
      total: scores.reduce((sum, score) => sum + (score ?? 0), 0),
      entered: scores.filter((score) => score !== null).length
    };
  }).sort((a, b) => b.total - a.total || b.entered - a.entered || displayName(a.player).localeCompare(displayName(b.player), "ja"));

  elements.individualRanking.innerHTML = entries.map((entry, index) => `
    <tr>
      <td><span class="rank-number rank-${index + 1}">${index + 1}</span></td>
      <td><strong>${escapeHtml(displayName(entry.player))}</strong></td>
      <td><span class="team-badge ${entry.player.team.toLowerCase()}">${entry.player.team}</span></td>
      <td class="numeric"><strong>${formatScore(entry.total)}</strong></td>
      <td class="numeric">${entry.entered} / ${EVENTS.length}</td>
    </tr>
  `).join("");

  const teamTotals = { A: 0, B: 0 };
  entries.forEach((entry) => { teamTotals[entry.player.team] += entry.total; });
  const overallWinner = determineWinner(teamTotals.A, teamTotals.B);

  elements.teamCards.innerHTML = ["A", "B"].map((team) => {
    const members = state.players.filter((player) => player.team === team).map(displayName).join(" / ") || "参加者なし";
    const label = overallWinner === team ? "総合1位" : overallWinner === "draw" ? "同点" : team;
    return `
      <div class="team-card team-${team.toLowerCase()}">
        <div class="team-card-header"><h3>${team}チーム</h3><span class="team-badge ${team.toLowerCase()}">${label}</span></div>
        <p class="team-total">${formatScore(teamTotals[team])}</p>
        <p class="team-members">${escapeHtml(members)}</p>
      </div>
    `;
  }).join("");

  const wins = { A: 0, B: 0, draw: 0 };
  EVENTS.forEach((event) => {
    if (!isEventComplete(event.id)) return;
    const totals = getEventTeamTotals(event.id);
    const winner = determineWinner(totals.A, totals.B);
    wins[winner] += 1;
  });

  elements.eventWins.innerHTML = `
    <div class="mini-stat"><strong>${wins.A}</strong><span>Aチーム競技勝利</span></div>
    <div class="mini-stat"><strong>${wins.B}</strong><span>Bチーム競技勝利</span></div>
    <div class="mini-stat"><strong>${wins.draw}</strong><span>引き分け</span></div>
  `;
}

function calculateEventScore(eventId, playerId) {
  const player = getPlayer(playerId);
  if (!player) return null;

  if (eventId === "bowling") {
    const data = state.events.bowling.players[playerId];
    if (![data.g1, data.g2, data.g3].every(hasValue)) return null;
    return toNumber(data.g1) + toNumber(data.g2) + toNumber(data.g3);
  }

  if (eventId === "pudding") {
    const data = state.events.pudding.players[playerId];
    if (!hasValue(data.grams)) return null;
    const modifier = { first: 20, complete: 0, leftover: -20, "": 0 }[state.events.pudding.teamStatus[player.team] || ""] || 0;
    return roundToOne(clamp(250 + toNumber(data.grams) / 5 + modifier, 240, 450));
  }

  if (eventId === "pokemon" || eventId === "smash") {
    const placement = getTournamentPlacements(eventId).find((item) => item.playerId === playerId);
    return placement?.playerId ? placement.score : null;
  }

  if (eventId === "ito" || eventId === "wordwolf") {
    const completedRounds = getCompletedRoundIndexes(eventId);
    return completedRounds.length ? roundTotal(eventId, playerId, completedRounds) : null;
  }

  if (eventId === "futsal") {
    const data = state.events.futsal.players[playerId];
    if (![data.goals, data.assists, data.votes].every(hasValue) || !state.events.futsal.result) return null;
    const resultBonus = state.events.futsal.result === "draw" ? 20 : state.events.futsal.result === player.team ? 40 : 0;
    return clamp(240 + resultBonus + toNumber(data.goals) * 30 + toNumber(data.assists) * 20 + toNumber(data.votes) * 10, 240, 450);
  }

  return null;
}

function calculateItoRoundScore(playerId, roundIndex) {
  const positionValue = state.events.ito.rounds[playerId][roundIndex];
  if (!hasValue(positionValue)) return null;
  const baseScore = ITO_POSITION_SCORES[Number(positionValue)] ?? 0;
  const votes = clamp(Math.trunc(toNumber(state.events.ito.blameVotes[playerId][roundIndex])), 0, 8);
  const penalty = Math.min(votes * ITO_BLAME_PENALTY_PER_VOTE, ITO_BLAME_PENALTY_CAP);
  return Math.max(0, baseScore - penalty);
}

function roundTotal(eventId, playerId, roundIndexes = getCompletedRoundIndexes(eventId)) {
  return roundIndexes.reduce((sum, roundIndex) => {
    if (eventId === "ito") return sum + (calculateItoRoundScore(playerId, roundIndex) ?? 0);
    const value = state.events[eventId].rounds[playerId][roundIndex];
    const option = WORDWOLF_OPTIONS.find((item) => item.value === value);
    return sum + (option?.score ?? 0);
  }, 0);
}

function getCompletedRoundIndexes(eventId) {
  return Array.from({ length: ROUND_COUNT }, (_, index) => index)
    .filter((roundIndex) => state.players.every((player) => hasRoundValue(eventId, player.id, roundIndex)));
}

function getRoundEnteredCount(eventId, roundIndex) {
  return state.players.filter((player) => hasRoundValue(eventId, player.id, roundIndex)).length;
}

function getEventTeamTotals(eventId) {
  return state.players.reduce((totals, player) => {
    totals[player.team] += calculateEventScore(eventId, player.id) ?? 0;
    return totals;
  }, { A: 0, B: 0 });
}

function isEventComplete(eventId) {
  if (eventId === "pudding") {
    const statuses = state.events.pudding.teamStatus;
    if (!statuses.A || !statuses.B || (statuses.A === "first" && statuses.B === "first")) return false;
  }
  if (eventId === "futsal" && !state.events.futsal.result) return false;
  return state.players.every((player) => calculateEventScore(eventId, player.id) !== null);
}

function eventProgressLabel(eventId) {
  if (eventId === "pokemon" || eventId === "smash") {
    const tournament = state.events[eventId].tournament;
    if (tournament.seeds.length !== 8) return "未作成";
    const matchIds = new Set(getTournamentMatches(eventId).map((match) => match.id));
    const completed = Object.keys(tournament.winners).filter((id) => matchIds.has(id)).length;
    return `${completed} / ${matchIds.size}試合`;
  }
  if (eventId === "ito" || eventId === "wordwolf") {
    const completedRounds = getCompletedRoundIndexes(eventId);
    const partialRounds = Array.from({ length: ROUND_COUNT }, (_, index) => ({
      index,
      entered: getRoundEnteredCount(eventId, index)
    })).filter((round) => round.entered > 0 && round.entered < state.players.length);
    if (completedRounds.length === ROUND_COUNT) return "全5R完了";
    if (!completedRounds.length && !partialRounds.length) return "未入力";
    const completedText = completedRounds.length ? `${completedRounds.length}R集計済み` : "未集計";
    if (!partialRounds.length) return completedText;
    const current = partialRounds[0];
    return `${completedText} / R${current.index + 1}入力中 ${current.entered}/8`;
  }
  const entered = state.players.filter((player) => calculateEventScore(eventId, player.id) !== null).length;
  return `${entered} / 8人`;
}

function firstIncompleteIndex() {
  const index = EVENTS.findIndex((event) => !isEventComplete(event.id));
  return index === -1 ? 0 : index;
}

function createTournament(eventId, shuffle = true) {
  const teams = {
    A: state.players.filter((player) => player.team === "A").map((player) => player.id),
    B: state.players.filter((player) => player.team === "B").map((player) => player.id)
  };
  if (teams.A.length !== 4 || teams.B.length !== 4) return;
  if (shuffle) {
    teams.A = shuffled(teams.A);
    teams.B = shuffled(teams.B);
  }
  state.events[eventId].tournament = {
    seeds: [teams.A[0], teams.B[3], teams.A[1], teams.B[2], teams.A[2], teams.B[1], teams.A[3], teams.B[0]],
    winners: {}
  };
}

function resetTournamentIfTeamInvalid(eventId) {
  const tournament = state.events[eventId].tournament;
  if (!tournament.seeds.length) return;
  const validIds = new Set(state.players.map((player) => player.id));
  const allValid = tournament.seeds.length === 8 && tournament.seeds.every((id) => validIds.has(id));
  const qfPairs = [[0, 1], [2, 3], [4, 5], [6, 7]];
  const crossTeam = qfPairs.every(([a, b]) => getPlayer(tournament.seeds[a])?.team !== getPlayer(tournament.seeds[b])?.team);
  if (!allValid || !crossTeam || countTeams().A !== 4 || countTeams().B !== 4) {
    state.events[eventId].tournament = { seeds: [], winners: {} };
  }
}

function sanitizeTournament(eventId) {
  const tournament = state.events[eventId]?.tournament;
  if (!tournament) return;
  const validMatchIds = new Set(getTournamentMatches(eventId).map((match) => match.id));
  Object.keys(tournament.winners).forEach((matchId) => {
    if (!validMatchIds.has(matchId)) delete tournament.winners[matchId];
  });

  let changed = true;
  while (changed) {
    changed = false;
    getTournamentMatches(eventId).forEach((match) => {
      const participants = getMatchParticipants(eventId, match.id);
      const winner = tournament.winners[match.id];
      if (winner && !participants.includes(winner)) {
        delete tournament.winners[match.id];
        changed = true;
      }
    });
  }
}

function getMatchParticipants(eventId, matchId) {
  const tournament = state.events[eventId].tournament;
  const seeds = tournament.seeds;
  const winners = tournament.winners;
  const winnerOf = (id) => winners[id] || null;
  const loserOf = (id) => {
    const participants = getMatchParticipants(eventId, id);
    const winner = winnerOf(id);
    return winner ? participants.find((participant) => participant && participant !== winner) || null : null;
  };

  if (matchId === "q1") return [seeds[0] || null, seeds[1] || null];
  if (matchId === "q2") return [seeds[2] || null, seeds[3] || null];
  if (matchId === "q3") return [seeds[4] || null, seeds[5] || null];
  if (matchId === "q4") return [seeds[6] || null, seeds[7] || null];

  if (eventId === "smash") {
    switch (matchId) {
      case "w1": return [winnerOf("q1"), winnerOf("q2")];
      case "w2": return [winnerOf("q3"), winnerOf("q4")];
      case "wfinal": return [winnerOf("w1"), winnerOf("w2")];
      case "l1": return [loserOf("q1"), loserOf("q2")];
      case "l2": return [loserOf("q3"), loserOf("q4")];
      case "l3": return [winnerOf("l1"), loserOf("w1")];
      case "l4": return [winnerOf("l2"), loserOf("w2")];
      case "l5": return [winnerOf("l3"), winnerOf("l4")];
      case "lfinal": return [winnerOf("l5"), loserOf("wfinal")];
      case "grand": return [winnerOf("wfinal"), winnerOf("lfinal")];
      default: return [null, null];
    }
  }

  switch (matchId) {
    case "s1": return [winnerOf("q1"), winnerOf("q2")];
    case "s2": return [winnerOf("q3"), winnerOf("q4")];
    case "l1": return [loserOf("q1"), loserOf("q2")];
    case "l2": return [loserOf("q3"), loserOf("q4")];
    case "final": return [winnerOf("s1"), winnerOf("s2")];
    case "third": return [loserOf("s1"), loserOf("s2")];
    case "fifth": return [winnerOf("l1"), winnerOf("l2")];
    case "seventh": return [loserOf("l1"), loserOf("l2")];
    default: return [null, null];
  }
}

function completedMatchResult(eventId, matchId, wantsWinner) {
  const participants = getMatchParticipants(eventId, matchId);
  const winner = state.events[eventId].tournament.winners[matchId];
  if (!winner || participants.some((id) => !id)) return null;
  return wantsWinner ? winner : participants.find((id) => id !== winner) || null;
}

function averageRankScore(startIndex, count) {
  return roundToOne(RANK_POINTS.slice(startIndex, startIndex + count).reduce((sum, score) => sum + score, 0) / count);
}

function getTournamentPlacements(eventId) {
  if (eventId === "smash") {
    const fifthScore = averageRankScore(4, 2);
    const seventhScore = averageRankScore(6, 2);
    return [
      { label: "1位", score: RANK_POINTS[0], playerId: completedMatchResult(eventId, "grand", true) },
      { label: "2位", score: RANK_POINTS[1], playerId: completedMatchResult(eventId, "grand", false) },
      { label: "3位", score: RANK_POINTS[2], playerId: completedMatchResult(eventId, "lfinal", false) },
      { label: "4位", score: RANK_POINTS[3], playerId: completedMatchResult(eventId, "l5", false) },
      { label: "同率5位", score: fifthScore, playerId: completedMatchResult(eventId, "l3", false) },
      { label: "同率5位", score: fifthScore, playerId: completedMatchResult(eventId, "l4", false) },
      { label: "同率7位", score: seventhScore, playerId: completedMatchResult(eventId, "l1", false) },
      { label: "同率7位", score: seventhScore, playerId: completedMatchResult(eventId, "l2", false) }
    ];
  }

  const placement = [
    ["final", true], ["final", false],
    ["third", true], ["third", false],
    ["fifth", true], ["fifth", false],
    ["seventh", true], ["seventh", false]
  ];
  return placement.map(([matchId, wantsWinner], index) => ({
    label: `${index + 1}位`,
    score: RANK_POINTS[index],
    playerId: completedMatchResult(eventId, matchId, wantsWinner)
  }));
}

function getTournamentRanking(eventId) {
  return getTournamentPlacements(eventId).map((placement) => placement.playerId);
}

function updateParticipantTeamAppearance(playerId) {
  const player = getPlayer(playerId);
  const wrapper = document.querySelector(`[data-player-setting="${playerId}"]`);
  if (!player || !wrapper) return;
  wrapper.classList.toggle("team-a", player.team === "A");
  wrapper.classList.toggle("team-b", player.team === "B");
  const select = wrapper.querySelector(".participant-team-select");
  if (select) {
    select.classList.toggle("team-a", player.team === "A");
    select.classList.toggle("team-b", player.team === "B");
  }
}

function refreshParticipantNames(playerId) {
  const player = getPlayer(playerId);
  if (!player) return;
  document.querySelectorAll(`[data-player-name-id="${playerId}"]`).forEach((target) => {
    target.textContent = displayName(player);
  });
  document.querySelectorAll(`[data-direct-input*=":${playerId}:"]`).forEach((input) => {
    const [, , field] = input.dataset.directInput.split(":");
    const event = EVENTS.find((item) => item.id === input.dataset.directInput.split(":")[0]);
    const definition = event?.fields?.find((item) => item.key === field);
    input.setAttribute("aria-label", `${displayName(player)} ${definition?.label || field}`);
  });
}

function exportJson() {
  const blob = new Blob([JSON.stringify(state, null, 2)], { type: "application/json" });
  const url = URL.createObjectURL(blob);
  const link = document.createElement("a");
  link.href = url;
  link.download = `team-event-scoreboard-${new Date().toISOString().slice(0, 10)}.json`;
  document.body.appendChild(link);
  link.click();
  link.remove();
  URL.revokeObjectURL(url);
}

function exportCompetitionLog() {
  const log = buildCompetitionLog();
  const blob = new Blob(["\uFEFF", log], { type: "text/plain;charset=utf-8" });
  const url = URL.createObjectURL(blob);
  const link = document.createElement("a");
  const now = new Date();
  const date = formatFileDate(now);
  link.href = url;
  link.download = `multi-event-grand-prix-log-${date}.txt`;
  document.body.appendChild(link);
  link.click();
  link.remove();
  URL.revokeObjectURL(url);
}

function buildCompetitionLog() {
  const now = new Date();
  const standings = getOverallStandings();
  const teamTotals = getOverallTeamTotals(standings);
  const overallWinner = determineWinner(teamTotals.A, teamTotals.B);
  const lines = [];

  lines.push("8人頂上決戦！マルチ競技グランプリ 大会ログ");
  lines.push(`出力日時：${now.toLocaleString("ja-JP")}`);
  lines.push("");
  lines.push("============================================================");
  lines.push("参加者・チーム");
  lines.push("============================================================");
  ["A", "B"].forEach((team) => {
    const members = state.players.filter((player) => player.team === team).map((player) => displayName(player));
    lines.push(`${team}チーム：${members.join(" / ") || "参加者なし"}`);
  });

  lines.push("");
  lines.push("============================================================");
  lines.push("チーム総合結果");
  lines.push("============================================================");
  lines.push(`Aチーム：${formatScore(teamTotals.A)}点${overallWinner === "A" ? "（優勝）" : overallWinner === "draw" ? "（同点）" : ""}`);
  lines.push(`Bチーム：${formatScore(teamTotals.B)}点${overallWinner === "B" ? "（優勝）" : overallWinner === "draw" ? "（同点）" : ""}`);
  const wins = getEventWinCounts();
  lines.push(`競技勝利数：Aチーム ${wins.A}勝 / Bチーム ${wins.B}勝 / 引き分け ${wins.draw}`);

  lines.push("");
  lines.push("============================================================");
  lines.push("個人総合ランキング");
  lines.push("============================================================");
  standings.forEach((entry, index) => {
    const perEvent = EVENTS.map((event) => {
      const score = calculateEventScore(event.id, entry.player.id);
      return `${event.title}:${score === null ? "未入力" : `${formatScore(score)}点`}`;
    }).join(" / ");
    lines.push(`${index + 1}位 ${displayName(entry.player)}（${entry.player.team}） ${formatScore(entry.total)}点`);
    lines.push(`  ${perEvent}`);
  });

  EVENTS.forEach((event, index) => {
    lines.push("");
    lines.push("============================================================");
    lines.push(`${index + 1}. ${event.title}`);
    lines.push("============================================================");
    lines.push(...buildEventLog(event.id));
  });

  lines.push("");
  lines.push("============================================================");
  lines.push("ログ終了");
  lines.push("============================================================");
  return lines.join("\n");
}

function buildEventLog(eventId) {
  const lines = [];
  const totals = getEventTeamTotals(eventId);
  const complete = isEventComplete(eventId);
  const winner = determineWinner(totals.A, totals.B);
  lines.push(`進捗：${complete ? "入力完了" : eventProgressLabel(eventId)}`);
  lines.push(`チーム得点：A ${formatScore(totals.A)}点 / B ${formatScore(totals.B)}点 / ${complete ? winnerLabel(winner) : "入力途中"}`);
  lines.push("");

  if (eventId === "bowling") {
    state.players.forEach((player) => {
      const data = state.events.bowling.players[player.id];
      const score = calculateEventScore(eventId, player.id);
      lines.push(`${displayName(player)}（${player.team}） 1G:${logValue(data.g1)} / 2G:${logValue(data.g2)} / 3G:${logValue(data.g3)} / 合計:${logScore(score)}`);
    });
    return lines;
  }

  if (eventId === "pudding") {
    lines.push(`チーム状況：A ${puddingStatusLabel(state.events.pudding.teamStatus.A)} / B ${puddingStatusLabel(state.events.pudding.teamStatus.B)}`);
    state.players.forEach((player) => {
      const data = state.events.pudding.players[player.id];
      lines.push(`${displayName(player)}（${player.team}） 食べた量:${hasValue(data.grams) ? `${data.grams}g` : "未入力"} / 得点:${logScore(calculateEventScore(eventId, player.id))}`);
    });
    return lines;
  }

  if (eventId === "pokemon" || eventId === "smash") {
    const tournament = state.events[eventId].tournament;
    if (tournament.seeds.length !== 8) {
      lines.push("トーナメント：未作成");
      return lines;
    }
    lines.push("対戦結果：");
    getTournamentMatches(eventId).forEach((match) => {
      const participants = getMatchParticipants(eventId, match.id);
      const winnerId = tournament.winners[match.id] || null;
      const names = participants.map((id) => id ? displayName(getPlayer(id)) : "未確定");
      const winnerName = winnerId ? displayName(getPlayer(winnerId)) : "未入力";
      lines.push(`  ${match.label}：${names[0]} vs ${names[1]} → 勝者 ${winnerName}`);
    });
    lines.push("最終順位：");
    getTournamentPlacements(eventId).forEach((placement) => {
      lines.push(`  ${placement.label} ${placement.playerId ? displayName(getPlayer(placement.playerId)) : "未確定"} / ${formatScore(placement.score)}点`);
    });
    return lines;
  }

  if (eventId === "ito") {
    const completedRounds = getCompletedRoundIndexes("ito");
    lines.push(`集計済みラウンド：${completedRounds.length ? completedRounds.map((index) => `R${index + 1}`).join("・") : "なし"}`);
    completedRounds.forEach((roundIndex) => {
      lines.push(`R${roundIndex + 1}：`);
      state.players.forEach((player) => {
        const positionValue = state.events.ito.rounds[player.id][roundIndex];
        const votes = clamp(Math.trunc(toNumber(state.events.ito.blameVotes[player.id][roundIndex])), 0, 8);
        const baseScore = ITO_POSITION_SCORES[Number(positionValue)] ?? 0;
        const penalty = Math.min(votes * ITO_BLAME_PENALTY_PER_VOTE, ITO_BLAME_PENALTY_CAP);
        const score = calculateItoRoundScore(player.id, roundIndex);
        lines.push(`  ${displayName(player)}（${player.team}） ${itoPositionLabel(positionValue)} / 基本${baseScore}点 / 戦犯票${votes}票（-${penalty}点） / ${formatScore(score)}点`);
      });
    });
    const partial = getPartialRoundDescriptions("ito");
    if (partial.length) lines.push(`入力途中：${partial.join(" / ")}`);
    lines.push("個人累計：");
    state.players.forEach((player) => lines.push(`  ${displayName(player)}（${player.team}） ${logScore(calculateEventScore(eventId, player.id))}`));
    return lines;
  }

  if (eventId === "wordwolf") {
    const completedRounds = getCompletedRoundIndexes("wordwolf");
    lines.push(`集計済みラウンド：${completedRounds.length ? completedRounds.map((index) => `R${index + 1}`).join("・") : "なし"}`);
    completedRounds.forEach((roundIndex) => {
      lines.push(`R${roundIndex + 1}：`);
      state.players.forEach((player) => {
        const value = state.events.wordwolf.rounds[player.id][roundIndex];
        const option = WORDWOLF_OPTIONS.find((item) => item.value === value);
        lines.push(`  ${displayName(player)}（${player.team}） ${option?.label || "未入力"}`);
      });
    });
    const partial = getPartialRoundDescriptions("wordwolf");
    if (partial.length) lines.push(`入力途中：${partial.join(" / ")}`);
    lines.push("個人累計：");
    state.players.forEach((player) => lines.push(`  ${displayName(player)}（${player.team}） ${logScore(calculateEventScore(eventId, player.id))}`));
    return lines;
  }

  if (eventId === "futsal") {
    lines.push(`試合結果：${futsalResultLabel(state.events.futsal.result)}`);
    state.players.forEach((player) => {
      const data = state.events.futsal.players[player.id];
      lines.push(`${displayName(player)}（${player.team}） ゴール:${logValue(data.goals)} / アシスト:${logValue(data.assists)} / 貢献票:${logValue(data.votes)} / 得点:${logScore(calculateEventScore(eventId, player.id))}`);
    });
    return lines;
  }

  return lines;
}

function getOverallStandings() {
  return state.players.map((player) => {
    const scores = EVENTS.map((event) => calculateEventScore(event.id, player.id));
    return {
      player,
      total: scores.reduce((sum, score) => sum + (score ?? 0), 0),
      entered: scores.filter((score) => score !== null).length
    };
  }).sort((a, b) => b.total - a.total || b.entered - a.entered || displayName(a.player).localeCompare(displayName(b.player), "ja"));
}

function getOverallTeamTotals(standings = getOverallStandings()) {
  return standings.reduce((totals, entry) => {
    totals[entry.player.team] += entry.total;
    return totals;
  }, { A: 0, B: 0 });
}

function getEventWinCounts() {
  const wins = { A: 0, B: 0, draw: 0 };
  EVENTS.forEach((event) => {
    if (!isEventComplete(event.id)) return;
    const totals = getEventTeamTotals(event.id);
    wins[determineWinner(totals.A, totals.B)] += 1;
  });
  return wins;
}

function getPartialRoundDescriptions(eventId) {
  return Array.from({ length: ROUND_COUNT }, (_, index) => ({
    index,
    entered: getRoundEnteredCount(eventId, index)
  })).filter((round) => round.entered > 0 && round.entered < state.players.length)
    .map((round) => `R${round.index + 1} ${round.entered}/8人`);
}

function puddingStatusLabel(value) {
  return ({ first: "先に完食", complete: "後に完食", leftover: "残食・ギブアップ", "": "未選択" })[value] || "未選択";
}

function futsalResultLabel(value) {
  return ({ A: "Aチーム勝利", B: "Bチーム勝利", draw: "引き分け", "": "未選択" })[value] || "未選択";
}

function itoPositionLabel(value) {
  return ({ 0: "正しい位置から2つ以上", 1: "正しい位置から1つ隣", 2: "正しい位置" })[Number(value)] || "未入力";
}

function logValue(value) {
  return hasValue(value) ? String(value) : "未入力";
}

function logScore(value) {
  return value === null ? "未入力" : `${formatScore(value)}点`;
}

function formatFileDate(date) {
  const pad = (value) => String(value).padStart(2, "0");
  return `${date.getFullYear()}${pad(date.getMonth() + 1)}${pad(date.getDate())}-${pad(date.getHours())}${pad(date.getMinutes())}`;
}

function importJson(event) {
  const file = event.target.files?.[0];
  if (!file) return;
  const reader = new FileReader();
  reader.onload = () => {
    try {
      state = JSON.parse(String(reader.result));
      normalizeState();
      renderParticipants();
      renderEvents();
      saveState();
      updateAll();
      elements.resultsSection.hidden = true;
      alert("データを読み込みました。");
    } catch (error) {
      alert("JSONファイルを読み込めませんでした。");
      console.error(error);
    } finally {
      elements.importInput.value = "";
    }
  };
  reader.readAsText(file);
}

function resetAllData() {
  if (!confirm("参加者名を含むすべての入力内容を初期化しますか？")) return;
  state = createDefaultState();
  activeRounds.ito = 0;
  activeRounds.wordwolf = 0;
  localStorage.removeItem(STORAGE_KEY);
  renderParticipants();
  renderEvents();
  updateAll();
  elements.resultsSection.hidden = true;
  saveState();
}

function countTeams() {
  return state.players.reduce((counts, player) => {
    counts[player.team] += 1;
    return counts;
  }, { A: 0, B: 0 });
}

function getPlayer(playerId) {
  return state.players.find((player) => player.id === playerId) || null;
}

function displayName(player) {
  return player?.name?.trim() || "名前未入力";
}

function determineWinner(a, b) {
  if (a === b) return "draw";
  return a > b ? "A" : "B";
}

function winnerLabel(winner) {
  return winner === "draw" ? "引き分け" : `${winner}チーム勝利`;
}

function hasValue(value) {
  return value !== "" && value !== null && value !== undefined;
}

function hasRoundEntry(value) {
  return value !== "" && value !== null && value !== undefined;
}

function hasRoundValue(eventId, playerId, roundIndex) {
  return hasRoundEntry(state.events[eventId].rounds[playerId][roundIndex]);
}

function toNumber(value) {
  const number = Number(value);
  return Number.isFinite(number) ? number : 0;
}

function clamp(value, min, max) {
  return Math.min(max, Math.max(min, value));
}

function roundToOne(value) {
  return Math.round(value * 10) / 10;
}

function formatScore(value) {
  return Number.isInteger(value) ? String(value) : value.toFixed(1);
}

function shuffled(values) {
  const copy = [...values];
  for (let index = copy.length - 1; index > 0; index -= 1) {
    const target = Math.floor(Math.random() * (index + 1));
    [copy[index], copy[target]] = [copy[target], copy[index]];
  }
  return copy;
}

function escapeHtml(value) {
  return String(value)
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;")
    .replaceAll("'", "&#039;");
}
