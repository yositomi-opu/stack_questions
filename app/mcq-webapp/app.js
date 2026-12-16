const LANGS = ["en", "ja", "fr", "it", "de", "pt", "zh", "ko", "ru", "sv", "es"];
const SERVER_CONFIG = window.MCQ_WEBAPP_CONFIG || {};
const INITIAL_LOCALE = window.mcqI18n?.language
  || (["ja", "en"].includes(SERVER_CONFIG.locale) ? SERVER_CONFIG.locale : "ja");
const LANGUAGE_SETTINGS_STORAGE_KEY = "mcq-webapp.question-languages";
const DEFAULT_QUESTION_TEXTS = {
  ja: "次の恒星・惑星・衛星に関する主張について正しいものを __SELTYPE__。",
  en: "__SELTYPE__ correct statements about stars, planets, and satellites.",
};
const STACK_API_URL_STORAGE_KEY = "mcq-webapp.stack-api-url";
const INCLUDE_BASE_URL_STORAGE_KEY = "mcq-webapp.include-directory-url";
const DEFAULT_INCLUDE_BASE_URL = "https://yositomi-opu.github.io/stack_questions/";
const WEBAPP_BASE_URL = new URL("./", window.location.href);
const webappUrl = (path) => new URL(String(path).replace(/^\/+/, ""), WEBAPP_BASE_URL).toString();
const uiText = (text) => window.mcqI18n?.translate(text) || text;
const SAMPLE_ROWS = [
  { pattern: "01", truth: "C", feedback_by_truth: false, choice_ja: "太陽は恒星である", feedback_ja: "太陽は自ら光を放つ恒星です。", choice_en: "The Sun is a star", feedback_en: "The Sun is a star that emits its own light." },
  { pattern: "01", truth: "W", feedback_by_truth: false, choice_ja: "太陽は惑星である", feedback_ja: "太陽は自ら光を放つ恒星です。", choice_en: "The Sun is a planet", feedback_en: "The Sun is a star that emits its own light." },
  { pattern: "02", truth: "C", feedback_by_truth: false, choice_ja: "地球は惑星である", feedback_ja: "地球は太陽の周りを公転する惑星です。", choice_en: "Earth is a planet", feedback_en: "Earth is a planet that orbits the Sun." },
  { pattern: "02", truth: "W", feedback_by_truth: false, choice_ja: "地球は恒星である", feedback_ja: "地球は太陽の周りを公転する惑星です。", choice_en: "Earth is a star", feedback_en: "Earth is a planet that orbits the Sun." },
];

const state = {
  mode: "rb",
  rows: structuredClone(SAMPLE_ROWS),
  textVariables: [],
  referenceInfo: "",
  qvars: [],
  templates: { rb: "", cb: "" },
  translationsStale: false,
  questionTypes: Object.fromEntries(LANGS.map((lang) => [lang, "text"])),
  questionLanguageIndependent: false,
  libraryIncludes: {},
  libraryBaseUrl: SERVER_CONFIG.includeBaseUrl || DEFAULT_INCLUDE_BASE_URL,
  includeSource: null,
  includeFilename: "",
  xmlFilename: "",
  legacyQuestionInputs: {},
  casEvaluation: { status: "idle", stale: false, variables: [], expressions: {} },
};

if (!window.MCQ_HEADLESS) buildLanguageInputs();

const el = {
  questionId: document.querySelector("#questionId"),
  xmlFilename: document.querySelector("#xmlFilename"),
  modeRb: document.querySelector("#modeRb"),
  modeCb: document.querySelector("#modeCb"),
  noCorrectOption: document.querySelector("#noCorrectOption"),
  radioMultiplePrompt: document.querySelector("#radioMultiplePrompt"),
  noIdeaOption: document.querySelector("#noIdeaOption"),
  scoringMethodField: document.querySelector("#scoringMethodField"),
  // Legacy importers may assign this setting; v0.8 always uses CASText.
  castextTemplate: { get checked() { return true; }, set checked(_legacyValue) {} },
  scoringMethod: document.querySelector("#scoringMethod"),
  numOptions: document.querySelector("#numOptions"),
  numCorrect: document.querySelector("#numCorrect"),
  randomCorrect: document.querySelector("#randomCorrect"),
  correctCounts: document.querySelector("#correctCounts"),
  correctCountsRow: document.querySelector("#correctCountsRow"),
  requirePairs: document.querySelector("#requirePairs"),
  feedbackByTruth: document.querySelector("#feedbackByTruth"),
  feedbackByTruthRow: document.querySelector("#feedbackByTruthRow"),
  workspace: document.querySelector(".workspace"),
  dataFileButton: document.querySelector("#dataFileButton"),
  xmlFileButton: document.querySelector("#xmlFileButton"),
  dataFileInput: document.querySelector("#dataFileInput"),
  xmlFileInput: document.querySelector("#xmlFileInput"),
  referenceInfo: document.querySelector("#referenceInfo"),
  referenceInfoPanel: document.querySelector("#referenceInfoPanel"),
  textVariables: document.querySelector("#textVariables"),
  qvars: document.querySelector("#qvars"),
  parameters: document.querySelector("#parameters"),
  evaluateCasButton: document.querySelector("#evaluateCasButton"),
  casEvaluationStatus: document.querySelector("#casEvaluationStatus"),
  casDiagnosticsPanel: document.querySelector("#casDiagnosticsPanel"),
  casDiagnostics: document.querySelector("#casDiagnostics"),
  casDiagnosticSummary: document.querySelector("#casDiagnosticSummary"),
  casEvaluationSource: document.querySelector("#casEvaluationSource"),
  swapAllPairsButton: document.querySelector("#swapAllPairsButton"),
  casVariablesPanel: document.querySelector("#casVariablesPanel"),
  casVariableCount: document.querySelector("#casVariableCount"),
  casVariablesBody: document.querySelector("#casVariablesBody"),
  stackApiUrl: { value: "" },
  includeBaseUrl: document.querySelector("#includeBaseUrl"),
  includeUrlFilename: document.querySelector("#includeUrlFilename"),
  saveVariablesSeparately: document.querySelector("#saveVariablesSeparately"),
  rowsBody: document.querySelector("#rowsBody"),
  pairedEditor: document.querySelector("#pairedEditor"),
  fixedEditor: document.querySelector("#fixedEditor"),
  correctPatternsBody: document.querySelector("#correctPatternsBody"),
  wrongPatternsBody: document.querySelector("#wrongPatternsBody"),
  xmlOutput: document.querySelector("#xmlOutput"),
  statusLine: document.querySelector("#statusLine"),
  addRowButton: document.querySelector("#addRowButton"),
  addCorrectPatternButton: document.querySelector("#addCorrectPatternButton"),
  addWrongPatternButton: document.querySelector("#addWrongPatternButton"),
  saveCsvButton: document.querySelector("#saveCsvButton"),
  downloadButton: document.querySelector("#downloadButton"),
  copyCasButton: document.querySelector("#copyCasButton"),
  includeFilename: document.querySelector("#includeFilename"),
  downloadIncludeButton: document.querySelector("#downloadIncludeButton"),
  languageChoices: document.querySelector("#languageChoices"),
  baseLanguage: document.querySelector("#baseLanguage"),
  prepareTranslationButton: document.querySelector("#prepareTranslationButton"),
  translationTarget: document.querySelector("#translationTarget"),
  translationPanel: document.querySelector("#translationPanel"),
  translationJson: document.querySelector("#translationJson"),
  copyTranslationButton: document.querySelector("#copyTranslationButton"),
  translationFileInput: document.querySelector("#translationFileInput"),
  translationStatus: document.querySelector("#translationStatus"),
  choiceLanguageHeading: document.querySelector("#choiceLanguageHeading"),
  feedbackLanguageHeading: document.querySelector("#feedbackLanguageHeading"),
  languageChecks: Object.fromEntries(
    LANGS.map((lang) => [lang, document.querySelector(`#language${upperFirst(lang)}`)])
  ),
  questions: Object.fromEntries(
    LANGS.map((lang) => [lang, document.querySelector(`#question${upperFirst(lang)}`)])
  ),
  questionModes: Object.fromEntries(
    LANGS.map((lang) => [lang, document.querySelector(`#questionType${upperFirst(lang)}`)])
  ),
};

if (!window.MCQ_HEADLESS) window.MCQ_WEBAPP_READY = init();

async function init() {
  initLibraryBaseControls();
  bindEvents();
  el.stackApiUrl.value = SERVER_CONFIG.stackApiUrl
    || localStorage.getItem(STACK_API_URL_STORAGE_KEY)
    || "http://127.0.0.1:3080";
  try {
    el.includeBaseUrl.value = normalizedIncludeBaseUrl(
      localStorage.getItem(INCLUDE_BASE_URL_STORAGE_KEY)
        || new URL("001/", normalizedIncludeBaseUrl(SERVER_CONFIG.includeBaseUrl
          || localStorage.getItem("mcq-webapp.include-base-url") || DEFAULT_INCLUDE_BASE_URL)).href
    );
  } catch (_error) {
    el.includeBaseUrl.value = new URL("001/", DEFAULT_INCLUDE_BASE_URL).href;
    localStorage.removeItem(INCLUDE_BASE_URL_STORAGE_KEY);
  }
  populateBaseLanguage();
  // Startup uses the built-in sample, whose translations are only ja/en.
  restoreLanguageSettings(Object.keys(DEFAULT_QUESTION_TEXTS));
  updateQuestionLanguageVisibility();
  updateCorrectCountControls();
  renderRows();
  renderCasVariables();
  await loadTemplates();
  updateOutput();
}

function updateCorrectCountControls() {
  el.correctCountsRow.hidden = !el.randomCorrect.checked;
  el.numCorrect.disabled = el.randomCorrect.checked;
}

function setReferenceInfo(value, open = Boolean(value)) {
  state.referenceInfo = typeof value === "string" ? value : "";
  if (el.referenceInfo) el.referenceInfo.value = state.referenceInfo;
  if (el.referenceInfoPanel) el.referenceInfoPanel.open = open;
}

function bindEvents() {
  el.referenceInfo.addEventListener("input", () => {
    state.referenceInfo = el.referenceInfo.value;
    updateOutput();
  });
  document.querySelector("#addTextVariable").addEventListener("click", () => {
    state.textVariables.push({name: "", type: "list", items: [{}]});
    renderTextVariables();
    el.textVariables.lastElementChild.querySelector("input").focus();
    updateOutput();
  });
  document.querySelectorAll("[data-question-insert]").forEach(button => {
    button.addEventListener("click", () => insertQuestionPlaceholder(button.dataset.questionInsert));
  });
  document.querySelector("#clearAllButton").addEventListener("click", clearAllEntries);
  [el.noCorrectOption, el.noIdeaOption, el.scoringMethod].forEach((node) => node.addEventListener("change", () => { markCasEvaluationStale(); updateOutput(); }));
  el.swapAllPairsButton.addEventListener("click", () => swapPairedOptions());
  el.modeRb.addEventListener("change", () => { state.xmlFilename = ""; setMode("rb"); });
  el.modeCb.addEventListener("change", () => { state.xmlFilename = ""; setMode("cb"); });
  el.addRowButton.addEventListener("click", () => {
    const pattern = nextPattern();
    if (!pattern) return;
    const row = (truth) => ({
      pattern,
      truth,
      feedback_by_truth: el.feedbackByTruth.checked,
      [`choice_${baseLang()}`]: "",
      [`feedback_${baseLang()}`]: "",
    });
    state.rows.push(row("C"), row("W"));
    markTranslationsStale("正解・不正解1対の選択肢行が追加されました");
    markCasEvaluationStale();
    renderRows();
    updateOutput();
  });
  el.addCorrectPatternButton.addEventListener("click", () => addFixedPattern("C"));
  el.addWrongPatternButton.addEventListener("click", () => addFixedPattern("W"));
  el.dataFileInput.addEventListener("change", readSelectedFile);
  el.xmlFileInput.addEventListener("change", readSelectedXml);
  el.saveCsvButton.addEventListener("click", () => downloadCurrentCsv());
  el.downloadButton.addEventListener("click", () => downloadXml());
  el.copyCasButton.addEventListener("click", copyCasDebugCode);
  el.evaluateCasButton.addEventListener("click", evaluateCasLocally);
  el.includeBaseUrl.addEventListener("input", () => {
    if (state.includeSource) state.includeSource.autoUrl = true;
    localStorage.setItem(INCLUDE_BASE_URL_STORAGE_KEY, el.includeBaseUrl.value.trim());
    updateOutput();
  });
  el.includeBaseUrl.addEventListener("change", changeIncludeBaseUrl);
  el.includeFilename.addEventListener("change", () => {
    state.includeFilename = normalizeIncludeFilename(el.includeFilename.value);
    updateOutput();
    syncIncludeControls();
  });
  el.downloadIncludeButton.addEventListener("click", downloadIncludeFile);
  el.saveVariablesSeparately.addEventListener("change", changeIncludeMode);
  el.requirePairs.addEventListener("change", () => {
    if (el.requirePairs.checked) synchronizeSharedFeedback();
    updateBaseLanguageUi();
    renderRows();
    updateOutput();
  });
  el.feedbackByTruth.addEventListener("change", () => {
    setStatus(el.feedbackByTruth.checked
      ? "新しく追加するパターンは正解・不正解別フィードバックになります"
      : "新しく追加するパターンは共通フィードバックになります");
  });
  el.randomCorrect.addEventListener("change", () => {
    updateCorrectCountControls();
    updateOutput();
  });
  el.correctCounts.addEventListener("input", updateOutput);
  Object.values(el.languageChecks).forEach((node) => {
    node.addEventListener("change", () => {
      ensureOneLanguage(node);
      syncTranslationTarget();
      saveLanguageSettings();
      updateQuestionLanguageVisibility();
      markTranslationsStale("展開先言語が変更されました");
      updateOutput();
    });
  });
  document.querySelector("#selectAllLanguagesButton").addEventListener("click", selectAllLanguages);
  el.baseLanguage.addEventListener("change", changeBaseLanguage);
  el.prepareTranslationButton.addEventListener("click", prepareTranslationRequest);
  document.querySelector("#projectZipButton").addEventListener("click", downloadProjectZip);
  el.copyTranslationButton.addEventListener("click", copyTranslationRequest);
  document.querySelector("#translationFileButton").addEventListener("click", () => el.translationFileInput.click());
  el.translationFileInput.addEventListener("change", readTranslationFile);
  document.querySelector("#downloadTranslationRequestButton").addEventListener("click", downloadTranslationRequest);
  el.questionId.addEventListener("input", () => { state.xmlFilename = ""; updateOutput(); });
  el.radioMultiplePrompt.addEventListener("change", () => { state.xmlFilename = ""; markCasEvaluationStale(); updateOutput(); });
  el.xmlFilename.addEventListener("input", () => { state.xmlFilename = el.xmlFilename.value; });
  el.xmlFilename.addEventListener("change", () => { state.xmlFilename = normalizedXmlFilename(state.xmlFilename); syncXmlFilename(); });
  [el.numOptions, el.numCorrect].forEach((node) => {
    node.addEventListener("input", updateOutput);
  });
  Object.values(el.questions).forEach((node) => {
    node.addEventListener("input", () => {
      markTranslationsStale("基本言語の問題文が変更されました");
      updateOutput();
    });
  });
  Object.entries(el.questionModes).forEach(([lang, node]) => {
    node.addEventListener("change", () => changeQuestionValueType(lang, node.value));
  });
  el.parameters.addEventListener("input", () => {
    markCasEvaluationStale();
    updateOutput();
  });
  el.qvars.addEventListener("input", () => {
    state.qvars = [el.qvars.value];
    markCasEvaluationStale();
    updateOutput();
  });
}

function setCasEvaluationStatus(message, kind = "") {
  el.casEvaluationStatus.textContent = message;
  el.casEvaluationStatus.className = `cas-evaluation-status${kind ? ` ${kind}` : ""}`;
}

async function callStackApi(path, payload) {
  const response = await fetch(webappUrl(path), {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(payload),
  });
  const result = await response.json().catch(() => ({ error: "ローカルサーバーからJSON応答を取得できませんでした" }));
  if (!response.ok || !result.ok) throw new Error(result.error || `HTTP ${response.status}`);
  return result;
}

function markCasEvaluationStale() {
  if (state.casEvaluation.status === "idle") return;
  state.casEvaluation.stale = true;
  setCasEvaluationStatus("入力が変更されました。もう一度評価してください", "stale");
  updateCasEvaluationBadges();
}

function problemVariableNames() {
  const internal = /^(?:%__mcq|%__[CW](?:opt|msg)|%_MCQ)/;
  return [...new Set(
    splitMaximaStatements(stripMaximaComments(evaluationVariableCode()))
      .map(parseMaximaAssignment)
      .filter(Boolean)
      .map((item) => item.name)
      .filter((name) => !internal.test(name))
  )];
}

function choiceEvaluationId(index, lang = baseLang()) {
  return `choice:${index}:${lang}`;
}

function casChoiceExpressions() {
  return state.rows.flatMap((row, index) => {
    const languages = row.choice_language_independent ? [baseLang()] : activeLangs();
    return languages.flatMap((lang) => {
      const expression = String(row[`choice_${lang}`] || "").trim();
      if ((row[`choice_type_${lang}`] || "text") !== "cas" || !expression) return [];
      return [{ id: choiceEvaluationId(index, lang), expression }];
    });
  });
}

async function evaluateCasLocally() {
  const requestId = state.evaluationRequestId = (state.evaluationRequestId || 0) + 1;
  const expressions = casChoiceExpressions();
  const variableSource = evaluationVariableCode();
  el.casDiagnosticsPanel.hidden = true;
  el.casDiagnostics.textContent = "";
  el.casDiagnosticSummary.textContent = "";
  el.casEvaluationSource.dataset.source = variableSource;
  el.casEvaluationSource.textContent = variableSource.split("\n").map((line, index) => `${index + 1}: ${line}`).join("\n");
  el.evaluateCasButton.disabled = true;
  state.casEvaluation.status = "loading";
  state.casEvaluation.stale = false;
  el.casVariablesPanel.open = true;
  setCasEvaluationStatus(`Maximaで評価中（変数 ${problemVariableNames().length}件・CAS式 ${expressions.length}件）`);
  updateCasEvaluationBadges();
  try {
    const response = await fetch(webappUrl("/api/maxima/evaluate"), {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        variables: variableSource,
        managedLibraries: true,
        variableNames: problemVariableNames(),
        expressions,
      }),
    });
    const result = await response.json().catch(() => ({}));
    if (requestId !== state.evaluationRequestId) return;
    showCasDiagnostics(result);
    if (!response.ok) throw new Error(result.error || `評価APIエラー (${response.status})`);

    state.casEvaluation.status = result.ok ? "ready" : "error";
    state.casEvaluation.variables = Array.isArray(result.variables) ? result.variables : [];
    state.casEvaluation.expressions = Object.fromEntries(
      (Array.isArray(result.expressions) ? result.expressions : []).map((item) => [item.id, item])
    );
    state.casEvaluation.stale = false;
    const listErrors = validateCasListExpressionResults();
    if (listErrors.length) showCasDiagnostics({ diagnostics: [el.casDiagnostics.textContent, ...listErrors].filter(Boolean).join("\n") });
    renderCasVariables();
    updateCasEvaluationBadges();
    updateOptionLimit();

    const evaluated = Object.values(state.casEvaluation.expressions).filter((item) => item.ok).length;
    const failed = expressions.length - evaluated;
    if (!result.ok) {
      setCasEvaluationStatus(result.error || "問題変数を評価できませんでした", "error");
    } else if (failed || listErrors.length) {
      const parts = [`変数 ${state.casEvaluation.variables.length}件・CAS式 ${evaluated}件成功`];
      if (failed) parts.push(`${failed}件失敗`);
      parts.push(...listErrors);
      setCasEvaluationStatus(`評価完了：${parts.join("／")}`, "error");
    } else {
      setCasEvaluationStatus(`評価完了：変数 ${state.casEvaluation.variables.length}件・CAS式 ${evaluated}件`);
    }
    updateOutput();
  } catch (error) {
    if (requestId !== state.evaluationRequestId) return;
    if (!el.casDiagnostics.textContent) showCasDiagnostics({ error: error.message });
    state.casEvaluation.status = "error";
    state.casEvaluation.expressions = {};
    setCasEvaluationStatus(
      `${error.message}。この機能は python3 app/mcq-webapp/server.py で起動してください`,
      "error"
    );
    updateCasEvaluationBadges();
  } finally {
    if (requestId === state.evaluationRequestId) el.evaluateCasButton.disabled = false;
  }
}

// Conservative hints only: never alter or complete the user's Maxima code.
function inferMaximaError(source, log) {
  if (!/end of file|unexpected end|unterminated|incorrect syntax|parser:/i.test(log)) return [];
  const lines = source.split("\n");
  const hint = (message, line) => ({ message, line, excerpt: line ? (lines[line - 1] || "").trim() : "" });
  let line = 1, quoteLine = 0, escaped = false, last = "", lastLine = 0;
  const comments = [], brackets = [];
  for (let i = 0; i < source.length; i++) {
    const ch = source[i], next = source[i + 1];
    if (comments.length) {
      if (ch === "/" && next === "*") { comments.push(line); i++; }
      else if (ch === "*" && next === "/") { comments.pop(); i++; }
    } else if (quoteLine) {
      if (escaped) escaped = false;
      else if (ch === "\\") escaped = true;
      else if (ch === '"') { quoteLine = 0; last = ch; lastLine = line; }
    } else if (ch === "/" && next === "*") { comments.push(line); i++; }
    else if (ch === "\\") { last = next; lastLine = line; i++; }
    else if (ch === '"') { quoteLine = line; }
    else if (!/\s/.test(ch)) {
      last = ch; lastLine = line;
      if (ch === "(" || ch === "[") brackets.push({ch, line});
      else if (ch === ")" || ch === "]") {
        const open = brackets.pop();
        if (!open || (ch === ")" ? open.ch !== "(" : open.ch !== "["))
          return [hint("括弧の対応が合っていない可能性があります。丸括弧と角括弧を確認してください。", line)];
      }
    }
    if (ch === "\n") line++;
  }
  if (quoteLine) return [hint('文字列の閉じ引用符（"）が不足している可能性があります。', quoteLine)];
  if (comments.length) return [hint("コメントの終わり（*/）が不足している可能性があります。", comments[0])];
  if (brackets.length) return [hint("この行で開いた括弧が閉じられていない可能性があります。", brackets[brackets.length - 1].line)];
  if (/end of file|unexpected end/i.test(log) && last && ![";", "$"].includes(last))
    return [hint("文末の ; または $ が不足している可能性があります。式の末尾を確認してください。", lastLine)];
  return [hint("式が途中で終わっているか、区切り記号が不足している可能性があります。includeを使っている場合は読み込み先も確認してください。", null)];
}

function showCasDiagnostics(result) {
  const failures = (result.expressions || []).filter((item) => !item.ok)
    .map((item) => `${item.id}: ${item.error || "Error"}`);
  const log = [result.error, result.diagnostics, ...failures].filter(Boolean).join("\n\n");
  el.casDiagnostics.textContent = log;
  const source = el.casEvaluationSource?.dataset?.source || "";
  const hints = result.ok === true ? [] : inferMaximaError(source, log);
  const messages = hints.map((hint) => {
    const message = uiText(hint.message);
    return hint.line ? `${uiText("評価コードの行")} ${hint.line}: ${message}\n${hint.excerpt}` : message;
  });
  const qvars = log.match(/__MCQ_EVAL_\w+__QVARS_BEGIN([\s\S]*?)__MCQ_EVAL_\w+__QVARS_END/);
  const readable = (qvars ? qvars[1] : log).split("\n")
    .filter((line) => !line.includes("__MCQ_EVAL_")).join("\n").trim();
  if (el.casDiagnosticSummary) el.casDiagnosticSummary.textContent =
    [...messages, readable].filter(Boolean).join("\n\n");
  el.casDiagnosticsPanel.hidden = !log;
  el.casDiagnosticsPanel.open = Boolean(log);
}

function validateCasListExpressionResults() {
  const errors = [];
  state.rows.forEach((row, index) => {
    const languages = row.choice_language_independent ? [baseLang()] : activeLangs();
    const lengths = [];
    languages.forEach((lang) => {
      if (!row[`choice_list_expr_${lang}`]) return;
      const result = state.casEvaluation.expressions[choiceEvaluationId(index, lang)];
      if (!result?.ok) return;
      if (result.type !== "list") {
        errors.push(`行${index + 1} ${lang}: cas_listの評価結果がリストではありません`);
        return;
      }
      lengths.push([lang, Number(result.length || 0)]);
    });
    if (new Set(lengths.map(([, length]) => length)).size > 1) {
      errors.push(`行${index + 1}: 言語別cas_listのlengthが一致しません（${lengths.map(([lang, length]) => `${lang}:${length}`).join(", ")}）`);
    }
  });
  return errors;
}

function renderCasVariables() {
  if (window.MCQ_HEADLESS) return;
  el.casVariablesBody.replaceChildren();
  el.casVariableCount.textContent = String(state.casEvaluation.variables.length);
  if (!state.casEvaluation.variables.length) {
    const row = document.createElement("tr");
    const cell = document.createElement("td");
    cell.colSpan = 4;
    cell.textContent = "表示できる代入変数がありません";
    row.append(cell);
    el.casVariablesBody.append(row);
    return;
  }
  state.casEvaluation.variables.forEach((item) => {
    const row = document.createElement("tr");
    const values = item.ok
      ? [item.name, item.type || "", item.length ?? "—", item.value || ""]
      : [item.name, "エラー", "—", item.error || "評価できませんでした"];
    values.forEach((value) => {
      const cell = document.createElement("td");
      cell.textContent = String(value);
      cell.title = String(value);
      row.append(cell);
    });
    el.casVariablesBody.append(row);
  });
}

function casEvaluationBadge(ids, active = true) {
  const badge = document.createElement("span");
  badge.className = "cas-eval-badge";
  badge.dataset.evalIds = ids.join(",");
  badge.hidden = !active;
  updateCasEvaluationBadge(badge);
  return badge;
}

function updateCasEvaluationBadges() {
  document.querySelectorAll(".cas-eval-badge").forEach(updateCasEvaluationBadge);
}

function updateCasEvaluationBadge(badge) {
  badge.className = "cas-eval-badge";
  if (state.casEvaluation.status === "loading") {
    badge.textContent = "CAS評価中…";
    return;
  }
  if (state.casEvaluation.stale) {
    badge.textContent = "再評価が必要";
    badge.classList.add("stale");
    return;
  }
  const ids = String(badge.dataset.evalIds || "").split(",").filter(Boolean);
  const results = ids.map((id) => state.casEvaluation.expressions[id]).filter(Boolean);
  if (!results.length) {
    badge.textContent = "CAS未評価";
    return;
  }
  const failed = results.filter((item) => !item.ok);
  if (failed.length) {
    badge.textContent = `CAS評価エラー ${failed.length}件`;
    badge.title = failed.map((item) => item.error || "評価できませんでした").join("\n");
    badge.classList.add("error");
    return;
  }
  const lengths = results.map((item) => item.type === "list" ? item.length : 1);
  const total = lengths.reduce((sum, value) => sum + Number(value || 0), 0);
  badge.textContent = lengths.length === 1
    ? (results[0].type === "list" ? `length:${lengths[0]}` : `CAS値：1選択肢 (${results[0].type})`)
    : `length:${total}`;
  badge.title = results.map((item) => item.value || "").join("\n");
  badge.classList.add("ok");
}

function clamp(value, min, max) {
  return Math.min(Math.max(value, min), max);
}

function templatePatternLimits() {
  const key = el.castextTemplate?.checked ? "cbCas" : "cb";
  const source = state.templates?.[key] || state.templates?.[el.castextTemplate?.checked ? "rbCas" : "rb"] || "";
  const value = name => Number(source.match(new RegExp("%__mcq_max_" + name + "\\s*:\\s*(\\d+)\\s*;"))?.[1] || 0);
  return { C: value("cp"), W: value("wp") };
}

function patternLimit(truth = null) {
  const limits = templatePatternLimits();
  return !truth || el.requirePairs.checked ? Math.min(limits.C, limits.W) : limits[truth];
}

async function loadTemplates() {
  try {
    const [rb, cb, rbCas, cbCas] = await Promise.all([
      fetch("./templates/001.MCQ-rb.xml?v=20260920-template-source1").then(checkResponse).then((r) => r.text()),
      fetch("./templates/001.MCQ-cb.xml?v=20260920-template-source1").then(checkResponse).then((r) => r.text()),
      fetch("./templates/001.MCQ_cas-rb.xml?v=20260920-template-source1").then(checkResponse).then((r) => r.text()),
      fetch("./templates/001.MCQ_cas-cb.xml?v=20260920-template-source1").then(checkResponse).then((r) => r.text()),
    ]);
    state.templates = { rb, cb, rbCas, cbCas };
    renderRows();
    setStatus("テンプレート読込完了");
  } catch (error) {
    setStatus("アプリ内のXMLテンプレートを読み込めませんでした。ページを再読み込みしてください。", true);
    updateOutput();
  }
}

function checkResponse(response) {
  if (!response.ok) throw new Error(`HTTP ${response.status}`);
  return response;
}

function setMode(mode, update = true) {
  state.mode = mode;
  if (el.radioMultiplePrompt) el.radioMultiplePrompt.disabled = mode === "cb";
  el.modeRb.checked = mode === "rb";
  el.modeCb.checked = mode === "cb";
  if (el.scoringMethodField) el.scoringMethodField.hidden = mode !== "cb";
  if (el.scoringMethod) el.scoringMethod.disabled = mode !== "cb";
  if (update) updateOutput();
}

function insertQuestionPlaceholder(token) {
  if (!["__SELTYPE__", "__SELPROMPT__"].includes(token) && !/^\{@[A-Za-z]\w*(?:\[1\])?@\}$/.test(token)) return;
  const textarea = el.questions[baseLang()];
  // Textarea selection survives focus moving to the insertion menu.
  const start = textarea.selectionStart;
  const end = textarea.selectionEnd;
  textarea.setRangeText(token, start, end, "end");
  textarea.focus();
  textarea.dispatchEvent(new Event("input", { bubbles: true }));
}

function questionTextToCas(source) {
  if (/\[\[\s*\/?[a-z]/i.test(source)) throw new Error("CASTextのブロック構文は変換できません。{@式@} の埋め込みに対応しています");
  const parts = [];
  let start = 0;
  let math = false;
  let count = 0;
  const addText = (text) => {
    if (text.includes("@}")) throw new Error("{@ と @} の対応を確認してください");
    if (text) parts.push(maximaString(text));
    for (let k = 0; k < text.length - 1; k++) {
      if (text.charCodeAt(k) === 92 && "()[]".includes(text[k + 1])) {
        math = "([".includes(text[k + 1]);
        k++;
      }
    }
  };
  while (start < source.length) {
    const open = source.indexOf("{@", start);
    if (open < 0) { addText(source.slice(start)); break; }
    addText(source.slice(start, open));
    const rest = source.slice(open + 2);
    const end = maskMaximaCommentsAndStrings(rest).indexOf("@}");
    if (end < 0) throw new Error("{@ と @} の対応を確認してください");
    const expression = rest.slice(0, end).trim();
    if (!stripMaximaComments(expression).trim() || maskMaximaCommentsAndStrings(expression).includes("{@")) {
      throw new Error("{@式@} の中に有効な式を入力してください");
    }
    const argument = /^[%\w]+$/.test(expression) ? expression : `(${expression})`;
    parts.push(`stack_disp(${argument}, "${math ? "" : "i"}")`);
    count++;
    start = open + 2 + end + 2;
  }
  if (!count) throw new Error("変換する {@式@} がありません");
  return `sconcat(${parts.join(", ")})`;
}

function convertQuestionToCas() {
  const lang = baseLang();
  if (state.questionTypes[lang] === "cas") {
    setStatus("すでにCAS式です。文字列形式の問題文を変換してください", true);
    return;
  }
  try {
    const converted = questionTextToCas(el.questions[lang].value);
    el.questions[lang].value = converted;
    state.questionTypes[lang] = "cas";
    el.questionModes[lang].value = "cas";
    el.questions[lang].closest(".question-language-field")?.classList.add("cas");
    markTranslationsStale("問題文の入力形式が変更されました");
    updateOutput();
    setStatus("問題文をCAS式に変換しました");
    window.mcqNotice?.("問題文をCAS式に変換しました");
  } catch (error) {
    setStatus(error.message, true);
  }
}

function buildLanguageInputs() {
  const choices = document.querySelector("#languageChoices");
  const fields = document.querySelector("#questionTextFields");
  LANGS.forEach((lang) => {
    const label = document.createElement("label");
    label.className = "language-choice";
    const checkbox = document.createElement("input");
    checkbox.id = `language${upperFirst(lang)}`;
    checkbox.type = "checkbox";
    checkbox.value = lang;
    checkbox.checked = lang === INITIAL_LOCALE;
    label.append(checkbox, document.createTextNode(lang));
    choices.append(label);

    const field = document.createElement("div");
    field.className = "question-language-field";
    field.dataset.lang = lang;
    field.hidden = lang !== INITIAL_LOCALE;
    const fieldLabel = document.createElement("label");
    fieldLabel.htmlFor = `question${upperFirst(lang)}`;
    fieldLabel.textContent = lang;

    const mode = valueTypeSelect("text");
    const casttextOption = document.createElement("option");
    casttextOption.value = "castext";
    casttextOption.textContent = "CASText";
    mode.append(casttextOption);
    mode.id = `questionType${upperFirst(lang)}`;
    const textarea = document.createElement("textarea");
    textarea.id = `question${upperFirst(lang)}`;
    textarea.rows = 4;
    if (DEFAULT_QUESTION_TEXTS[lang]) textarea.value = DEFAULT_QUESTION_TEXTS[lang];
    fieldLabel.dataset.questionControlLang = lang;
    mode.dataset.questionControlLang = lang;
    fieldLabel.hidden = mode.hidden = lang !== INITIAL_LOCALE;
    document.querySelector("#questionLanguageLabels").append(fieldLabel);
    document.querySelector("#questionTypeControls").append(mode);
    field.append(textarea);
    fields.append(field);
  });
}

function choiceValueType(row, lang = baseLang()) {
  if (!row || (row[`choice_type_${lang}`] || "text") !== "cas") return "text";
  return row[`choice_list_expr_${lang}`] && (!el.castextTemplate.checked || literalChoiceElements(row[`choice_${lang}`]) !== null) ? "cas_list" : "cas";
}

function valueTypeSelect(value = "text", allowList = false) {
  const select = document.createElement("select");
  select.className = "value-type-select";
  select.innerHTML = '<option value="text">文字列</option><option value="cas">CAS式</option>'
    + (allowList ? '<option value="cas_list">リスト</option>' : "");
  select.value = allowList && value === "cas_list" ? "cas_list" : (value === "cas" ? "cas" : "text");
  return select;
}

function populateBaseLanguage() {
  LANGS.forEach((lang) => {
    const option = document.createElement("option");
    option.value = lang;
    option.textContent = lang;
    option.selected = lang === INITIAL_LOCALE;
    el.baseLanguage.append(option);
  });
  updateBaseLanguageUi();
}

function restoreLanguageSettings(availableLanguages = LANGS) {
  try {
    const saved = JSON.parse(localStorage.getItem(LANGUAGE_SETTINGS_STORAGE_KEY));
    if (!saved || !LANGS.includes(saved.baseLanguage) || !Array.isArray(saved.languages)) return;
    const base = availableLanguages.includes(saved.baseLanguage) ? saved.baseLanguage : INITIAL_LOCALE;
    el.baseLanguage.value = base;
    LANGS.forEach((lang) => {
      el.languageChecks[lang].checked = lang === base
        || (availableLanguages.includes(lang) && saved.languages.includes(lang));
    });
    updateBaseLanguageUi();
  } catch (_error) { /* Use defaults if storage is unavailable or invalid. */ }
}

function saveLanguageSettings() {
  try {
    localStorage.setItem(LANGUAGE_SETTINGS_STORAGE_KEY, JSON.stringify({
      baseLanguage: baseLang(), languages: activeLangs(),
    }));
  } catch (_error) { /* Keep editing available even when storage is blocked. */ }
}

function baseLang() {
  return el.baseLanguage.value || INITIAL_LOCALE;
}

function selectAllLanguages() {
  const allSelected = LANGS.every(lang => el.languageChecks[lang].checked);
  LANGS.forEach(lang => { el.languageChecks[lang].checked = !allSelected || lang === baseLang(); });
  saveLanguageSettings();
  updateQuestionLanguageVisibility();
  markTranslationsStale("展開先言語が変更されました");
  updateOutput();
}

function changeBaseLanguage() {
  el.languageChecks[baseLang()].checked = true;
  saveLanguageSettings();
  updateBaseLanguageUi();
  updateQuestionLanguageVisibility();
  markCasEvaluationStale();
  renderRows();
  markTranslationsStale("基本言語が変更されました");
  updateOutput();
}

function updateBaseLanguageUi() {
  syncTranslationTarget();
  const lang = baseLang();
  LANGS.forEach((code) => {
    el.languageChecks[code].disabled = code === lang;
    if (code === lang) el.languageChecks[code].checked = true;
  });
  el.choiceLanguageHeading.textContent = `選択肢 ${lang}`;
  el.feedbackLanguageHeading.textContent = el.requirePairs.checked
    ? `フィードバック ${lang}`
    : `FB ${lang}`;
  document.querySelectorAll(".language-choice").forEach((label) => {
    label.classList.toggle("base-language", label.querySelector("input")?.value === lang);
  });
}

function activeLangs() {
  return LANGS.filter((lang) => el.languageChecks[lang].checked);
}

function ensureOneLanguage(changed) {
  if (changed.value === baseLang() && !changed.checked) {
    changed.checked = true;
    setStatus("基本言語は展開対象から外せません", true);
    return;
  }
  if (activeLangs().length) return;
  changed.checked = true;
  setStatus("少なくとも1言語を選択してください", true);
}

function readTextVariables(value) {
  if (!Array.isArray(value) || !value.every(v =>
    typeof v?.name === "string" && ["string", "list"].includes(v.type)
    && Array.isArray(v.items) && v.items.length && (v.type === "list" || v.items.length === 1)
    && v.items.every(item => item && typeof item === "object" && !Array.isArray(item)
      && Object.entries(item).every(([lang, text]) => LANGS.includes(lang) && typeof text === "string")))) {
    throw new Error(uiText("問題文用変数の形式が不正です"));
  }
  return structuredClone(value);
}

function checkTextVariables(langs) {
  if (!state.textVariables?.length) return;
  const names = new Set(["qtext", "true", "false", "ans1", "ta1"]);
  const code = maskMaximaCommentsAndStrings([el.parameters.value, el.qvars.value].join("\n"));
  for (const {name, items} of state.textVariables) {
    if (!/^[A-Za-z][A-Za-z0-9_]*$/.test(name) || names.has(name)
        || /^(?:opt|msg)\d+[CW](?:_\d+)?$/.test(name)
        || new RegExp("(?:^|[^%\\w])" + name + "\\s*(?:\\([^;]*?\\)\\s*)?:").test(code)) {
      throw new Error(uiText("問題文用変数名が不正または重複しています") + ": " + name);
    }
    names.add(name);
    items.forEach((item, i) => {
      for (const lang of langs) {
        if (!item[lang]?.trim()) throw new Error(uiText("翻訳が不足しています") + ": " + name + "[" + (i+1) + "] " + lang);
      }
    });
  }
}

function textVariableLines() {
  if (!state.textVariables?.length) return [];
  checkTextVariables(activeLangs());
  return ["/* MCQ_TEXT_VARIABLES_BEGIN */", ...state.textVariables.map(({name, type, items}) => {
    const entries = activeLangs().map(lang => {
      const strings = items.map(item => maximaString(item[lang]));
      const value = type === "list" ? "[" + strings.join(", ") + "]" : strings[0];
      return '["' + lang + '", ' + value + ']';
    });
    return name + ":%__mcq_lang(" + maximaAssociation(entries) + ", %_STACK_LANG);";
  }), "/* MCQ_TEXT_VARIABLES_END */"];
}

function textVariableRows() {
  return (state.textVariables || []).flatMap(({name, items}) => items.map((item, i) => ({
    id: "var_" + name + "_" + (i+1), choice_type: "text", choice: item[baseLang()] || "",
    feedback_type: "text", feedback: null
  })));
}

function renderTextVariables() {
  const panel = el.textVariables;
  if (!panel || window.MCQ_HEADLESS) return;
  panel.replaceChildren();
  const lang = baseLang();
  const refresh = () => { renderTextVariables(); updateOutput(); };
  state.textVariables.forEach((variable, index) => {
    const box = document.createElement("div");
    box.className = "text-variable";
    const header = document.createElement("div");
    header.className = "text-variable-header";
    const name = document.createElement("input");
    name.value = variable.name;
    name.oninput = () => { variable.name = name.value.trim(); updateOutput(); };

    const length = document.createElement("input");
    length.type = "number";
    length.min = "1";
    length.max = String(Math.max(1000, variable.items.length));
    length.value = String(variable.items.length);
    // Imported scalar variables keep their original CASText reference and XML type.
    length.disabled = variable.type === "string";

    const remove = document.createElement("button");
    remove.type = "button";
    remove.textContent = "×";
    remove.setAttribute("aria-label", "変数を削除");
    remove.onclick = () => {
      if (!window.confirm(uiText("全言語からこの変数を削除しますか？"))) return;
      state.textVariables.splice(index, 1);
      refresh();
      (panel.children[index]?.querySelector("input") || document.querySelector("#addTextVariable")).focus();
    };

    const field = (label, control) => {
      const wrapper = document.createElement("label");
      const caption = document.createElement("span");
      caption.textContent = label;
      wrapper.append(caption, control);
      return wrapper;
    };
    header.append(field("変数名", name), field("長さ", length), remove);
    const items = document.createElement("div");
    items.className = "text-variable-items";
    const renderItems = () => {
      items.replaceChildren(...variable.items.map((item, i) => {
        const text = document.createElement("textarea");
        text.rows = 1;
        text.value = item[lang] || "";
        text.oninput = () => { item[lang] = text.value; updateOutput(); };
        return field(String(i + 1), text);
      }));
    };
    length.onchange = () => {
      const count = length.valueAsNumber;
      const previousCount = variable.items.length;
      if (!Number.isInteger(count) || !length.validity.valid
          || (count < previousCount && !window.confirm(uiText("末尾の項目を全言語から削除しますか？")))) {
        length.value = String(previousCount);
        return;
      }
      if (count === previousCount) return;
      if (count < previousCount) variable.items.length = count;
      else variable.items.push(...Array.from({length: count - previousCount}, () => ({})));
      renderItems();
      updateOutput();
    };
    renderItems();
    box.append(header, items);
    panel.append(box);
  });
}

function updateQuestionLanguageVisibility() {
  renderTextVariables();
  document.querySelectorAll("[data-question-control-lang]").forEach(control => {
    control.hidden = control.dataset.questionControlLang !== baseLang();
  });
  document.querySelectorAll(".question-language-field").forEach((field) => {
    field.hidden = field.dataset.lang !== baseLang();
  });
}

function renderRows() {
  normalizeChoiceCasttext();
  normalizeFeedbackCasttext();
  updateBaseLanguageUi();
  updateOptionLimit();
  const paired = el.requirePairs.checked;
  el.feedbackByTruthRow.hidden = !paired;
  el.feedbackByTruth.disabled = !paired;
  el.pairedEditor.hidden = !paired;
  el.fixedEditor.hidden = paired;
  el.addRowButton.hidden = !paired;
  el.swapAllPairsButton.hidden = !paired;
  el.swapAllPairsButton.disabled = !state.rows.length;
  if (!paired) {
    renderFixedGroups("C", el.correctPatternsBody);
    renderFixedGroups("W", el.wrongPatternsBody);
    return;
  }
  el.rowsBody.replaceChildren();
  state.rows.forEach((row, index) => {
    const tr = document.createElement("tr");
    tr.append(
      cell(pairedPatternEditor(row, index)),
      cell(truthSelect(row, index)),
      cell(typedTextareaInput(row, index, "choice")),
      cell(feedbackTextarea(row, index)),
      (patternRowsFor(row).find(r => normalizeTruth(r.truth) === "C") || patternRowsFor(row)[0]) === row
        ? cell(removeButton(index)) : document.createElement("td")
    );
    el.rowsBody.append(tr);
  });
}

function pairedPatternEditor(row, index) {
  const editor = document.createElement("div");
  editor.className = "typed-editor";
  editor.append(patternNumberSelect(patternRowsFor(row), patternLimit()));
  editor.append(candidateNumber(row, patternRowsFor(row).filter(item => item.truth === row.truth)));
  if (patternRowsFor(row)[0] === row) {
    const button = document.createElement("button");
    button.type = "button";
    button.className = "ghost pair-swap-button";
    button.textContent = "正不\n入替";
    button.title = "正解と不正解を入れかえます";
    button.setAttribute("aria-label", "正解と不正解を入れかえます");
    button.addEventListener("click", () => swapPairedOptions(row.pattern));
    editor.append(button);
  }
  return editor;
}

function swapPairedOptions(pattern = null) {
  if (!el.requirePairs.checked) return;
  if (state.casEvaluation.status === "loading") {
    setStatus("評価中です。完了後に入れ替えてください");
    return;
  }
  const selected = pattern === null ? state.rows : patternRowsFor(pattern);
  const patterns = [...new Set(selected.map((row) => String(row.pattern || "").trim() || "01"))];
  patterns.forEach((key) => {
    const group = patternRowsFor(key);
    const correct = group.filter((row) => normalizeTruth(row.truth) === "C");
    const wrong = group.filter((row) => normalizeTruth(row.truth) === "W");
    // Exchange complete contents, including all languages and CAS/list flags.
    // Keep C/W positions for equal-sized pairs; resize each side for unequal groups.
    const queues = {
      C: wrong.map((row) => ({ ...row, truth: "C" })),
      W: correct.map((row) => ({ ...row, truth: "W" })),
    };
    const replacements = correct.length === wrong.length
      ? group.map((row) => queues[normalizeTruth(row.truth)].shift())
      : normalizeTruth(group[0].truth) === "C" ? [...queues.C, ...queues.W] : [...queues.W, ...queues.C];
    let index = 0;
    state.rows.forEach((row, position) => {
      if (group.includes(row)) state.rows[position] = replacements[index++];
    });
  });
  // Row-indexed evaluation results belong to the old arrangement.
  state.casEvaluation = { status: "idle", stale: false, variables: [], expressions: {} };
  setCasEvaluationStatus("正解・不正解を入れ替えました。必要に応じて再評価してください", "stale");
  renderCasVariables();
  renderRows();
  updateOutput();
}

function updateOptionLimit() {
  if (el.requirePairs.checked) { el.numOptions.max = String(Math.max(1, groupPatterns().length)); return; }
  const lang = baseLang();
  const pendingList = state.rows.some((row, index) => {
    if (!String(row[`choice_${lang}`] || "").trim()
      || !row[`choice_list_expr_${lang}`]) return false;
    const result = state.casEvaluation.expressions[choiceEvaluationId(index, lang)];
    return state.casEvaluation.stale || !result?.ok || result.type !== "list";
  });
  if (pendingList) {
    // An unevaluated list is not an upper bound on the available choices.
    el.numOptions.removeAttribute("max");
    return;
  }
  const patterns = groupPatterns();
  const capacity = el.requirePairs.checked
    ? patterns.reduce((total, pattern) =>
      total + Math.max(patternChoiceCapacity(pattern, "C"), patternChoiceCapacity(pattern, "W")), 0)
    : patterns.reduce((total, pattern) =>
      total + patternChoiceCapacity(pattern, "C") + patternChoiceCapacity(pattern, "W"), 0);
  const maximum = Math.max(1, capacity);
  el.numOptions.max = String(maximum);
  // Preserve imported/user settings even when invalid; generation reports
  // insufficient candidates instead of silently changing the question.
}

function evaluatedChoiceCapacity(row, lang = baseLang()) {
  if (!String(row[`choice_${lang}`] || "").trim()) return 0;
  if ((row[`choice_type_${lang}`] || "text") !== "cas" || !row[`choice_list_expr_${lang}`]) return 1;
  if (!state.casEvaluation.stale) {
    const index = state.rows.indexOf(row);
    const result = state.casEvaluation.expressions[choiceEvaluationId(index, lang)];
    if (result?.ok && result.type === "list") return Number(result.length || 0);
  }
  // Until Maxima has evaluated a CAS expression, count it conservatively as one.
  return 1;
}

function patternChoiceCapacity(pattern, truth) {
  return pattern[truth].reduce((total, row) => total + evaluatedChoiceCapacity(row), 0);
}

function renderFixedGroups(truth, target) {
  target.replaceChildren();
  fixedGroups(truth).forEach(group => {
    group.rows.forEach((row, candidateIndex) => {
      const tr = document.createElement("tr");
      const pattern = document.createElement("div");
      pattern.className = "candidate-pattern";
      if (!candidateIndex) pattern.append(fixedPatternInput(group));
      pattern.append(candidateNumber(row, group.rows));
      tr.append(cell(pattern), cell(typedTextareaInput(row, state.rows.indexOf(row), "choice")));
      if (!candidateIndex) {
        const feedback = cell(fixedFeedbackTextarea(group));
        feedback.rowSpan = group.rows.length;
        const remove = cell(removeFixedGroupButton(group));
        remove.rowSpan = group.rows.length;
        tr.append(feedback, remove);
      }
      target.append(tr);
    });
  });
}

function candidateNumber(row, rows) {
  const label = document.createElement("span");
  label.className = "candidate-number";
  label.textContent = String(row.candidate_id || rows.indexOf(row) + 1).padStart(2, "0");
  label.title = uiText("枝番（同じパターンの候補）");
  return label;
}

function addPatternCandidate(row) {
  const rows = state.rows.filter(item => item.pattern === row.pattern && item.truth === row.truth);
  ensureCandidateIds();
  let next = Math.max(rows.length, ...rows.map(item => Number(item.candidate_id) || 0)) + 1;
  const added = {...row, candidate_id: String(next), choice_verbatim: false};
  for (const lang of LANGS) {
    added[`choice_${lang}`] = "";
    added[`choice_type_${lang}`] = "text";
    added[`choice_list_expr_${lang}`] = false;
    added[`feedback_${lang}`] = "";
  }
  state.rows.splice(state.rows.indexOf(rows[rows.length - 1]) + 1, 0, added);
  markCasEvaluationStale();
  markTranslationsStale("基本言語の選択肢が変更されました");
  renderRows();
  updateOutput();
}

function candidateHelp(text) {
  const help = document.createElement("button");
  help.type = "button";
  help.className = "question-text-help-button candidate-help";
  help.textContent = "?";
  help.title = uiText(text);
  help.setAttribute("aria-label", uiText(text));
  return help;
}

function compactCandidatesForSave() {
  let changed = false;
  for (const truth of ["C", "W"]) for (const group of fixedGroups(truth)) {
    const kept = group.rows.filter(row => LANGS.some(lang => String(row[`choice_${lang}`] || "").trim()));
    if (kept.length === group.rows.length) continue;
    changed = true;
    // Feedback belongs to the pattern, not to the candidate which happened to hold it.
    if (kept.length) for (const lang of LANGS) {
      const source = group.rows.find(row => String(row[`feedback_${lang}`] || "").trim());
      if (source && !kept.some(row => String(row[`feedback_${lang}`] || "").trim())) {
        for (const key of [`feedback_${lang}`, `feedback_type_${lang}`, "feedback_language_independent", "feedback_verbatim", "feedback_by_truth"])
          if (source[key] !== undefined) kept[0][key] = source[key];
      }
    }
    state.rows = state.rows.filter(row => !group.rows.includes(row) || kept.includes(row));
    kept.forEach((row, index) => { row.candidate_id = String(index + 1); });
  }
  if (changed) {
    resetDerivedResults();
    markTranslationsStale("空の候補を削除し枝番を詰めました。翻訳依頼は作り直してください");
    renderRows();
    updateOutput();
  }
  return changed;
}

function fixedGroups(truth) {
  const groups = new Map();
  state.rows
    .filter((row) => normalizeTruth(row.truth) === truth)
    .forEach((row) => {
      const pattern = String(row.pattern || "").trim() || "01";
      if (!groups.has(pattern)) groups.set(pattern, { pattern, truth, rows: [] });
      groups.get(pattern).rows.push(row);
    });
  return [...groups.values()].sort((a, b) =>
    Number(a.pattern) - Number(b.pattern) || a.pattern.localeCompare(b.pattern)
  );
}

function patternNumberSelect(rows, maximum) {
  const select = document.createElement("select");
  select.className = "pattern-number-select";
  select.setAttribute("aria-label", uiText("パターン番号"));
  for (let n = 1; n <= maximum; n++) {
    const option = document.createElement("option");
    option.value = String(n).padStart(2, "0");
    option.textContent = String(n);
    select.append(option);
  }
  const current = String(Number(rows[0].pattern)).padStart(2, "0");
  if (!(Number(current) >= 1 && Number(current) <= maximum)) {
    const option = document.createElement("option");
    option.value = current;
    option.textContent = rows[0].pattern;
    option.disabled = true;
    select.append(option);
  }
  select.value = current;
  select.title = uiText("使用中の番号を選ぶと、パターン番号を入れ替えます。");
  select.addEventListener("change", () => {
    renumberPattern(rows, select.value);
    markTranslationsStale("選択肢パターンが変更されました");
    markCasEvaluationStale();
    renderRows();
    updateOutput();
  });
  return select;
}

// Renumber complete groups without silently merging their candidates/feedback.
function renumberPattern(rows, target) {
  const previous = rows[0].pattern;
  const moved = new Set(rows);
  const truths = new Set(rows.map(row => normalizeTruth(row.truth)));
  state.rows.forEach(row => {
    if (!moved.has(row) && Number(row.pattern) === Number(target)
        && (el.requirePairs.checked || truths.has(normalizeTruth(row.truth)))) {
      row.pattern = previous;
    }
  });
  rows.forEach(row => { row.pattern = target; });
}

function fixedPatternInput(group) {
  return patternNumberSelect(group.rows, patternLimit(group.truth));
}

function casExpressionToEditorText(expression) {
  const code = String(expression).trim().replace(/[;$]\s*$/, "");
  if (!code) return "";
  const literal = restoreEditorLiteral(code);
  if (literal !== null) return literal.replace(/\{@([\s\S]*?)@\}/g, (block, body) => {
    const wrapper = body.trim().match(/^(tex1|tex2)\s*\(([\s\S]*)\)$/);
    if (!wrapper || !casttextKnownWrapper(wrapper[1])) return block;
    try {
      const args = casttextExpressionParts(wrapper[2]);
      return args.length === 1 && args[0] ? `{@${args[0]}@}` : block;
    } catch { return block; }
  });
  const call = code.match(/^(sconcat|tex1|tex2|tex2L|stack_disp)\s*\(([\s\S]*)\)$/);
  if (!call || !casttextKnownWrapper(call[1])) return null;
  try { casttextExpressionParts(call[2]); } catch { return null; }
  return legacyQuestionCasttext(code, true);
}

// Convert the whole group first, so a failure never leaves half-converted rows.
function changeRowValueType(rows, field, lang, type) {
  const converted = [];
  for (const row of rows) {
    let value = row[`${field}_${lang}`] || "";
    if (type === "text" && row[`${field}_type_${lang}`] === "cas" && value.trim()) {
      value = row[`${field}_list_expr_${lang}`] ? null : casExpressionToEditorText(value);
      if (value === null) {
        window.mcqNotice?.(uiText("この式は文字列へ安全に変換できません。元の式と入力形式を保持しました。"));
        return false;
      }
      converted.push([row, value]);
    }
  }
  converted.forEach(([row, value]) => { row[`${field}_${lang}`] = value; });
  rows.forEach(row => {
    row[`${field}_verbatim`] = type !== "text";
    if(type!=="text") {
      const variants=activeLangs().filter(other=>other!==lang).map(other=>String(row[`${field}_${other}`]||"").trim()).filter(Boolean);
      if(!variants.length || variants.every(value=>value===String(row[`${field}_${lang}`]||"").trim()))row[`${field}_language_independent`]=true;
      else window.mcqNotice?.(uiText("旧CAS式の言語情報を保持しました。自動翻訳の対象外です"));
    }
    row[`${field}_type_${lang}`] = type === "text" ? "text" : "cas";
    if (field === "choice") row[`choice_list_expr_${lang}`] = type === "cas_list"
      || (type === "cas" && el.castextTemplate.checked && (knownChoiceList(row[`choice_${lang}`])
        || (row[`choice_list_expr_${lang}`] && literalChoiceElements(row[`choice_${lang}`]) === null)));
  });
  if (converted.length && !el.castextTemplate.checked) {
    el.castextTemplate.checked = true;
    window.mcqNotice?.(uiText("CASText版を有効にしました。フィードバックも確認し、必要に応じてCASText形式に変換してください。"));
  }
  return true;
}

function fixedChoicesTextarea(group) {
  const typeKey = `choice_type_${baseLang()}`;
  const editor = document.createElement("div");
  editor.className = "typed-editor";
  const sourceRow = group.rows.find((row) => row[typeKey]) || group.rows[0];
  const mode = valueTypeSelect(choiceValueType(sourceRow, baseLang()), true);
  const textarea = document.createElement("textarea");
  const badge = casEvaluationBadge(
    group.rows.map((row) => choiceEvaluationId(state.rows.indexOf(row))),
    mode.value !== "text"
  );
  const independent = languageIndependentToggle(group.rows, () => {
    copyLanguageIndependentChoices(group.rows);
    markTranslationsStale("選択肢の言語依存設定が変更されました");
    updateOutput();
  });
  textarea.rows = Math.max(3, group.rows.length);
  textarea.value = group.rows.map((row) => row[`choice_${baseLang()}`] || "").join("\n");
  textarea.addEventListener("input", () => {
    setFixedGroupChoices(group, textarea.value.split(/\r?\n/));
    badge.dataset.evalIds = group.rows.map((row) => choiceEvaluationId(state.rows.indexOf(row))).join(",");
    markCasEvaluationStale();
    updateOptionLimit();
    updateOutput();
  });
  mode.addEventListener("change", () => {
    if (!changeRowValueType(group.rows, "choice", baseLang(), mode.value)) { mode.value = choiceValueType(sourceRow, baseLang()); return; }
    textarea.value = group.rows.map(row => row[`choice_${baseLang()}`] || "").join("\n");
    editor.classList.toggle("cas", mode.value !== "text");
    badge.hidden = mode.value === "text";
    markCasEvaluationStale();
    markTranslationsStale("選択肢の入力形式が変更されました");
    updateOutput();
    renderRows();
  });
  editor.classList.toggle("cas", mode.value !== "text");
  const controls = document.createElement("div");
  controls.className = "choice-type-controls";
  controls.append(independent, badge, mode);
  editor.append(controls, textarea);
  return editor;
}

function languageIndependentToggle(rows, onChange, field = "choice") {
  const property = `${field}_language_independent`;
  const label = document.createElement("label");
  label.className = "language-independent-toggle";
  if (field === "feedback") label.title = "このチェックをオンにすると多言語展開されません";
  const input = document.createElement("input");
  input.type = "checkbox";
  input.checked = rows.length > 0 && rows.every((row) => row[property]);
  input.addEventListener("change", () => {
    rows.forEach((row) => { row[property] = input.checked; });
    onChange?.(input.checked);
  });
  label.append(input, document.createTextNode("言語非依存"));
  return label;
}

function copyLanguageIndependentChoices(rows) {
  const source = baseLang();
  activeLangs().filter((lang) => lang !== source).forEach((lang) => {
    rows.forEach((row) => {
      row[`choice_${lang}`] = row[`choice_${source}`] || "";
      row[`choice_type_${lang}`] = row[`choice_type_${source}`] || "text";
      row[`choice_list_expr_${lang}`] = Boolean(row[`choice_list_expr_${source}`]);
    });
  });
}

function copyLanguageIndependentFeedback(rows) {
  const source = baseLang();
  activeLangs().filter((lang) => lang !== source).forEach((lang) => {
    rows.forEach((row) => {
      row[`feedback_${lang}`] = row[`feedback_${source}`] || "";
      row[`feedback_type_${lang}`] = row[`feedback_type_${source}`] || "text";
    });
  });
}

function setFixedGroupChoices(group, values) {
  const choiceKey = `choice_${baseLang()}`;
  const choiceTypeKey = `choice_type_${baseLang()}`;
  const feedbackKey = `feedback_${baseLang()}`;
  const feedbackTypeKey = `feedback_type_${baseLang()}`;
  const feedback = group.rows.find((row) => String(row[feedbackKey] || "").trim())?.[feedbackKey] || "";
  const choiceType = group.rows.find((row) => row[choiceTypeKey])?.[choiceTypeKey] || "text";
  const choiceListExpression = group.rows.some((row) => row[`choice_list_expr_${baseLang()}`]);
  const feedbackType = group.rows.find((row) => row[feedbackTypeKey])?.[feedbackTypeKey] || "text";
  values.forEach((value, index) => {
    if (!group.rows[index]) {
      const row = {
        pattern: group.pattern,
        truth: group.truth,
        choice_language_independent: group.rows.every((item) => item.choice_language_independent),
        [choiceKey]: "",
        [choiceTypeKey]: choiceType,
        [`choice_list_expr_${baseLang()}`]: choiceListExpression,
      };
      state.rows.push(row);
      group.rows.push(row);
    }
    group.rows[index][choiceKey] = value;
  });
  group.rows.slice(values.length).forEach((row) => {
    state.rows.splice(state.rows.indexOf(row), 1);
  });
  group.rows.length = values.length;
  group.rows.forEach((row) => {
    row[feedbackKey] = "";
  });
  if (group.rows[0]) group.rows[0][feedbackKey] = feedback;
  group.rows.forEach((row) => { row[feedbackTypeKey] = feedbackType; });
  if (group.rows.every((row) => row.choice_language_independent)) copyLanguageIndependentChoices(group.rows);
  markTranslationsStale("基本言語の選択肢が変更されました");
}

// Literal candidate lists have an editable text form. Opaque list expressions
// retain their source and internal list marker, independently of the UI label.
function literalChoiceElements(expression) {
  const code = String(expression || "").trim().replace(/[;$]\s*$/, "");
  if (!code.startsWith("[") || !code.endsWith("]")) return null;
  try {
    const items = casttextExpressionParts(code.slice(1, -1));
    return items.length === 1 && !items[0] ? [] : items;
  } catch { return null; }
}

function knownChoiceList(expression, seen = new Set()) {
  const code = String(expression || "").trim().replace(/[;$]\s*$/, "");
  if (literalChoiceElements(code) !== null || /^makelist\s*\(/.test(code)) return true;
  if (!/^[%A-Za-z_][%A-Za-z0-9_]*$/.test(code) || seen.has(code)) return false;
  seen.add(code);
  const definition = splitMaximaStatements(stripMaximaComments(el.qvars.value || ""))
    .map(parseMaximaAssignment).filter(item => item?.name === code).at(-1);
  return definition ? knownChoiceList(definition.expression, seen) : false;
}

// Only constant builder bodies are rewritten: moving loop variables into
// CASText compilation can change their evaluation scope.
function constantChoiceText(expression) {
  const text = casttextSourceString(expression.trim());
  if (text !== null) return text;
  const call = expression.match(/^sconcat\s*\(([\s\S]*)\)$/);
  if (!call) return null;
  try {
    const values = casttextExpressionParts(call[1]).map(constantChoiceText);
    return values.every(value => value !== null) ? values.join("") : null;
  } catch { return null; }
}

function convertConstantChoiceBuilder(expression) {
  const call = String(expression).trim().match(/^makelist\s*\(([\s\S]*)\)[;$]?$/);
  if (!call) return expression;
  try {
    const args = casttextExpressionParts(call[1]);
    if (args.length < 2) return expression;
    const text = constantChoiceText(args[0]);
    if (text === null) return expression;
    return `makelist(${casttextLiteral(text)}, ${args.slice(1).join(", ")})`;
  } catch { return expression; }
}

function normalizeChoiceCasttext(rows = state.rows) {
  if (!el.castextTemplate.checked) return;
  for (const row of rows) for (const lang of LANGS) {
    if (row.choice_verbatim || row[`choice_type_${lang}`] !== "cas") continue;
    const value = row[`choice_${lang}`] || "";
    const items = literalChoiceElements(value);
    if (items !== null) {
      // An arbitrary mathematical element becomes a single CASText insertion.
      // Dynamic castext calls cannot be unwrapped, so retain the complete list.
      const texts = items.map(item => casExpressionToEditorText(item)
        ?? (/^castext\s*\(/.test(item) ? null : `{@${item}@}`));
      if (texts.every(text => text !== null)) row[`choice_${lang}`] = `[${texts.map(maximaString).join(", ")}]`;
      row[`choice_list_expr_${lang}`] = true;
      continue;
    }
    const text = casExpressionToEditorText(value);
    if (text !== null && value.trim()) {
      row[`choice_${lang}`] = text;
      row[`choice_type_${lang}`] = "text";
      row[`choice_list_expr_${lang}`] = false;
    } else if (knownChoiceList(value)) {
      row[`choice_${lang}`] = convertConstantChoiceBuilder(value);
      row[`choice_list_expr_${lang}`] = true;
    }
  }
}

function compileLiteralChoiceList(expression) {
  const items = literalChoiceElements(expression);
  if (items === null || !items.some(item => casttextSourceString(item) !== null)) return expression;
  return `[${items.map(item => {
    const text = casttextSourceString(item);
    return text === null ? item : casttextLiteral(text);
  }).join(", ")}]`;
}

// Static CASText feedback is edited as its source text; dynamic CAS stays CAS.
function normalizeFeedbackCasttext(rows = state.rows) {
  if (!el.castextTemplate.checked) return;
  for (const row of rows) for (const lang of LANGS) {
    if (row.feedback_verbatim || row[`feedback_type_${lang}`] !== "cas") continue;
    const code = String(row[`feedback_${lang}`] || "").trim().replace(/[;$]\s*$/, "");
    const text = casExpressionToEditorText(code);
    if (text === null) continue;
    row[`feedback_${lang}`] = text;
    row[`feedback_type_${lang}`] = "text";
  }
}

function feedbackValueTypeSelect(value) {
  return valueTypeSelect(value);
}

function fixedFeedbackTextarea(group) {
  const feedbackKey = `feedback_${baseLang()}`;
  const typeKey = `feedback_type_${baseLang()}`;
  const editor = document.createElement("div");
  editor.className = "typed-editor";
  const sourceRow = group.rows.find(row => String(row[feedbackKey] || "").trim()) || group.rows[0];
  const mode = feedbackValueTypeSelect(sourceRow?.[typeKey] || "text");
  const textarea = document.createElement("textarea");
  textarea.rows = 3;
  textarea.value = group.rows.find((row) => String(row[feedbackKey] || "").trim())?.[feedbackKey] || "";
  textarea.addEventListener("input", () => {
    group.rows.forEach((row) => {
      row[feedbackKey] = "";
    });
    if (group.rows[0]) group.rows[0][feedbackKey] = textarea.value;
    markTranslationsStale("基本言語のフィードバックが変更されました");
    updateOutput();
  });
  mode.addEventListener("change", () => {
    if (!changeRowValueType(group.rows, "feedback", baseLang(), mode.value)) { mode.value = sourceRow?.[typeKey] || "text"; return; }
    textarea.value = group.rows.find(row => String(row[feedbackKey] || "").trim())?.[feedbackKey] || "";
    editor.classList.toggle("cas", mode.value === "cas");
    markTranslationsStale("フィードバックの入力形式が変更されました");
    updateOutput();
    renderRows();
  });
  editor.classList.toggle("cas", mode.value === "cas");
  const independent = languageIndependentToggle(group.rows, () => {
    copyLanguageIndependentFeedback(group.rows);
    markTranslationsStale("フィードバックの言語依存設定が変更されました");
    updateOutput();
  }, "feedback");
  const controls = document.createElement("div");
  controls.className = "choice-type-controls";
  controls.append(independent, mode);
  editor.append(controls, textarea);
  return editor;
}

function removeFixedGroupButton(group) {
  const button = document.createElement("button");
  button.type = "button";
  button.className = "remove-row";
  button.textContent = "×";
  button.title = "パターンを削除";
  button.addEventListener("click", () => {
    state.rows = state.rows.filter((row) => !group.rows.includes(row));
    markCasEvaluationStale();
    markTranslationsStale("選択肢パターンが削除されました");
    renderRows();
    updateOutput();
  });
  return button;
}

function addFixedPattern(truth) {
  const pattern = nextPattern(truth);
  if (!pattern) return;
  state.rows.push({
    pattern,
    truth,
    feedback_by_truth: true,
    [`choice_${baseLang()}`]: "",
    [`feedback_${baseLang()}`]: "",
  });
  markCasEvaluationStale();
  markTranslationsStale("選択肢パターンが追加されました");
  renderRows();
  updateOutput();
}

function cell(child) {
  const td = document.createElement("td");
  td.append(child);
  return td;
}

function truthSelect(row, index) {
  const select = document.createElement("select");
  select.innerHTML = '<option value="C">正解</option><option value="W">不正解</option>';
  select.value = normalizeTruth(row.truth);
  select.addEventListener("change", () => {
    state.rows[index].truth = select.value;
    markTranslationsStale("選択肢の正解・不正解が変更されました");
    renderRows();
    updateOutput();
  });
  return select;
}

function textInput(row, index, key, fallback = "") {
  const input = document.createElement("input");
  input.value = row[key] ?? fallback;
  input.addEventListener("input", () => {
    state.rows[index][key] = input.value;
    if (key === "pattern") updateOptionLimit();
    updateOutput();
  });
  if (key === "pattern") input.addEventListener("blur", renderRows);
  return input;
}

function textareaInput(row, index, key) {
  const textarea = document.createElement("textarea");
  textarea.rows = 2;
  textarea.value = row[key] ?? "";
  textarea.addEventListener("input", () => {
    state.rows[index][key] = textarea.value;
    if (key.startsWith("choice_")) {
      markCasEvaluationStale();
      updateOptionLimit();
    }
    markTranslationsStale("基本言語の選択肢が変更されました");
    updateOutput();
  });
  return textarea;
}

function typedTextareaInput(row, index, field) {
  const lang = baseLang();
  const editor = document.createElement("div");
  editor.className = "typed-editor";
  const modeKey = `${field}_type_${lang}`;
  const mode = valueTypeSelect(choiceValueType(row, lang), true);
  const textarea = textareaInput(row, index, `${field}_${lang}`);
  const badge = casEvaluationBadge([choiceEvaluationId(index, lang)], mode.value !== "text");
  mode.addEventListener("change", () => {
    if (!changeRowValueType([state.rows[index]], field, lang, mode.value)) { mode.value = choiceValueType(row, lang); return; }
    textarea.value = state.rows[index][`${field}_${lang}`] || "";
    editor.classList.toggle("cas", mode.value !== "text");
    badge.hidden = mode.value === "text";
    markCasEvaluationStale();
    markTranslationsStale("選択肢の入力形式が変更されました");
    updateOutput();
    renderRows();
  });
  editor.classList.toggle("cas", mode.value !== "text");
  const controls = document.createElement("div");
  controls.className = "choice-type-controls";
  if (field === "choice") {
    const groupRows = state.rows.filter((candidate) =>
      String(candidate.pattern || "").trim() === String(row.pattern || "").trim()
      && normalizeTruth(candidate.truth) === normalizeTruth(row.truth)
    );
    controls.append(languageIndependentToggle(groupRows, () => {
      copyLanguageIndependentChoices(groupRows);
      markTranslationsStale("選択肢の言語依存設定が変更されました");
      renderRows();
      updateOutput();
    }));
  }
  const add = document.createElement("button");
  add.type = "button";
  add.className = "ghost candidate-add";
  add.textContent = uiText("枝番追加");
  add.addEventListener("click", () => addPatternCandidate(row));
  controls.append(badge, add, candidateHelp("多言語化する候補は枝番追加で個別に入力します。各枝番は同じパターンのリスト要素です。問題変数で作ったリストも指定できますが、その中身は自動翻訳できないため、言語依存の選択肢には非推奨です。"), mode,
    candidateHelp("文字列：STACKのCASText本文を入力します。CAS式：互換用の式を入力します。リスト：問題変数で定義したリスト変数やリスト式を指定します。各要素はCASTextとし、必要な言語処理は問題変数側で行ってください。"));
  editor.append(controls, textarea);
  return editor;
}

function feedbackTextarea(row, index) {
  const feedbackKey = `feedback_${baseLang()}`;
  const typeKey = `feedback_type_${baseLang()}`;
  const editor = document.createElement("div");
  editor.className = "typed-editor";
  const textarea = document.createElement("textarea");
  const key = feedbackGroupKey(row);
  const firstIndex = state.rows.findIndex((candidate) => feedbackGroupKey(candidate) === key);
  const groupRows = state.rows.filter((candidate) => feedbackGroupKey(candidate) === key);
  textarea.rows = 2;
  textarea.value = groupRows.find((candidate) => String(candidate[feedbackKey] || "").trim())?.[feedbackKey] || "";
  textarea.dataset.feedbackGroup = key;
  textarea.disabled = false;
  textarea.title = uiText("同じパターンのフィードバックに反映します。");
  textarea.addEventListener("input", () => {
    groupRows.forEach((candidate) => {
      candidate[feedbackKey] = textarea.value;
    });
    mirrorFeedbackEditors(key, textarea.value);
    markTranslationsStale("基本言語のフィードバックが変更されました");
    updateOutput();
  });
  const sourceWithType = groupRows.find(candidate => String(candidate[feedbackKey] || "").trim()) || groupRows[0];
  const mode = feedbackValueTypeSelect(sourceWithType?.[typeKey] || "text");
  mode.dataset.feedbackGroup = key;
  mode.disabled = textarea.disabled;
  mode.addEventListener("change", () => {
    if (!changeRowValueType(groupRows, "feedback", baseLang(), mode.value)) { mode.value = sourceWithType?.[typeKey] || "text"; return; }
    textarea.value = groupRows.find(candidate => String(candidate[feedbackKey] || "").trim())?.[feedbackKey] || "";
    mirrorFeedbackEditors(key, textarea.value, mode.value);
    editor.classList.toggle("cas", mode.value === "cas");
    markTranslationsStale("フィードバックの入力形式が変更されました");
    updateOutput();
    renderRows();
  });
  editor.classList.toggle("cas", mode.value === "cas");
  const patternToggle = feedbackModeToggle(row, index);
  const controls = document.createElement("div");
  controls.className = "choice-type-controls feedback-controls";
  if (index === firstIndex) {
    controls.append(languageIndependentToggle(groupRows, () => {
      copyLanguageIndependentFeedback(groupRows);
      markTranslationsStale("フィードバックの言語依存設定が変更されました");
      updateOutput();
    }, "feedback"));
  }
  if (patternToggle) controls.append(patternToggle);
  controls.append(mode);
  editor.append(controls, textarea);
  return editor;
}

function feedbackGroupKey(row) {
  const pattern = String(row.pattern || "").trim() || "01";
  return el.requirePairs.checked && !patternFeedbackSeparate(row)
    ? pattern
    : `${pattern}:${normalizeTruth(row.truth)}`;
}

function feedbackLanguageIndependent(row) {
  const key = feedbackGroupKey(row);
  return state.rows.some((candidate) =>
    feedbackGroupKey(candidate) === key && candidate.feedback_language_independent === true
  );
}

function patternRowsFor(rowOrPattern) {
  const pattern = String(typeof rowOrPattern === "object" ? rowOrPattern.pattern : rowOrPattern).trim() || "01";
  return state.rows.filter((row) => (String(row.pattern || "").trim() || "01") === pattern);
}

function patternFeedbackSeparate(rowOrPattern) {
  if (!el.requirePairs.checked) return true;
  return patternRowsFor(rowOrPattern).some((row) => row.feedback_by_truth === true);
}

function feedbackModeToggle(row, index) {
  if (!el.requirePairs.checked) return null;
  const patternRows = patternRowsFor(row);
  const firstIndex = Math.min(...patternRows.map((candidate) => state.rows.indexOf(candidate)));
  if (index !== firstIndex) return null;
  const label = document.createElement("label");
  label.className = "feedback-mode-toggle";
  const input = document.createElement("input");
  input.type = "checkbox";
  input.checked = patternFeedbackSeparate(row);
  input.addEventListener("change", () => {
    if (!setPatternFeedbackMode(row.pattern, input.checked)) {
      input.checked = true;
      return;
    }
    markTranslationsStale("フィードバックの共有設定が変更されました");
    renderRows();
    updateOutput();
  });
  label.title = "このチェックをオンにすると正解・不正解個別にフィードバックを設定できます";
  label.append(input, document.createTextNode("正解・不正解別"));
  return label;
}

function setPatternFeedbackMode(pattern, separate) {
  const rows = patternRowsFor(pattern);
  if (!rows.length) return true;
  if (!separate) {
    for (const lang of LANGS) {
      const valueKey = `feedback_${lang}`;
      const typeKey = `feedback_type_${lang}`;
      const sourceFor = (truth) => rows.find((row) =>
        normalizeTruth(row.truth) === truth && String(row[valueKey] || "").trim()
      );
      const correct = sourceFor("C");
      const wrong = sourceFor("W");
      if (correct && wrong && (
        String(correct[valueKey]) !== String(wrong[valueKey])
        || (correct[typeKey] || "text") !== (wrong[typeKey] || "text")
        || Boolean(correct.feedback_language_independent) !== Boolean(wrong.feedback_language_independent)
      )) {
        setStatus(`パターン ${pattern} のCとWでフィードバックが異なるため、共通化できません`, false, true);
        return false;
      }
    }
  }
  rows.forEach((row) => { row.feedback_by_truth = separate; });
  if (!separate) synchronizeSharedFeedback([String(pattern)]);
  return true;
}

function mirrorFeedbackEditors(groupKey, value, type) {
  el.rowsBody.querySelectorAll("textarea[data-feedback-group]").forEach((node) => {
    if (node.dataset.feedbackGroup === groupKey && value !== undefined) node.value = value;
  });
  el.rowsBody.querySelectorAll("select[data-feedback-group]").forEach((node) => {
    if (node.dataset.feedbackGroup !== groupKey || type === undefined) return;
    node.value = type;
    node.closest(".typed-editor")?.classList.toggle("cas", type === "cas");
  });
}

function synchronizeSharedFeedback(patternFilter = null) {
  const selected = patternFilter ? new Set(patternFilter.map(String)) : null;
  const groups = new Map();
  state.rows.forEach((row) => {
    const pattern = String(row.pattern || "").trim() || "01";
    if ((selected && !selected.has(pattern)) || patternFeedbackSeparate(pattern)) return;
    if (!groups.has(pattern)) groups.set(pattern, []);
    groups.get(pattern).push(row);
  });
  groups.forEach((rows) => {
    LANGS.forEach((lang) => {
      const valueKey = `feedback_${lang}`;
      const typeKey = `feedback_type_${lang}`;
      const source = rows.find((row) => String(row[valueKey] || "").trim()) || rows[0];
      const value = String(source?.[valueKey] || "");
      const type = source?.[typeKey] || "text";
      const independent = Boolean(source?.feedback_language_independent);
      rows.forEach((row) => {
        row[valueKey] = value;
        row[typeKey] = type;
        row.feedback_language_independent = independent;
      });
    });
  });
}

function feedbackModeConfigValue() {
  const patterns = [...new Set(state.rows.map((row) => String(row.pattern || "").trim() || "01"))];
  if (!patterns.length) return el.feedbackByTruth.checked ? "true" : "false";
  const separateCount = patterns.filter((pattern) => patternFeedbackSeparate(pattern)).length;
  if (separateCount === 0) return "false";
  if (separateCount === patterns.length) return "true";
  return "mixed";
}

function hasTruthSpecificFeedback(rows = state.rows) {
  const patterns = new Map();
  rows.forEach((row) => {
    const pattern = String(row.pattern || "").trim() || "01";
    if (!patterns.has(pattern)) patterns.set(pattern, { C: [], W: [] });
    patterns.get(pattern)[normalizeTruth(row.truth)].push(row);
  });
  return [...patterns.values()].some((pattern) => patternHasTruthSpecificFeedback(pattern));
}

function patternHasTruthSpecificFeedback(pattern) {
  return LANGS.some((lang) => {
    const valueKey = `feedback_${lang}`;
    const typeKey = `feedback_type_${lang}`;
    const typedValue = (truth) => {
      const source = pattern[truth].find((row) => String(row[valueKey] || "").trim());
      return {
        value: String(source?.[valueKey] || ""),
        type: source?.[typeKey] || "text",
      };
    };
    const correct = typedValue("C");
    const wrong = typedValue("W");
    return (correct.value || wrong.value)
      && (correct.value !== wrong.value || correct.type !== wrong.type);
  });
}

function assignFeedbackModesFromValues(rows = state.rows) {
  const patterns = new Map();
  rows.forEach((row) => {
    const pattern = String(row.pattern || "").trim() || "01";
    if (!patterns.has(pattern)) patterns.set(pattern, { C: [], W: [] });
    patterns.get(pattern)[normalizeTruth(row.truth)].push(row);
  });
  patterns.forEach((group) => {
    const separate = patternHasTruthSpecificFeedback(group);
    [...group.C, ...group.W].forEach((row) => { row.feedback_by_truth = separate; });
  });
}

function removeButton(index) {
  const button = document.createElement("button");
  button.type = "button";
  button.className = "remove-row";
  button.textContent = "×";
  button.title = "削除";
  button.addEventListener("click", () => {
    if (el.requirePairs.checked) {
      const group = patternRowsFor(state.rows[index]);
      state.rows = state.rows.filter(row => !group.includes(row));
    } else {
      state.rows.splice(index, 1);
    }
    markCasEvaluationStale();
    markTranslationsStale("選択肢行が削除されました");
    renderRows();
    updateOutput();
  });
  return button;
}

// Shared library selections are authoring settings, not Maxima conditionals.
function libraryCatalog() {
  return [
    ["genmatrix_lib", "行列生成", "指定した行列式を持つ行列や正則行列の生成、行列比較。random_matrix_det_list、random_invertible_matrix、distMatなど。"],
    ["trans_mat", "基本変形", "基本行列と掃き出し操作。elementary_matrix_rowadd・swap・mult、sweepout、SweepCijなど。"],
    ["rref_lib", "階段行列・核", "階段行列の生成・判定と簡約化、核の基底。randechelon、echelonp、redeche、nullspace2など。"],
    ["polynomial_disp", "多項式表示", "多項式の昇順・降順表示、変数順を指定した一次式や行列成分の表示。display_polynomialなど。"],
    ["texput_W", "太字・数集合", "Wa〜Wz（Wlを除く）とWzrの太字表示、WR・WC・WQ・WZ・WN・WK・WHの黒板太字表示を設定します。"],
    ["linalg_misc", "その他", "基底の判定、整数ベクトル化、外積、転倒数など。check_basis_colspace、integer_vector、cross_product、inversion_numberなど。"],
    ["ky_linear_algebra", "旧一括版", "互換用に6つのライブラリをまとめて読み込みます。通常は必要な分割版だけを選んでください。"],
  ];
}

function defaultLibraryUrl(id) {
  return new URL(`${id}.mac`, normalizedIncludeBaseUrl(state.libraryBaseUrl || SERVER_CONFIG.includeBaseUrl || DEFAULT_INCLUDE_BASE_URL)).href;
}

function libraryIdFromUrl(value) {
  try {
    const url = new URL(value);
    if (!["http:", "https:"].includes(url.protocol)) return "";
    const file = decodeURIComponent(url.pathname.split("/").pop());
    return libraryCatalog().find(([id]) => file === `${id}.mac` || file === `${id}.txt`)?.[0] || "";
  } catch { return ""; }
}

function parseLibraryConfig(value) {
  const data = typeof value === "string" ? JSON.parse(value) : value;
  if (!data || typeof data !== "object" || Array.isArray(data)) throw new Error(uiText("ライブラリ設定が不正です"));
  const result = {};
  for (const [id, url] of Object.entries(data)) {
    if (typeof url !== "string" || libraryIdFromUrl(url) !== id || /["\\\r\n]/.test(url)) throw new Error(uiText("ライブラリ設定が不正です"));
    result[id] = url;
  }
  return result;
}

// Match whole top-level calls only; comments, strings and conditional calls stay intact.
function libraryIncludeRanges(code) {
  const result = [];
  for (let start = 0; start < code.length;) {
    const end = scanMaximaStatementEnd(code, start);
    const statement = code.slice(start, end);
    const match = stripMaximaComments(statement).trim().match(/^stack_include\s*\(\s*"([^"\\\r\n]+)"\s*\)\s*[;$]?$/);
    const id = match && libraryIdFromUrl(match[1]);
    if (id) {
      const offset = maskMaximaCommentsAndStrings(statement).indexOf("stack_include");
      result.push({id, url:match[1], start:start+offset, end});
    }
    start = end;
  }
  return result;
}

function manualLibraryIncludes() {
  return [...libraryIncludeRanges(el.parameters.value || ""), ...libraryIncludeRanges(el.qvars.value || "")];
}

function effectiveLibraryIncludes() {
  return {...(state.libraryIncludes || {}), ...Object.fromEntries(manualLibraryIncludes().map(item => [item.id, item.url]))};
}

function libraryIncludeLines() {
  const manual = new Set(manualLibraryIncludes().map(item => item.id));
  return libraryCatalog().filter(([id]) => state.libraryIncludes?.[id] && !manual.has(id))
    .map(([id]) => `stack_include("${state.libraryIncludes[id]}");`);
}

function removeLibraryCalls(code, id = null) {
  for (const item of libraryIncludeRanges(code).reverse()) {
    if (!id || item.id === id) code = code.slice(0,item.start) + code.slice(item.end);
  }
  return code;
}

function templateWithLibraryIncludes(template) {
  return template.replace(/(<questionvariables>\s*<text><!\[CDATA\[)([\s\S]*?)(\]\]><\/text>)/,
    (_all, open, code, close) => open + libraryIncludeLines().join("\n") + "\n" + removeLibraryCalls(code) + close);
}

function setLibraryIncluded(id, checked) {
  if (!libraryCatalog().some(item => item[0] === id)) return;
  state.libraryIncludes ||= {};
  if (checked) {
    // Selecting individual modules replaces the legacy bundle, and vice versa.
    const replaced = libraryCatalog().map(item => item[0]).filter(other => other !== id && (id === "ky_linear_algebra" || other === "ky_linear_algebra"));
    for (const other of replaced) {
      delete state.libraryIncludes[other];
      el.qvars.value = removeLibraryCalls(el.qvars.value, other).trim();
      el.parameters.value = removeLibraryCalls(el.parameters.value, other).trim();
    }
    state.qvars = [el.qvars.value];
    if (manualLibraryIncludes().some(item => item.id === id)) delete state.libraryIncludes[id];
    else state.libraryIncludes[id] = state.libraryIncludes[id] || defaultLibraryUrl(id);
  }
  else {
    delete state.libraryIncludes[id];
    el.qvars.value = removeLibraryCalls(el.qvars.value, id).trim();
    el.parameters.value = removeLibraryCalls(el.parameters.value, id).trim();
    state.qvars = [el.qvars.value];
  }
  markCasEvaluationStale();
  updateOutput();
}

function initLibraryBaseControls() {
  const settings = window.AuthoringSettings;
  const button = document.getElementById("changeLibraryBase");
  if (!settings || !button) return;
  try { state.libraryBaseUrl = settings.normalize(localStorage.getItem("mcq-webapp.library-base-url") || state.libraryBaseUrl); } catch {}
  button.onclick = () => settings.chooseBase({
    current: state.libraryBaseUrl,
    language: () => window.mcqI18n?.language || INITIAL_LOCALE,
    libraries: () => Object.keys(effectiveLibraryIncludes()),
    request: async (payload) => {
      const response = await fetch(webappUrl("/api/libraries/validate"), {method:"POST",headers:{"Content-Type":"application/json"},body:JSON.stringify(payload)});
      const result = await response.json();
      if (!response.ok) throw Error(result.error || "Validation failed");
      return result;
    },
    onSave: (base) => {
      state.libraryBaseUrl = base;
      for (const id of Object.keys(state.libraryIncludes)) state.libraryIncludes[id] = new URL(`${id}.mac`, base).href;
      for (const field of [el.parameters, el.qvars]) {
        for (const item of libraryIncludeRanges(field.value).reverse()) {
          const call = field.value.slice(item.start,item.end).replace(item.url,new URL(item.id+".mac",base).href);
          field.value = field.value.slice(0,item.start) + call + field.value.slice(item.end);
        }
      }
      try { localStorage.setItem("mcq-webapp.library-base-url",base); } catch {}
      markCasEvaluationStale(); updateOutput();
    }
  });
}

function syncLibraryControls() {
  if (window.MCQ_HEADLESS || typeof document === "undefined" || typeof document.getElementById !== "function") return;
  const baseField = document.getElementById("libraryBaseUrl");
  if (baseField) baseField.value = state.libraryBaseUrl;
  const host = document.getElementById("libraryIncludes");
  if (!host) return;
  if (!host.children.length) {
    for (const [id, name, description] of libraryCatalog()) {
      const label = document.createElement("label");
      label.className = "check-row library-check";
      const tooltip = document.createElement("span");
      tooltip.className = "question-text-tooltip library-tooltip";
      tooltip.setAttribute("role", "tooltip");
      tooltip.id = `libraryTooltip-${id}`;
      const input = document.createElement("input");
      input.type = "checkbox";
      input.dataset.library = id;
      input.setAttribute("aria-describedby", tooltip.id);
      input.addEventListener("change", () => setLibraryIncluded(id, input.checked));
      const span = document.createElement("span");
      span.textContent = name;
      const filename = document.createElement("small");
      filename.textContent = `${id}.mac`;
      const explanation = document.createElement("span");
      explanation.textContent = description;
      tooltip.append(filename, explanation);
      label.append(input, span, tooltip);
      host.append(label);
    }
    window.mcqI18n?.translateTree();
  }
  const selected = effectiveLibraryIncludes();
  host.querySelectorAll("input").forEach(input => {input.checked = Boolean(selected[input.dataset.library]);});
}

function updateOutput() {
  if (window.MCQ_HEADLESS) return;
  if (state.aiTranslationRunning) {
    el.xmlOutput.value = "";
    return; // Partial language results must not trigger repeated XML warnings.
  }
  syncLibraryControls();
  syncXmlFilename();
  syncCastextQuestionInputs();
  syncIncludeFilename();
  if (!state.rows.length) {
    el.xmlOutput.value = "";
    setStatus("選択肢を入力してください");
    return;
  }
  try {
    const xml = generateXml();
    el.xmlOutput.value = xml;
    const patterns = groupPatterns();
    setStatus(`${patterns.length}パターン・${state.rows.length}選択肢から生成`);
  } catch (error) {
    el.xmlOutput.value = `<!-- XMLを生成できませんでした: ${error.message} -->`;
    setStatus(error.message, true);
  }
}

function generateXml() {
  const sourceTemplate = state.templates[el.castextTemplate?.checked ? `${state.mode}Cas` : state.mode];
  if (!sourceTemplate) throw new Error("テンプレート読込待ち");
  const template = templateWithLibraryIncludes(rewriteTemplateIncludeUrls(sourceTemplate));
  refreshGeneratedIncludeSource();
  const id = xmlFileStem(baseTitle(el.questionId.value));
  const generatedVariables = generateVariableBlock();
  const metadataComment = editorMetadataComment();
  const variableBlock = state.includeSource
    ? [...parameterPreamble(), `stack_include("${state.includeSource.url}");`].join("\n")
    : generatedVariables;
  return template
    .replace(/\{@__mcq_noidea_checked@\}/g, "{@%__mcq_noidea_checked@}")
    .replace(/<(questiontext|specificfeedback|generalfeedback|truefeedback|falsefeedback)\b[^>]*>[\s\S]*?<\/\1>/g,
      (field, tag) => inlineLanguageDeclarations(field, tag === "questiontext" && el.castextTemplate?.checked))
    .replace(/<name>\s*<text>[\s\S]*?<\/text>\s*<\/name>/, `<name>\n      <text>${escapeXml(id)}</text>\n    </name>`)
    .replace(/%__mcq_rb_cb\s*:\s*"(?:rb2?|cb)"\s*;/, `%__mcq_rb_cb:"${state.mode === "cb" ? "cb" : el.radioMultiplePrompt?.checked ? "rb2" : "rb"}";`)
    .replace(
      /(\/\*+\s*MAIN QUESTION VARIABLES\s*\*+\/\s*)[\s\S]*?(\s*\/\*+\s*END OF MAIN QUESTION VARIABLES\s*\*+\/)/,
      `$1\n${variableBlock}\n$2`
    )
    .replace(
      /\n\s*(\/\*+\s*MAIN QUESTION VARIABLES\s*\*+\/)/,
      (_match, heading) => `\n${metadataComment}\n\n${heading}`
    )
    .replace(/(\]\]><\/text>\s*<\/questionvariables>)/, (end) => el.castextTemplate?.checked
      ? `\n%__mcq_langcode:${casttextLiteral(languageBlocks())};\n${end}` : end);
}

function inlineLanguageDeclarations(field, required = false) {
  // STACK discovers languages before CAS evaluation, including in PRT feedback.
  // Replace only empty declarations and our marker, never translated content.
  return field.replace(/(<text\b[^>]*>)([\s\S]*?)(<\/text>)/, (_match, open, content, close) => {
    const cdata = content.startsWith("<![CDATA[") && content.endsWith("]]>");
    let body = cdata ? content.slice(9, -3) : content;
    let found = false;
    body = body.replace(/\{@\s*%__mcq_langcode\s*@\}|\[\[lang\s+code=["'][^"']+["']\]\]\s*\[\[\/lang\]\]/g, () => {
      found = true;
      return "";
    });
    if (found || required) body = languageBlocks() + body;
    return open + (cdata ? "<![CDATA[" + body + "]]>" : body) + close;
  });
}

// Preview takes a separate snapshot; saved XML and shared include files are unchanged.
function previewQuestionSnapshot() {
  let xml = generateXml();
  if (state.includeSource) {
    const main = [...parameterPreamble(), generateIncludeFileContent()].join("\n");
    xml = xml.replace(
      /(\/\*+\s*MAIN QUESTION VARIABLES\s*\*+\/\s*)[\s\S]*?(\s*\/\*+\s*END OF MAIN QUESTION VARIABLES\s*\*+\/)/,
      (_match, start, end) => `${start}\n${main}\n${end}`
    );
  }
  return {questionDefinition: xml, url: el.stackApiUrl.value.trim(), lang: el.baseLanguage.value};
}

function generateVariableBlock(includePreamble = true) {
  ensureCandidateIds();
  if (state.rows.some(row => !Number.isInteger(Number(row.pattern)) || Number(row.pattern) < 1 || Number(row.pattern) > patternLimit(normalizeTruth(row.truth)))) {
    throw new Error(uiText("パターン番号がテンプレートの上限を超えています。"));
  }
  validateTranslationCoverage();
  const numOptions = positiveInt(el.numOptions.value, "選択肢数");
  const counts = correctCountChoices(numOptions);
  const patterns = groupPatterns();
  if (!patterns.length) throw new Error("選択肢がありません。選択肢を追加してください");
  if (el.requirePairs.checked) {
    return generatePairedVariableBlock(patterns, numOptions, counts, includePreamble);
  }
  return generateFixedVariableBlock(patterns, numOptions, counts, includePreamble);
}

function correctCountChoices(numOptions) {
  if (!el.randomCorrect.checked) {
    const value = nonNegativeInt(el.numCorrect.value, "正解数");
    if (value > numOptions) throw new Error("正解数が選択肢数を超えています");
    return [value];
  }
  const values = el.correctCounts.value
    .split(/[,、\s]+/)
    .filter(Boolean)
    .map((value) => Number.parseInt(value, 10));
  if (!values.length || values.some((value) => !Number.isInteger(value) || value < 0 || value > numOptions)) {
    throw new Error(`正解数の候補は0〜${numOptions}の整数をカンマ区切りで入力してください`);
  }
  return values; // Repeated entries intentionally weight rand([...]).
}

function cleanParameterStatements(value) {
  const source = String(value || "");
  const parts = [];
  let start = 0;
  while (start < source.length) {
    const end = scanMaximaStatementEnd(source, start);
    const statement = source.slice(start, end);
    // Remove only empty top-level statements; preserve comments and literals.
    parts.push(/^[;$]$/.test(stripMaximaComments(statement).trim())
      ? statement.slice(0, -1) : statement);
    start = end;
  }
  return parts.join("").trim();
}

function parameterPreamble() {
  const numOptions = positiveInt(el.numOptions.value, "選択肢数");
  const counts = correctCountChoices(numOptions);
  const expression = counts.length === 1 ? String(counts[0]) : `rand([${counts.join(", ")}])`;
  const parameters = cleanParameterStatements(el.parameters.value);
  const code = stripMaximaComments(parameters).trim();
  return [
    `%_MCQ_NUM_OPTS:${numOptions};`,
    `%_MCQ_NUM_COPTS:${expression};`,
    `%__mcq_nocorrectopt:${Boolean(el.noCorrectOption?.checked)};`,
    `%__mcq_noidea:${Boolean(el.noIdeaOption?.checked)};`,
    `%__mcq_scmethod:${state.mode === "cb" ? el.scoringMethod?.value || "1" : "1"};`,
    ...(el.noCorrectOption?.checked ? ["%__mcq_nocorrecttrue:is(%_MCQ_NUM_COPTS=0);", "%__mcq_nocoptS:%__mcq_lang(%__mcq_nocoptSL, %_STACK_LANG);"] : []),
    ...(el.noIdeaOption?.checked ? ["%__mcq_noidS:%__mcq_lang(%__mcq_noidSL, %_STACK_LANG);"] : []),
    ...(parameters ? [!code || /[;$]$/.test(code) ? parameters : `${parameters};`] : []),
  ];
}

function evaluationVariableCode() {
  return [...libraryIncludeLines(), ...parameterPreamble(), el.qvars.value].join("\n");
}

function baseVariableLines(numOptions, counts, includePreamble = true) {
  return [
    ...(includePreamble ? parameterPreamble() : []),
    "",
    "/**************** Generated by mcq-webapp ****************/",
    ...normalizedQvars(),
    ...textVariableLines(),
    ...(normalizedQvars().length ? [""] : []),
    `%__mcq_qtextL:${langAssocFromFields()};`,
    "",
  ];
}

function appStateSnapshot() {
  return {
    version: 1,
    libraryIncludes: effectiveLibraryIncludes(),
    libraryBaseUrl: state.libraryBaseUrl,
    questionId: el.questionId.value,
    mode: state.mode,
    baseLanguage: baseLang(),
    activeLanguages: activeLangs(),
    ...(state.referenceInfo ? {referenceInfo: state.referenceInfo} : {}),
    ...(state.textVariables?.length ? {textVariables: state.textVariables} : {}),
    questionLanguageIndependent: state.questionLanguageIndependent,
    questions: Object.fromEntries(LANGS.map((lang) => [lang, {
      value: el.questions[lang].value,
      type: state.questionTypes[lang] || "text",
    }])),
    rows: state.rows,
    qvars: el.qvars.value,
    parameters: cleanParameterStatements(el.parameters.value),
    settings: {
      noCorrectOption: Boolean(el.noCorrectOption?.checked),
      noIdeaOption: Boolean(el.noIdeaOption?.checked),
      radioMultiplePrompt: Boolean(el.radioMultiplePrompt?.checked),
      castextTemplate: Boolean(el.castextTemplate?.checked),
      scoringMethod: el.scoringMethod?.value || "1",
      numOptions: el.numOptions.value,
      numCorrect: el.numCorrect.value,
      randomCorrect: el.randomCorrect.checked,
      correctCounts: el.correctCounts.value,
      requirePairs: el.requirePairs.checked,
      feedbackByTruth: el.feedbackByTruth.checked,
      feedbackMode: feedbackModeConfigValue(),
    },
    legacyQuestionInputs: state.legacyQuestionInputs || {},
    xmlFilename: state.xmlFilename || "",
    includeFilename: state.includeFilename || "",
    includeSource: state.includeSource ? {
      url: state.includeSource.url,
      path: state.includeSource.path,
      filename: state.includeSource.filename,
      generated: Boolean(state.includeSource.generated),
      autoUrl: Boolean(state.includeSource.autoUrl),
    } : null,
  };
}

// Only editing hints belong here. Executable text is read from the XML/include.
function editorMetadataComment() {
  const snapshot = appStateSnapshot();
  const patterns = groupPatterns();
  const options = {};
  for (const truth of ["C", "W"]) {
    const groups = el.requirePairs.checked ? patterns : patterns.filter(pattern => pattern[truth].length);
    groups.forEach((pattern, index) => {
      options[`option${index + 1}${truth}`] = pattern[truth].map(row => ({
        pattern: row.pattern,
        candidate_id: row.candidate_id || "",
        choice_verbatim: Boolean(row.choice_verbatim),
        feedback_verbatim: Boolean(row.feedback_verbatim),
        choice_language_independent: Boolean(row.choice_language_independent),
        feedback_language_independent: Boolean(row.feedback_language_independent),
        feedback_by_truth: Boolean(row.feedback_by_truth),
        languages: Object.fromEntries(activeLangs().map(lang => [lang, {
          input_type: csvValueType(row[`choice_type_${lang}`], row[`choice_list_expr_${lang}`]),
          feedback_type: csvValueType(row[`feedback_type_${lang}`]),
        }])),
      }));
    });
  }
  delete snapshot.rows;
  delete snapshot.qvars;
  delete snapshot.legacyQuestionInputs;
  snapshot.questions = Object.fromEntries(activeLangs().map(lang => [lang, { type: state.questionTypes[lang] || "text" }]));
  const data = { schema: "mcq-webapp-editor-v1", ...snapshot, options };
  // Prevent Maxima nested comments and XML CDATA terminators inside JSON strings.
  const json = JSON.stringify(data, null, 2).replace(/\//g, "\\u002f").replace(/>/g, "\\u003e");
  return `/* MCQ_WEBAPP_EDITOR_V1\n${json}\n*/`;
}

function readEditorMetadata(variables) {
  const readable = variables.match(/\/\*\s*MCQ_WEBAPP_EDITOR_V1\s+([\s\S]*?)\*\//);
  if (readable) {
    const data = JSON.parse(readable[1]);
    if (data.schema !== "mcq-webapp-editor-v1" || data.version !== 1 || !data.options || typeof data.options !== "object") {
      throw new Error("Invalid MCQ_WEBAPP_EDITOR_V1 metadata");
    }
    return { ...data, rows: [], qvars: "", legacyQuestionInputs: {} };
  }
  const legacy = variables.match(/MCQ_WEBAPP_DATA_BASE64:([A-Za-z0-9+/=]+)/)?.[1];
  return legacy ? decodeAppMetadata(legacy) : null;
}

function restoreEditorLiteral(value) {
  const literal = casttextSourceString(String(value).trim());
  if (literal !== null) return literal;
  const call = String(value).trim().match(/^castext\s*\(([\s\S]*)\)$/);
  return call ? casttextSourceString(call[1].trim()) : null;
}

function restoreEditorFormats(metadata, variables = "") {
  state.rows=state.rows.flatMap(row=>{
    const hints=metadata.options[`option${Number(row.pattern)}${row.truth}`];
    if(!Array.isArray(hints)||hints.length<2)return [row];
    const values=Object.fromEntries(activeLangs().map(lang=>[lang,literalChoiceElements(row[`choice_${lang}`])]));
    if(!Object.values(values).every(items=>items?.length===hints.length))return [row];
    return hints.map((hint,index)=>{
      const copy={...row,_editorHint:hint};
      for(const lang of activeLangs()) copy[`choice_${lang}`]=hint.languages?.[lang]?.input_type==="cas_list"?values[lang][index]:`[${values[lang][index]}]`;
      return copy;
    });
  });
  let fallback = false;
  for (const row of state.rows) {
    const hints = row._editorHint ? [row._editorHint] : metadata.options[`option${Number(row.pattern)}${row.truth}`];
    delete row._editorHint;
    // A single CSV source can be restored without guessing how a concatenation
    // was divided between several editor rows. Keep complex sources intact.
    if (!Array.isArray(hints) || hints.length !== 1) { fallback = true; continue; }
    const hint = hints[0];
    row.candidate_id = hint.candidate_id || "";
    row.choice_verbatim = Boolean(hint.choice_verbatim);
    row.feedback_verbatim = Boolean(hint.feedback_verbatim);
    for (const lang of activeLangs()) {
      const types = hint.languages?.[lang];
      if (!types) continue;
      const value = row[`choice_${lang}`];
      if (!value) continue;
      if (types.input_type !== "cas_list") {
        const parsed = parseMaximaValue(value, 0);
        const list = parsed?.node;
        if (list?.kind === "list" && parsed.index === value.length && list.items.length === 1) {
          const item = list.items[0];
          const text = item.kind === "string" ? item.value : restoreEditorLiteral(item.value);
          if (types.input_type === "string" && text !== null) {
            row[`choice_${lang}`] = text;
            row[`choice_type_${lang}`] = "text";
            row[`choice_list_expr_${lang}`] = false;
          } else if (types.input_type === "cas") {
            row[`choice_${lang}`] = item.kind === "string" ? maximaString(item.value) : item.value;
            row[`choice_type_${lang}`] = "cas";
            row[`choice_list_expr_${lang}`] = false;
          } else { fallback = true; }
        } else { fallback = true; }
      }
      if (types.feedback_type === "string" && row[`feedback_type_${lang}`] === "cas") {
        const text = restoreEditorLiteral(row[`feedback_${lang}`]);
        if (text !== null) {
          row[`feedback_${lang}`] = text;
          row[`feedback_type_${lang}`] = "text";
        } else { fallback = true; }
      }
    }
    for (const field of ["choice", "feedback"]) {
      const values = activeLangs().map(lang => row[`${field}_${lang}`]).filter(value => value);
      row[`${field}_language_independent`] = Boolean(hint[`${field}_language_independent`]) && new Set(values).size <= 1;
    }
  }
  // Keep explicit separate feedback, even when both messages happen to match.
  for (const row of state.rows) {
    const hint = metadata.options[`option${Number(row.pattern)}${row.truth}`]?.[0];
    if (hint?.feedback_by_truth) row.feedback_by_truth = true;
  }
  for (const row of state.rows) {
    const hint = metadata.options[`option${Number(row.pattern)}${row.truth}`]?.[0];
    if (/^\d+$/.test(String(hint?.pattern || "")) && Number(hint.pattern) >= 1 && Number(hint.pattern) <= patternLimit(row.truth)) row.pattern = String(hint.pattern).padStart(2, "0");
  }
  const qdefinition = splitMaximaStatements(stripMaximaComments(variables)).map(parseMaximaAssignment).filter(item => item?.name === "%__mcq_qtextL").at(-1);
  const qvalues = qdefinition && extractLanguageAssociation(qdefinition.expression);
  for (const lang of activeLangs()) {
    const hint = metadata.questions?.[lang]?.type;
    if (hint === "cas" && qvalues?.get(lang)?.kind === "raw") {
      el.questions[lang].value = qvalues.get(lang).value;
      state.questionTypes[lang] = "cas";
      el.questionModes[lang].value = "cas";
    }
    if ((hint === "text" || hint === "castext") && state.questionTypes[lang] === "castext") {
      el.questions[lang].value = el.questions[lang].value.replace(/\{@%__SELPROMPT@\}/g, "__SELPROMPT__").replace(/\{@%__SELTYPE@\}/g, "__SELTYPE__");
      state.questionTypes[lang] = hint;
      el.questionModes[lang].value = hint;
    }
    if (hint && hint !== state.questionTypes[lang]) fallback = true;
  }
  if (metadata.questionLanguageIndependent) {
    state.questionLanguageIndependent = new Set(activeLangs().map(lang => el.questions[lang].value)).size <= 1;
  }
  el.feedbackByTruth.checked = el.requirePairs.checked && state.rows.every(row => row.feedback_by_truth);
  return fallback;
}

function encodeAppMetadata() {
  const bytes = new TextEncoder().encode(JSON.stringify(appStateSnapshot()));
  let binary = "";
  bytes.forEach((byte) => { binary += String.fromCharCode(byte); });
  return btoa(binary);
}

function decodeAppMetadata(value) {
  const binary = atob(value);
  const bytes = Uint8Array.from(binary, (char) => char.charCodeAt(0));
  return JSON.parse(new TextDecoder().decode(bytes));
}

function appendNamedPattern(lines, pattern, truth, feedbackTruth = truth) {
  const rows = pattern[truth], name=`opt${Number(pattern.id)}${truth}`, message=`msg${Number(pattern.id)}${truth}`;
  const refs=[];
  for(const [index,row] of rows.entries()) {
    const variable=rows.length===1?name:`${name}_${row.candidate_id || index+1}`;
    const langs=row.choice_language_independent?[baseLang()]:activeLangs();
    const isList=langs.some(lang=>row[`choice_list_expr_${lang}`]);
    const valueFor=lang=>{
      const item=localizedTyped(row,"choice",lang);
      return item.type==="cas"?maximaTypedValue(item):el.castextTemplate.checked?casttextLiteral(item.value):maximaString(item.value);
    };
    const value=row.choice_language_independent?valueFor(baseLang()):`%__mcq_lang(${maximaAssociation(langs.map(lang=>`["${lang}", ${valueFor(lang)}]`))}, %_STACK_LANG)`;
    lines.push(`${variable}:${value};`);
    refs.push(isList?variable:`[${variable}]`);
  }
  const scalar=rows.length===1 && !activeLangs().some(lang=>rows[0][`choice_list_expr_${lang}`]);
  if(rows.length>1)lines.push(`${name}:${refs.every(ref=>/^\[[^\]]+\]$/.test(ref))?`[${refs.map(ref=>ref.slice(1,-1)).join(", ")}]`:`append(${refs.join(", ")})`};`);
  const messages=maximaAssociation(activeLangs().map(lang=>`["${lang}", ${maximaTypedValue(localizedFeedbackTyped(pattern,lang,feedbackTruth))}]`));
  lines.push(`${message}:%__mcq_lang(${messages}, %_STACK_LANG);`);
  return {option:scalar?`[${name}]`:name,message};
}

function resolveGeneratedChoice(expression, sources, lang, seen = new Set()) {
  const code=String(expression||"").trim();
  if(/^(?:opt|msg)(?:[CW]\d+|\d+[CW])(?:_\d+)?$/.test(code) && sources.has(code)) {
    if(seen.has(code))throw new Error(uiText("選択肢の変数参照が循環しています"));
    return resolveGeneratedChoice(sources.get(code),sources,lang,new Set([...seen,code]));
  }
  if(/^%__mcq_lang\s*\(/.test(code)) {
    const assoc=extractLanguageAssociation(code);
    const node=assoc?.get(lang)||assoc?.get("en")||assoc?.values().next().value;
    if(!node)throw new Error(uiText("選択肢の多言語連想配列を解析できません"));
    return node.kind==="string"?maximaString(node.value):resolveGeneratedChoice(node.value,sources,lang,seen);
  }
  if(!/(?:opt|msg)(?:[CW]\d+|\d+[CW])(?:_\d+)?/.test(code))return code;
  const items=literalChoiceElements(code);
  if(items)return `[${items.map(item=>resolveGeneratedChoice(item,sources,lang,seen)).join(", ")}]`;
  if(/^append\s*\(/.test(code)) {
    const parts=casttextExpressionParts(code.slice(code.indexOf("(")+1,-1)).map(part=>resolveGeneratedChoice(part,sources,lang,seen));
    const lists=parts.map(literalChoiceElements);
    return lists.every(Boolean)?`[${lists.flat().join(", ")}]`:`append(${parts.join(", ")})`;
  }
  return code;
}

function generatedChoiceLanguages(sources) {
  const langs=new Set();
  for(const [name,value] of sources)if(/^(opt|msg)/.test(name) && /^%__mcq_lang\s*\(/.test(value))for(const lang of extractLanguageAssociation(value)?.keys()||[])langs.add(lang);
  return langs.size?[...langs]:[baseLang()];
}

function generatePairedVariableBlock(patterns, numOptions, counts, includePreamble = true) {
  if (numOptions > patterns.length) throw new Error(
    uiText("一対モードの選択肢数はパターン数以下にしてください。") + " "
    + uiText("選択肢数") + ": " + numOptions + "; "
    + uiText("内容のあるパターン数") + ": " + patterns.length
    + " (" + patterns.map(pattern => Number(pattern.id)).join(", ") + ")"
  );
  patterns.forEach(pattern => {
    if (!pattern.C.length || !pattern.W.length) throw new Error(`パターン ${pattern.id} には C と W の両方が必要です`);
    if (!patternChoiceCapacity(pattern, "C") || !patternChoiceCapacity(pattern, "W")) throw new Error(uiText("各パターンの正解・不正解に少なくとも1候補が必要です。"));
  });
  const generatedNames = new Set(patterns.flatMap(pattern => ["C", "W"].flatMap(truth =>
    [`opt${Number(pattern.id)}${truth}`, `msg${Number(pattern.id)}${truth}`, ...pattern[truth].map((row,index)=>`opt${Number(pattern.id)}${truth}_${row.candidate_id || index+1}`)])));
  const declarations = splitMaximaStatements(stripMaximaComments(`${el.qvars.value}\n${el.parameters.value}`)).map(parseMaximaAssignment).filter(Boolean);
  if (declarations.some(item => generatedNames.has(item.name))) throw new Error(uiText("問題変数または補助パラメータに、生成するoptC・optW・msgC・msgWの変数名と重複する定義があります。名前を変更してください。"));
  const lines = [...baseVariableLines(numOptions, counts, includePreamble), "/* MCQ_CHOICES_BEGIN */"];
  lines.push(`%__mcq_pattern_order:random_permutation(makelist(k, k, 1, ${patterns.length}));`);
  lines.push("%__po:%__mcq_pattern_order;", "%__mcq_num_cpatterns:%_MCQ_NUM_COPTS;", "%__mcq_num_wpatterns:%_MCQ_NUM_OPTS-%_MCQ_NUM_COPTS;");
  // Keep editable named definitions contiguous: all correct, then all incorrect.
  const named = {};
  for (const truth of ["C", "W"]) {
    named[truth] = patterns.map(pattern => appendNamedPattern(lines, pattern, truth, patternFeedbackSeparate(pattern.id) ? truth : null));
  }
  for (const truth of ["C", "W"]) {
    const refs = named[truth].map(item => item.option);
    const messageRefs = named[truth].map(item => item.message);
    const count = `%__mcq_num_${truth.toLowerCase()}patterns`;
    const position = truth === "C" ? "k" : "k+%__mcq_num_cpatterns";
    lines.push(`%__mcq_${truth}source:[${refs.join(", ")}];`, `%__mcq_${truth}feedback:[${messageRefs.join(", ")}];`);
    lines.push(`%__mcq_${truth}patterns:makelist(%__mcq_${truth}source[%__po[${position}]], k, 1, ${count});`, `%__mcq_${truth}messages:makelist(%__mcq_${truth}feedback[%__po[${position}]], k, 1, ${count});`);
    for (let slot = 1; slot <= templatePatternLimits()[truth]; slot++) {
      lines.push(`%__${truth}optL${slot}:if ${slot}<=${count} then %__mcq_${truth}patterns[${slot}] else false;`);
      lines.push(`%__${truth}msg${slot}:if ${slot}<=${count} then %__mcq_${truth}messages[${slot}] else false;`);
    }
  }
  lines.push("/* MCQ_CHOICES_END */", "/**************** End of generated variables ****************/");
  return lines.join("\n");
}

// Resolve only generated option/message references, never evaluate Maxima or
// substitute user variables inside an option expression.
function namedChoiceAssociation(sources, truth, kind) {
  const refs = literalChoiceElements(sources.get(`%__mcq_${truth}${kind}`));
  if (!refs) return null;
  return new Map(generatedChoiceLanguages(sources).map(lang=>[lang,{kind:"raw",value:`[${refs.map(ref=>resolveGeneratedChoice(ref,sources,lang)).join(", ")}]`}]));
}

// Adapt compact source tables to the legacy importer without evaluating Maxima.
// The source text is used only for reading; saved XML retains the compact form.
function expandCompactChoices(variables) {
  const assignments = splitMaximaStatements(stripMaximaComments(variables)).map(parseMaximaAssignment).filter(Boolean);
  const sources = new Map(assignments.map(item => [item.name, item.expression]));
  if(variables.includes("/* MCQ_FIXED_CHOICES_BEGIN */")) {
    const lines=[];
    for(const [name,value] of sources)if(/^%__[CW](optL|msg)\d+$/.test(name)) {
      const assoc=maximaAssociation(generatedChoiceLanguages(sources).map(lang=>`["${lang}", ${resolveGeneratedChoice(value,sources,lang)}]`));
      lines.push(`${name}L:${assoc};`);
    }
    return variables.replace(/\/\* MCQ_FIXED_CHOICES_BEGIN \*\/[\s\S]*?\/\* MCQ_FIXED_CHOICES_END \*\//,lines.join("\n"));
  }
  const named = ["C", "W"].every(truth => literalChoiceElements(sources.get(`%__mcq_${truth}source`)) !== null);
  if (!named && (!sources.has("%__mcq_CsourceL") || !sources.has("%__mcq_WsourceL"))) return variables;
  const lines = [];
  for (const truth of ["C", "W"]) {
    for (const [kind, name] of [["optL1L", "sourceL"], ["msg1L", "feedbackL"]]) {
      const assoc = named
        ? namedChoiceAssociation(sources, truth, name === "sourceL" ? "source" : "feedback")
        : extractLanguageAssociation(sources.get(`%__mcq_${truth}${name}`) || "");
      if (!assoc) throw new Error(uiText("選択肢の多言語連想配列を解析できません"));
      lines.push(`%__${truth}${kind}:` + maximaAssociation([...assoc].map(([lang, node]) => `["${lang}", ${node.value}[%__mcq_pattern_order[1]]]`)) + ";");
    }
  }
  return variables.replace(/\/\* MCQ_CHOICES_BEGIN \*\/[\s\S]*?\/\* MCQ_CHOICES_END \*\//, lines.join("\n"));
}



function generateFixedVariableBlock(patterns, numOptions, counts, includePreamble = true) {
  const correct = patterns.filter((pattern) => pattern.C.length);
  const wrong = patterns.filter((pattern) => pattern.W.length);
  const maxCorrect = Math.max(...counts);
  const maxWrong = numOptions - Math.min(...counts);
  const correctCapacity = correct.reduce((sum, pattern) => sum + patternChoiceCapacity(pattern, "C"), 0);
  const wrongCapacity = wrong.reduce((sum, pattern) => sum + patternChoiceCapacity(pattern, "W"), 0);
  if (maxCorrect > correctCapacity) throw new Error("正解数の候補に対して正解選択肢が不足しています");
  if (maxWrong > wrongCapacity) throw new Error("正解数の候補に対して誤答選択肢が不足しています");

  const lines = [
    ...baseVariableLines(numOptions, counts, includePreamble),
    "/* Fixed true/false patterns (pair requirement disabled). */",
    "/* MCQ_FIXED_CHOICES_BEGIN */",
    "",
  ];
  const named = {};
  for (const [truth, group] of [["C", correct], ["W", wrong]]) {
    named[truth] = group.map(pattern => appendNamedPattern(lines, pattern, truth));
  }
  for (const truth of ["C", "W"]) {
    named[truth].forEach((generated, index) => {
      const slot = index + 1;
      lines.push(`%__${truth}optL${slot}:${generated.option};`, `%__${truth}msg${slot}:${generated.message};`);
    });
  }
  lines.push("/* MCQ_FIXED_CHOICES_END */");
  lines.push("/**************** End of generated variables ****************/");
  return lines.join("\n");
}

function appendFixedPattern(lines, truth, slot, pattern) {
  const generated=appendNamedPattern(lines,pattern,truth);
  lines.push(`%__${truth}optL${slot}:${generated.option};`, `%__${truth}msg${slot}:${generated.message};`);
}

function independentChoicesValue(rows) {
  const items = rows.map((row) => localizedTyped(row, "choice", baseLang())).filter((item) => item.value);
  return maximaChoiceList(items);
}

function choicesLangAssoc(rows) {
  return maximaAssoc(
    activeLangs().map((lang) => [lang, rows.map((row) => localizedTyped(row, "choice", lang)).filter((item) => item.value)]),
    "list"
  );
}

function fixedFeedbackAssoc(rows) {
  const independent = rows.some((row) => row.feedback_language_independent);
  return maximaAssoc(
    activeLangs().map((lang) => {
      const sourceLang = independent ? baseLang() : lang;
      const exact = rows.find((row) => String(row[`feedback_${sourceLang}`] || "").trim());
      return [lang, feedbackOutputValue({
        value: String(exact?.[`feedback_${sourceLang}`] || "").trim(),
        type: exact?.[`feedback_type_${sourceLang}`] || "text",
    verbatim: Boolean(exact?.feedback_verbatim),
      })];
    }),
    "string"
  );
}





function availableLangs(rows) {
  return activeLangs().filter((lang) => rows.some((row) => localized(row, "choice", lang)));
}

function localized(row, field, lang) {
  return String(row[`${field}_${lang}`] || "").trim();
}

function localizedTyped(row, field, lang) {
  return {
    value: localized(row, field, lang),
    type: row[`${field}_type_${lang}`] || "text",
    listExpression: Boolean(row[`${field}_list_expr_${lang}`]),
    verbatim: Boolean(row[`${field}_verbatim`]),
  };
}

function localizedFeedback(pattern, lang, truth = null) {
  const rows = truth ? pattern[truth] : [...pattern.C, ...pattern.W];
  const sourceLang = rows.some((row) => row.feedback_language_independent) ? baseLang() : lang;
  const exact = rows.find((row) => String(row[`feedback_${sourceLang}`] || "").trim());
  return String(exact?.[`feedback_${sourceLang}`] || "").trim();
}

function localizedFeedbackTyped(pattern, lang, truth = null) {
  const rows = truth ? pattern[truth] : [...pattern.C, ...pattern.W];
  const sourceLang = rows.some((row) => row.feedback_language_independent) ? baseLang() : lang;
  const exact = rows.find((row) => String(row[`feedback_${sourceLang}`] || "").trim());
  return feedbackOutputValue({
    value: String(exact?.[`feedback_${sourceLang}`] || "").trim(),
    type: exact?.[`feedback_type_${sourceLang}`] || "text",
    verbatim: Boolean(exact?.feedback_verbatim),
  });
}

function groupPatterns() {
  const groups = new Map();
  state.rows.forEach((row) => {
    const choice = activeLangs().some((lang) => String(row[`choice_${lang}`] || "").trim());
    if (!choice) return;
    const id = String(row.pattern || "").trim() || "01";
    if (!groups.has(id)) groups.set(id, { id, C: [], W: [] });
    groups.get(id)[normalizeTruth(row.truth)].push(row);
  });
  return [...groups.values()].sort((a, b) => Number(a.id) - Number(b.id) || a.id.localeCompare(b.id));
}

// CASText must be compiled from a literal, preserving newlines for block syntax.
function casttextLiteral(text) {
  return `castext("${String(text).replace(/\\/g, "\\\\").replace(/"/g, '\\"')}")`;
}

// Split only structural commas: quoted strings and nested expressions stay intact.
function casttextExpressionParts(source) {
  const masked = maskMaximaCommentsAndStrings(source);
  const stack = [], parts = [];
  let start = 0;
  for (let i = 0; i < masked.length; i++) {
    const ch = masked[i];
    if ("([{".includes(ch)) stack.push(ch);
    else if (")]}".includes(ch)) {
      if (stack.pop() !== { ")": "(", "]": "[", "}": "{" }[ch]) throw new Error("Unbalanced expression");
    } else if (ch === "," && !stack.length) { parts.push(source.slice(start, i).trim()); start = i + 1; }
  }
  if (stack.length) throw new Error("Unbalanced expression");
  parts.push(source.slice(start).trim());
  return parts;
}

function casttextSourceString(source) {
  // Maxima escapes the following character; this is not JSON's \n decoder.
  if (!/^"(?:[^"\\]|\\[\s\S])*"$/.test(source)) return null;
  return source.slice(1, -1).replace(/\\([\s\S])/g, "$1");
}

// Local overrides must match the conventional wrapper before removing it.
function casttextKnownWrapper(name) {
  if (!["tex2", "tex2L"].includes(name)) return true;
  const source = typeof el === "undefined" ? "" : el.qvars?.value || "";
  const definitions = splitMaximaStatements(stripMaximaComments(source)).filter(line => new RegExp(`^\\s*${name}\\s*\\(`).test(line) && line.includes(":="));
  return definitions.every(line => {
    const match = line.match(/^\s*\w+\s*\(\s*(\w+)\s*\)\s*:=([\s\S]*?)[;$]?\s*$/);
    if (!match) return false;
    const [, arg, body] = match;
    const compact = value => value.replace(/\s/g, "");
    const expected = name === "tex2"
      ? `sconcat("\\\\(",tex1(${arg}),"\\\\)")`
      : `block([s:"\\\\(",k],for k:1 thru length(${arg}) do s:sconcat(s,if stringp(${arg}[k]) then ${arg}[k] else tex1(${arg}[k])," "),s:sconcat(s,"\\\\)"),return(s))`;
    return compact(body) === compact(expected);
  });
}

function legacyQuestionCasttext(expression, convertBareTex1 = false) {
  const code = String(expression).trim().replace(/[;$]\s*$/, "");
  if (!code) return "";
  const embed = value => `{@ssubst(%__SELPROMPT, "__SELPROMPT__", ssubst(%__SELTYPE, "__SELTYPE__", sconcat(${value})))@}`;
  let result = "";
  const inMath = () => {
    const delimiters = result.match(/\\[()[\]]/g) || [];
    return ["\\(", "\\["].includes(delimiters.at(-1));
  };
  const append = (value, depth = 0) => {
    if (depth > 100) throw new Error("Expression nesting limit");
    const literal = restoreEditorLiteral(value);
    if (literal !== null) { result += literal; return; }
    if (["__SELTYPE__", "__SELPROMPT__"].includes(value)) { result += value; return; }
    const call = value.match(/^(sconcat|tex2|tex1|tex2L|stack_disp)\s*\(([\s\S]*)\)$/);
    if (call && casttextKnownWrapper(call[1])) {
      const args = casttextExpressionParts(call[2]);
      if (call[1] === "sconcat") { args.filter(Boolean).forEach(arg => append(arg, depth + 1)); return; }
      if (call[1] === "tex2" && args.length === 1 || call[1] === "tex1" && args.length === 1 && (inMath() || convertBareTex1)
          || call[1] === "stack_disp" && args.length === 2 && ["i", ""].includes(casttextSourceString(args[1])) && (casttextSourceString(args[1]) === "i" || inMath())) {
        result += `{@${args[0]}@}`; return;
      }
      if (call[1] === "tex2L" && args.length === 1 && args[0].startsWith("[") && args[0].endsWith("]")) {
        const items = casttextExpressionParts(args[0].slice(1, -1));
        result += "\\(";
        result += items.filter(Boolean).map(item => casttextSourceString(item) ?? `{@${item}@}`).join(" ");
        result += "\\)"; return;
      }
    }
    // Preserve sconcat's string coercion, custom rendering and prompt replacement
    // for just this part, rather than retaining the whole question expression.
    result += embed(value);
  };
  try { append(code); return result; }
  catch { return embed(code); }
}

function replaceCasttextPrompts(source) {
  let result = "", start = 0;
  const replace = text => text.replace(/__SELPROMPT__/g, "{@%__SELPROMPT@}").replace(/__SELTYPE__/g, "{@%__SELTYPE@}");
  while (start < source.length) {
    const open = source.indexOf("{@", start);
    if (open < 0) return result + replace(source.slice(start));
    result += replace(source.slice(start, open));
    const end = maskMaximaCommentsAndStrings(source.slice(open + 2)).indexOf("@}");
    if (end < 0) throw new Error("{@ と @} の対応を確認してください");
    const next = open + 2 + end + 2;
    result += source.slice(open, next);
    start = next;
  }
  return result;
}

function syncCastextQuestionInputs() {
  state.legacyQuestionInputs ||= {};
  const enabled = Boolean(el.castextTemplate?.checked);
  LANGS.forEach(lang => {
    const saved = state.legacyQuestionInputs[lang];
    if (enabled && saved && el.questions[lang].value === saved.converted) {
      saved.converted = legacyQuestionCasttext(saved.original);
      el.questions[lang].value = saved.converted;
    }
    if (!enabled && saved && el.questions[lang].value === saved.converted) {
      el.questions[lang].value = saved.original;
      state.questionTypes[lang] = "cas";
      el.questionModes[lang].value = "cas";
      el.questions[lang].closest(".question-language-field")?.classList.add("cas");
      delete state.legacyQuestionInputs[lang];
    }
    if (enabled && state.questionTypes[lang] === "cas") {
      const original = el.questions[lang].value;
      el.questions[lang].value = legacyQuestionCasttext(original);
      state.legacyQuestionInputs[lang] = { original, converted: el.questions[lang].value };
      state.questionTypes[lang] = "text";
      el.questionModes[lang].value = "text";
      el.questions[lang].closest(".question-language-field")?.classList.remove("cas");
    }
    const options = el.questionModes[lang]?.options;
    if (options) {
      options[0].textContent = enabled ? "CASText" : uiText("文字列");
      options[1].disabled = enabled;
      options[1].hidden = enabled;
      options[0].hidden = enabled && state.questionTypes[lang] === "castext";
      if (options[2]) options[2].hidden = enabled && state.questionTypes[lang] !== "castext";
      el.questionModes[lang].disabled = enabled;
    }
  });
  const convert = document.querySelector?.("#convertQuestionButton");
  if (convert) convert.disabled = enabled || state.questionTypes[baseLang()] === "castext";
}

function changeQuestionValueType(lang, type) {
  if (state.questionTypes[lang] === "cas" && type !== "cas") {
    const converted = casExpressionToEditorText(el.questions[lang].value);
    if (converted === null) {
      el.questionModes[lang].value = "cas";
      window.mcqNotice?.(uiText("この式は文字列へ安全に変換できません。元の式と入力形式を保持しました。"));
      return;
    }
    el.questions[lang].value = converted;
    type = "castext";
    el.questionModes[lang].value = type;
  }
  state.questionTypes[lang] = type;
  delete state.legacyQuestionInputs?.[lang];
  el.questions[lang].closest(".question-language-field")?.classList.toggle("cas", type === "cas");
  const enableCasttext = type === "castext" && !el.castextTemplate.checked;
  if (enableCasttext) el.castextTemplate.checked = true;
  markTranslationsStale("問題文の入力形式が変更されました");
  updateOutput();
  if (enableCasttext) {
    renderRows();
    window.mcqNotice?.(uiText("CASText版を有効にしました。フィードバックも確認し、必要に応じてCASText形式に変換してください。"));
  }
}

function feedbackOutputValue(item) {
  if (item.verbatim) return item;
  if (!el.castextTemplate?.checked) return item;
  if (item.type !== "cas") return { value: casttextLiteral(item.value), type: "cas" };
  // Convert known legacy text builders; arbitrary CAS and existing castext()
  // remain expressions so that CASText objects are not coerced into strings.
  if (/^\s*(sconcat|tex2|tex2L|tex1|stack_disp)\s*\(/.test(item.value)) {
    return { value: casttextLiteral(replaceCasttextPrompts(legacyQuestionCasttext(item.value))), type: "cas" };
  }
  return item;
}

function langAssocFromFields() {
  return maximaAssoc(
    activeLangs().map((lang) => {
      const source = state.questionLanguageIndependent ? baseLang() : lang;
      const value = el.questions[source].value.trim();
      const type = state.questionTypes[source] || "text";
      if (el.castextTemplate?.checked) {
        const text = type === "cas" ? legacyQuestionCasttext(value) : value;
        return [lang, { value: casttextLiteral(replaceCasttextPrompts(text)), type: "cas" }];
      }
      if (type === "castext") throw new Error(uiText("CASTextの問題文を使用するには「castext 版を使用する」をオンにしてください。編集内容はCSVに保存できます。"));
      // Compile only for output; retain the original editable text and metadata.
      if (type === "text" && (value.includes("{@") || value.includes("@}"))) {
        return [lang, { value: questionTextToCas(value), type: "cas" }];
      }
      return [lang, { value, type }];
    }),
    "string"
  );
}

function maximaAssoc(entries, type) {
  const normalized = entries.filter(([, value]) => Array.isArray(value) ? value.length : String(value?.value ?? "").trim());
  return maximaAssociation(normalized.map(([lang, value]) => {
    const rendered = type === "list"
      ? maximaChoiceList(value)
      : maximaTypedValue(value);
    return `["${lang}", ${rendered}]`;
  }));
}

function maximaChoiceList(items) {
  if (el.castextTemplate?.checked) items = items.map(item => {
    if (item.type !== "cas") return { ...item, value: casttextLiteral(item.value), type: "cas" };
    return item.listExpression && !item.verbatim ? { ...item, value: compileLiteralChoiceList(item.value) } : item;
  });
  if (!items.some(item => item.listExpression)) return `[${items.map(maximaTypedValue).join(", ")}]`;
  // Join only the option-list layer. CASText objects (and list-valued choices)
  // must remain single labels, not be recursively flattened into their contents.
  const lists = items.map(item => item.listExpression ? maximaTypedValue(item) : `[${maximaTypedValue(item)}]`);
  return lists.length === 1 ? lists[0] : `append(${lists.join(", ")})`;
}

function maximaAssociation(entries) {
  return `[${entries.join(",\n ")}]`;
}

function maximaTypedValue(item) {
  const value = String(item?.value ?? "").trim();
  return item?.type === "cas" ? value.replace(/[;$]\s*$/, "") : maximaString(value);
}

function languageBlocks() {
  return activeLangs().map((lang) => `[[lang code="${lang}"]][[/lang]]`).join("");
}

function maximaString(value) {
  return `"${String(value).replace(/\\/g, "\\\\").replace(/"/g, '\\"').replace(/\r?\n/g, "<br>")}"`;
}

function normalizedQvars() {
  return state.qvars
    .map((expression) => String(expression).trim())
    .filter(Boolean)
    .map((expression) => {
      const code = stripMaximaComments(expression).trim();
      return !code || /[;$]\s*$/.test(code) ? expression : `${expression};`;
    });
}

function validateTranslationCoverage() {
  for(const row of state.rows) {
    if(row.choice_language_independent || !row.candidate_id)continue;
    if(!activeLangs().some(lang=>String(row[`choice_${lang}`]||"").trim()))continue;
    for(const lang of activeLangs())if(!String(row[`choice_${lang}`]||"").trim())throw new Error(uiText("候補の翻訳が不足しています")+`: option${Number(row.pattern)}${row.truth} / ${lang}_${String(row.candidate_id).padStart(2,"0")}`);
  }
  const source = baseLang();
  const targets = translationTargets();
  if (!targets.length) return;
  if (state.translationsStale) throw new Error("多言語展開を更新してください");
  targets.forEach((lang) => {
    if (!state.questionLanguageIndependent && !el.questions[lang].value.trim()) {
      throw new Error(`${lang} の問題文翻訳がありません`);
    }
    state.rows.forEach((row, index) => {
      if (!row.choice_language_independent
          && String(row[`choice_${source}`] || "").trim()
          && !String(row[`choice_${lang}`] || "").trim()) {
        throw new Error(`${lang} の選択肢翻訳がありません（行 ${index + 1}）`);
      }
      if (!feedbackLanguageIndependent(row)
          && String(row[`feedback_${source}`] || "").trim()
          && !String(row[`feedback_${lang}`] || "").trim()) {
        throw new Error(`${lang} のフィードバック翻訳がありません（行 ${index + 1}）`);
      }
    });
  });
}

function translationTargets() {
  return activeLangs().filter((lang) => lang !== baseLang());
}

function translationPayload() {
  ensureCandidateIds();
  const source = baseLang();
  const questionType = state.questionTypes[source] || "text";
  return {
    schema: "stack-mcq-translations-v1",
    source_language: source,
    target_languages: translationTargets(),
    preserve_exactly: ["__SELPROMPT__", "__SELTYPE__", "Maxima syntax and identifiers (translate only human-readable text inside string literals)", "LaTeX", "STACK {@...@} blocks", "HTML tags"],
    question_type: questionType,
    question_text: !state.questionLanguageIndependent ? el.questions[source].value : null,
    rows: state.rows.map((row, index) => ({
      id: `option${Number(row.pattern)}${normalizeTruth(row.truth)}_${row.candidate_id || "0"}`,
      candidate_id: row.candidate_id || "",
      pattern: String(row.pattern || ""),
      truth: normalizeTruth(row.truth),
      choice_type: row[`choice_type_${source}`] || "text",
      choice: !row.choice_verbatim && !row.choice_language_independent
        ? String(row[`choice_${source}`] || "")
        : null,
      feedback_type: row[`feedback_type_${source}`] || "text",
      feedback: !row.feedback_verbatim && !feedbackLanguageIndependent(row)
        ? String(row[`feedback_${source}`] || "")
        : null,
    })).concat(textVariableRows()),
  };
}

function syncTranslationTarget() {
  const targets = translationTargets();
  if (!el.translationTarget) return targets.length ? "all" : "";
  const selected = el.translationTarget.value;
  el.translationTarget.innerHTML = (targets.length ? `<option value="all">${uiText("選択した全言語（一括）")}</option>` : "") + targets.map(lang => `<option value="${lang}">${lang}</option>`).join("");
  el.translationTarget.value = targets.includes(selected) ? selected : targets.length ? "all" : "";
  el.translationTarget.disabled = !targets.length;
  return el.translationTarget.value;
}

function prepareTranslationRequest() {
  if (!translationTargets().length) {
    setTranslationStatus("基本言語以外の展開先言語を1つ以上選択してください", "error");
    return;
  }
  copyLanguageIndependentValuesToTargets();
  try { checkTextVariables([baseLang()]); }
  catch (error) { setTranslationStatus(error.message, "error"); return; }
  const target = syncTranslationTarget();
  const payload = translationPayload();
  payload.target_languages = target === "all" ? translationTargets() : [target];
  el.translationJson.value = [
    uiText("次のSTACK MCQ教材を target_languages に翻訳してください。"),
    uiText("数式、変数、__SELPROMPT__、__SELTYPE__、{@...@}、HTMLタグは変更しないでください。"),
    uiText("HTMLタグは文字どおり保持してください。例えば <br> は改行や空行に置き換えず、JSON文字列の中にそのまま残してください。"),
    ...(state.textVariables?.length ? [uiText("var_ で始まる行は問題文用変数です。choiceを項目ごとに翻訳し、idと添字を保持してください。feedbackはnullです。")] : []),
    uiText("CAS式は文字列内の文章だけを翻訳し、変数名・関数名・演算子・引用符を保持した式全体を返してください。nullの項目は翻訳不要です。"),
    uiText("数式の区切りと中身は一体として保持してください。括弧を外す、数式を分割する、数式内に訳文を入れることは禁止です。以下のJavaScript関数で原文と訳文の各項目を比較し、全言語で一致するまで修正してからファイルを保存してください。"),
    uiText("原文JSONは検証の基準です。最初にJSONとして解析して保持し、原文・候補ID・検査関数・期待値を変更したり、検査を省略したりしないでください。原文を手入力で再構成して検証に使わないでください。"),
    uiText("不一致が出たら、直すのは訳文だけです。数式やSTACK記法が冗長・不自然に見えても、原文側を訂正・簡略化しないでください。教材には意図的に誤った主張も含まれます。主張の真偽も変更しないでください。"),
    uiText("最終JSONをファイルへ保存した後、そのファイルを読み直し、保持した原文JSONに対して全言語・全候補の数式等の保持と翻訳の充足を再検査してください。ファイルを修正したら必ず全検査をやり直してください。検査失敗や検査未実施のファイルを完成品として返さないでください。"),
    `const protectedParts = ${translationProtectedParts.toString()};`,
    "// For each question_text, choice and feedback (match rows by id):",
    "// JSON.stringify(protectedParts(source)) === JSON.stringify(protectedParts(translated))",
    uiText("翻訳結果は画面上のコードブロックではなく、ダウンロード可能なUTF-8のJSONファイルとして作成してください。文字列内の引用符・バックスラッシュ・改行をJSONとしてエスケープし、プレースホルダーを変更しないでください。"),
    `Filename: mcq-translations-${target}.json`,
    uiText("ファイルを保存する前にJSONとして解析できることと、すべての候補IDと翻訳がそろっていることを検証してください。返答はファイルへのリンクだけにしてください。"),
    uiText("量が多い場合は、作業環境内で言語・候補ごとに分割して翻訳し、最後に1つのファイルへ結合してください。全対象言語と全候補がそろうまでは完成とせず、未完成の場合はその旨を伝えてください。"),
    uiText("CAS式をJSON文字列にする例:"),
    JSON.stringify({question_text: 'sconcat("...", tex2(%_rk), " __SELTYPE__")'}),
    uiText("target_languagesの全言語を翻訳し、1つのJSONファイルにまとめてください。返答の最上位キーはtranslationsだけにし、その中に各言語のquestion_textとrowsを入れてください。ptはポルトガル語です。"),
    uiText("原文・schema・設定は返答に再掲しないでください。rowsには元のidと翻訳したchoice・feedbackだけを含め、最後の括弧まで閉じた完全なJSONを返してください。説明文は不要です。"),
    uiText("translations は次の言語キーと形式で返してください:"),
    JSON.stringify({translations: Object.fromEntries(payload.target_languages.map((lang) => [lang, {
      question_text: "...", rows: [{id: payload.rows[0]?.id || "option1C_0", choice: "...", feedback: "..."}],
    }]))}),
    "",
    JSON.stringify(payload, null, 2),
  ].join("\n");
  el.translationPanel.open = true;
  setTranslationStatus(`${payload.target_languages.join(", ")}: ${uiText("翻訳依頼を作成しました。ChatGPTへ貼り付けてください。")}`, "");
  return true;
}

async function copyTranslationRequest() {
  if (!prepareTranslationRequest()) return;
  try {
    await navigator.clipboard.writeText(el.translationJson.value);
    setTranslationStatus("クリップボードへコピーしました", "");
  } catch {
    el.translationJson.focus();
    el.translationJson.select();
    setTranslationStatus("欄を選択しました。コピー操作を行ってください。", "");
  }
}

function downloadTranslationRequest() {
  if (!prepareTranslationRequest()) return;
  downloadText(`mcq-translation-request-${syncTranslationTarget()}.txt`, el.translationJson.value, "text/plain;charset=utf-8");
}

function translationSourceSignature() {
  const payload = translationPayload();
  return JSON.stringify({ title: el.questionId?.value || "", source_language: payload.source_language,
    question_type: payload.question_type, question_text: payload.question_text, rows: payload.rows });
}

function translationProtectedParts(text) {
  return (String(text).match(/\{@[\s\S]*?@\}|\[\[[\s\S]*?\]\]|__[A-Z][A-Z0-9_]*__|\\\([\s\S]*?\\\)|\\\[[\s\S]*?\\\]|<[^>]+>|\\[A-Za-z]+/g) || []).sort();
}

function normalizeTranslationResult(result) {
  if (result && typeof result === "object" && !Array.isArray(result)
      && !Object.hasOwn(result, "translations")
      && Object.keys(result).length
      && Object.entries(result).every(([lang, value]) =>
        LANGS.includes(lang) && value && typeof value === "object"
        && Array.isArray(value.rows) && Object.hasOwn(value, "question_text"))) {
    return {translations: result};
  }
  return result;
}

function validateTranslationFile(result) {
  checkTextVariables([baseLang()]);
  const source = translationPayload();
  if (!result?.translations || typeof result.translations !== "object" || Array.isArray(result.translations)
      || !Object.keys(result.translations).length) throw new Error(uiText("翻訳データがありません"));
  if (result.source_language && result.source_language !== source.source_language) throw new Error(uiText("翻訳元の言語が一致しません"));
  const expected = new Map(source.rows.map((row, index) => [row.id, {row, index}]));
  const check = (original, translated, label) => {
    if (original === null) {
      if (translated != null) throw new Error(`${label}: ${uiText("言語非依存の項目が変更されています")}`);
      return;
    }
    if (typeof translated !== "string" || (original.trim() && !translated.trim())) {
      throw new Error(`${label}: ${uiText("翻訳が不足しています")}`);
    }
    if (JSON.stringify(translationProtectedParts(original)) !== JSON.stringify(translationProtectedParts(translated))) {
      throw new Error(`${label}: ${uiText("数式・プレースホルダー・タグが変更されています")}`);
    }
  };
  for (const [lang, translation] of Object.entries(result.translations)) {
    if (!LANGS.includes(lang) || lang === source.source_language) throw new Error(`${lang}: ${uiText("翻訳先の言語が不正です")}`);
    if (!translation || !Array.isArray(translation.rows)) throw new Error(`${lang}: ${uiText("翻訳行がありません")}`);
    const sourceBreak = source.question_text?.match(/<br[ \t]*\/?>[ \t]*$/i)?.[0];
    if (sourceBreak && typeof translation.question_text === "string"
        && /(?:\r?\n[ \t]*)+$/.test(translation.question_text)
        && !/<br\b[^>]*>\s*$/i.test(translation.question_text)) {
      translation.question_text = translation.question_text.trimEnd() + sourceBreak;
    }
    check(source.question_text, translation.question_text, `${lang} question_text`);
    const seen = new Set();
    for (const item of translation.rows) {
      if (!item || !["string", "number"].includes(typeof item.id)) throw new Error(uiText("候補IDが不正です"));
      const id = String(item.id);
      // Accept old numeric IDs for files created by earlier versions.
      const entry = expected.get(id) || (/^\d+$/.test(id) && Number(id) < state.rows.length && source.rows[Number(id)] ? {row: source.rows[Number(id)]} : null);
      if (!entry || seen.has(entry.row.id)) throw new Error(`${lang} ${id}: ${uiText("候補IDが不正または重複しています")}`);
      seen.add(entry.row.id);
      for (const field of ["choice", "feedback"]) check(entry.row[field], item[field], `${lang} ${id} ${field}`);
    }
    for (const row of source.rows) {
      if ((row.choice !== null || row.feedback !== null) && !seen.has(row.id)) throw new Error(`${lang} ${row.id}: ${uiText("翻訳候補が不足しています")}`);
    }
  }
  return result;
}

async function readTranslationFile(event) {
  const file = event.target.files?.[0];
  if (!file) return;
  const signature = translationSourceSignature();
  try {
    if (file.size > 4 * 1024 * 1024) throw new Error(uiText("翻訳ファイルは4MB以下にしてください"));
    const text = await file.text();
    if (translationSourceSignature() !== signature) throw new Error(uiText("読込中に原文が変更されました。もう一度読み込んでください。"));
    let result;
    try { result = normalizeTranslationResult(JSON.parse(text.replace(/^\uFEFF/, ""))); }
    catch { throw new Error(uiText("JSONファイルが未完成または不正です。AIに完全なJSONファイルを作り直してもらってください。")); }
    validateTranslationFile(result); // Validate every language before modifying any editor value.
    const previous = state.fileTranslationProgress;
    const progress = previous?.signature === signature ? previous
      : {signature, languages: [], needsRefresh: state.translationsStale};
    if (applyTranslationResult(result)) {
      progress.languages = [...new Set([...progress.languages, ...Object.keys(result.translations)])];
      state.fileTranslationProgress = progress;
      state.translationsStale = progress.needsRefresh && translationTargets().some(lang => !progress.languages.includes(lang));
      updateOutput();
      const missing = translationTargets().filter(lang => !progress.languages.includes(lang));
      if (missing.length) setTranslationStatus(`${uiText("翻訳ファイルに未収録の言語があります")}: ${missing.join(", ")}. ${uiText("AIに残りの言語を追加したJSONファイルを作成してもらってください。")}`, "stale");
    }
  } catch (error) {
    setTranslationStatus(`${uiText("翻訳ファイルを反映できません")}: ${error.message}`, "error");
  } finally { event.target.value = ""; }
}

function parseTranslationResponse(input) {
  const text = String(input).trim().replace(/^\uFEFF/, "");
  const candidates = [];
  let depth = 0, start = -1, quoted = false, escaped = false;
  // Skip the request's sample translations when parsing an appended response.
  const request = text.startsWith(uiText("次のSTACK MCQ教材を target_languages に翻訳してください。"));
  const payloadStart = request ? Math.max(0, text.search(/\n\{\s*"schema"\s*:/)) : 0;
  for (let i = payloadStart; i < text.length; i++) {
    const ch = text[i];
    if (!depth) {
      if (ch === "{") { start = i; depth = 1; quoted = false; escaped = false; }
      continue;
    }
    if (quoted) {
      if (escaped) escaped = false;
      else if (ch === "\\") escaped = true;
      else if (ch === '"') quoted = false;
      continue;
    }
    if (ch === '"') quoted = true;
    else if (ch === "{") depth++;
    else if (ch === "}" && --depth === 0) {
      try {
        const value = JSON.parse(text.slice(start, i + 1));
        if (value && typeof value === "object" && value.translations && typeof value.translations === "object" && !Array.isArray(value.translations)) candidates.push(value);
      } catch { /* Reject malformed JSON; never guess quotes or backslashes. */ }
    }
  }
  if (candidates.length === 1) return candidates[0];
  if (candidates.length > 1) throw new Error(uiText("翻訳JSONが複数あります。適用する回答を1つだけ貼り付けてください。"));
  if (request && !/"translations"\s*:/.test(text.slice(payloadStart))) {
    throw new Error(uiText("翻訳依頼文が残っています。この欄をChatGPTから返された翻訳JSONに置き換えてから「結果を反映」を押してください。"));
  }
  throw new Error(uiText("translationsを含む有効なJSONが見つかりません。回答を末尾までコピーしてください。引用符やバックスラッシュの不備は、ChatGPTに有効なJSONとして出し直すよう依頼してください。"));
}

function applyTranslationResult(data) {
  try {
    const result = data || parseTranslationResponse(el.translationJson.value);
    if (!result.translations || typeof result.translations !== "object") {
      throw new Error("translations が見つかりません");
    }
    if (state.textVariables?.length) validateTranslationFile(result);
    let applied = 0;
    Object.entries(result.translations).forEach(([rawLang, translation]) => {
      const lang = normalizeLang(rawLang);
      if (!LANGS.includes(rawLang.toLowerCase()) || lang === baseLang()) return;
      el.languageChecks[lang].checked = true;
      if (typeof translation.question_text === "string") {
        el.questions[lang].value = translation.question_text;
        state.questionTypes[lang] = state.questionTypes[baseLang()] || "text";
        el.questionModes[lang].value = state.questionTypes[lang];
      }
      if (Array.isArray(translation.rows)) {
        translation.rows.forEach((translatedRow) => {
          const id=String(translatedRow.id);
          const variable = id.match(/^var_([A-Za-z]\w*)_(\d+)$/);
          if (variable) {
            const entry = state.textVariables.find(v => v.name === variable[1]);
            entry.items[Number(variable[2])-1][lang] = translatedRow.choice;
            return;
          }
          const index = /^\d+$/.test(id) ? Number(id) : state.rows.findIndex(row=>`option${Number(row.pattern)}${normalizeTruth(row.truth)}_${row.candidate_id || "0"}`===id);
          if (!state.rows[index]) return;
          if (!state.rows[index].choice_verbatim && typeof translatedRow.choice === "string") {
            state.rows[index][`choice_${lang}`] = translatedRow.choice;
            state.rows[index][`choice_type_${lang}`] = state.rows[index][`choice_type_${baseLang()}`] || "text";
            state.rows[index][`choice_list_expr_${lang}`] = Boolean(state.rows[index][`choice_list_expr_${baseLang()}`]);
          }
          if (!state.rows[index].feedback_verbatim && typeof translatedRow.feedback === "string") {
            state.rows[index][`feedback_${lang}`] = translatedRow.feedback;
            state.rows[index][`feedback_type_${lang}`] = state.rows[index][`feedback_type_${baseLang()}`] || "text";
          }
        });
      }
      applied += 1;
    });
    if (!applied) throw new Error("対応言語の翻訳を読み込めませんでした");
    if (el.requirePairs.checked) synchronizeSharedFeedback();
    state.translationsStale = false;
    updateBaseLanguageUi();
    updateOutput();
    setTranslationStatus(`${applied}言語の翻訳を反映しました`, "");
    return true;
  } catch (error) {
    setTranslationStatus(`翻訳結果を反映できません: ${error.message}`, "error");
    return false;
  }
}

function copyLanguageIndependentValuesToTargets() {
  const source = baseLang();
  translationTargets().forEach((lang) => {
    state.rows.forEach((row) => {
      ["choice", "feedback"].forEach((field) => {
        const independent = field === "choice" ? row.choice_language_independent : feedbackLanguageIndependent(row);
        if (!independent) return;
        row[`${field}_${lang}`] = row[`${field}_${source}`] || "";
        row[`${field}_type_${lang}`] = row[`${field}_type_${source}`] || "text";
        row[`${field}_list_expr_${lang}`] = Boolean(row[`${field}_list_expr_${source}`]);
      });
    });
  });
}

function markTranslationsStale(message) {
  if (!translationTargets().length) return;
  state.translationsStale = true;
  setTranslationStatus(`${message}。多言語展開を更新してください。`, "stale");
}

function setTranslationStatus(message, kind = "") {
  el.translationStatus.textContent = message;
  el.translationStatus.className = `translation-status${kind ? ` ${kind}` : ""}`;
}

async function evaluateImportedQuestion() {
  // Library selection alone does not require evaluating an otherwise static question.
  const source = stripMaximaComments(`${el.qvars.value || ""}\n${el.parameters.value || ""}`).trim();
  if (!source && !casChoiceExpressions().length) {
    setCasEvaluationStatus("評価対象なし（問題変数は省略できます）", "idle");
    return;
  }
  await evaluateCasLocally();
}

async function readSelectedFile(event) {
  const file = event.target.files?.[0];
  if (!file) return;
  const ext = file.name.split(".").pop().toLowerCase();
  try {
    const records = ext === "xlsx" || ext === "xls" ? await readWorkbook(file) : await readDelimited(file);
    window.mcqFileTargets?.reset();
    const summary = applyRecords(records);
    window.mcqFileTargets?.imported("csv", file, event.fileHandle);
    renderRows();
    updateOutput();
    if (summary.warnings.length) {
      setStatus(`${file.name} を読み込みました。警告: ${summary.warnings.join("／")}`, false, true);
    } else {
      setStatus(`${file.name} を読み込みました`);
    }
    await evaluateImportedQuestion();
  } catch (error) {
    setStatus(error.message, true);
  } finally {
    event.target.value = "";
  }
}

async function readSelectedXml(event) {
  const file = event.target.files?.[0];
  if (!file) return;
  try {
    if (!window.confirm(uiText(`${file.name} を読み込みます。\n現在の入力内容は置き換えられます。`))) return;
    const xmlText = await file.text();
    const includeSource = await resolveMainInclude(xmlText);
    window.mcqFileTargets?.reset();
    const summary = importXmlText(xmlText, file.name, includeSource);
    window.mcqFileTargets?.imported("xml", file, event.fileHandle);
    const includeNote = includeSource ? `／include: ${includeSource.path}` : "";
    setStatus(`${file.name} を読み込みました（基本言語: ${summary.baseLanguage}／言語: ${summary.languages.join(", ")}／パターン: ${summary.patterns}${includeNote}）`);
    await evaluateImportedQuestion();
  } catch (error) {
    setStatus(`XMLを読み込めません: ${error.message}`, true);
  } finally {
    event.target.value = "";
  }
}

async function resolveMainInclude(xmlText) {
  const documentNode = new DOMParser().parseFromString(xmlText, "application/xml");
  const variables = documentNode.querySelector("questionvariables > text")?.textContent || "";
  const main = extractMainVariableSection(variables);
  const match = [...stripMaximaComments(main).matchAll(/stack_include\s*\(\s*"([^"]+)"\s*\)/g)].find(item => !libraryIdFromUrl(item[1]));
  if (!match) return null;
  const url = match[1];
  const path = includePathFromUrl(url);
  const candidates = [];
  if (path) candidates.push(webappUrl(`/api/repository/include?path=${encodeURIComponent(path)}`));
  candidates.push(url);
  let lastError = "";
  for (const candidate of [...new Set(candidates)]) {
    try {
      const response = await fetch(candidate);
      if (!response.ok) throw new Error(`HTTP ${response.status}`);
      return { url, path: path || url, filename: basenameFromPath(path || url), content: await response.text() };
    } catch (error) {
      lastError = error.message;
    }
  }
  throw new Error(`includeファイル ${path || url} を取得できませんでした（${lastError}）`);
}

function includePathFromUrl(url) {
  let configuredPrefix = "";
  try {
    configuredPrefix = normalizedIncludeBaseUrl(el.includeBaseUrl.value);
  } catch (_error) {
    // An invalid field is reported when generating XML; legacy URLs can still be imported.
  }
  const prefixes = [
    "https://stack.mathedu.jp/sc/",
    "https://yositomi-opu.github.io/stack_questions/",
    configuredPrefix,
  ].filter(Boolean);
  const prefix = prefixes.find((candidate) => url.startsWith(candidate));
  if (!prefix) return "";
  const path = decodeURIComponent(url.slice(prefix.length)).replace(/^\/+/, "");
  return path.split("/").some((part) => part === "..") ? "" : path;
}

function publicIncludeUrl(path) {
  const baseUrl = normalizedIncludeBaseUrl(el.includeBaseUrl.value);
  const encodedPath = String(path).split("/").map((part) => encodeURIComponent(part)).join("/");
  return new URL(encodedPath, baseUrl).toString();
}

function rewriteTemplateIncludeUrls(template) {
  const baseUrl = normalizedIncludeBaseUrl(state.libraryBaseUrl || SERVER_CONFIG.includeBaseUrl || DEFAULT_INCLUDE_BASE_URL);
  return [
    "https://yositomi-opu.github.io/stack_questions/",
    "https://stack.mathedu.jp/sc/",
  ].reduce(
    (result, prefix) => result.replaceAll(`stack_include("${prefix}`, `stack_include("${baseUrl}`),
    template
  );
}

function normalizedIncludeBaseUrl(value) {
  const candidate = String(value || "").trim();
  if (!candidate) throw new Error("URLベースを入力してください");
  if (/["\r\n]/.test(candidate)) {
    throw new Error("URLベースに引用符や改行は使用できません");
  }
  let parsed;
  try {
    parsed = new URL(candidate);
  } catch (_error) {
    throw new Error("URLベースはhttp://またはhttps://で始まるURLを指定してください");
  }
  if (!["http:", "https:"].includes(parsed.protocol) || !parsed.host) {
    throw new Error("URLベースはhttp://またはhttps://で始まるURLを指定してください");
  }
  if (parsed.username || parsed.password || parsed.search || parsed.hash) {
    throw new Error("URLベースに認証情報、クエリ、フラグメントは指定できません");
  }
  parsed.pathname = `${parsed.pathname.replace(/\/+$/, "")}/`;
  return parsed.toString();
}

function changeIncludeBaseUrl() {
  try {
    const normalized = normalizedIncludeBaseUrl(el.includeBaseUrl.value);
    el.includeBaseUrl.value = normalized;
    localStorage.setItem(INCLUDE_BASE_URL_STORAGE_KEY, normalized);
    updateOutput();
    setStatus(`URLベースを ${normalized} に設定しました`);
  } catch (error) {
    setStatus(error.message, true);
    el.includeBaseUrl.focus();
  }
}

function basenameFromPath(value) {
  return String(value || "").split(/[\\/]/).filter(Boolean).pop() || "";
}

// Keep editor-only settings, but never let stale metadata overwrite edited qtextL.
function reconcileXmlQuestionTexts(variables) {
  const assignment = splitMaximaStatements(stripMaximaComments(variables))
    .map(parseMaximaAssignment).filter(item => item?.name === "%__mcq_qtextL").at(-1);
  if (!assignment) return false; // The definition may live in an external include.
  if (/^\[\s*\]$/.test(assignment.expression)) return false;
  const actual = extractLanguageAssociation(assignment.expression);
  if (!actual) throw new Error(uiText("XML本文の問題文を解析できません。メタデータとの差分を確認してください。"));
  const expected = extractLanguageAssociation(langAssocFromFields());
  let changed = false;
  for (const [lang, node] of actual) {
    if (node.kind === expected?.get(lang)?.kind && node.value === expected.get(lang).value) continue;
    let value = node.value, type = node.kind === "string" ? "text" : "cas";
    const call = type === "cas" && value.match(/^castext\s*\(([\s\S]*)\)$/);
    if (call) {
      const literal = casttextSourceString(call[1].trim());
      if (literal !== null) { value = literal; type = "castext"; }
    }
    el.questions[lang].value = value;
    state.questionTypes[lang] = type;
    el.questionModes[lang].value = type;
    el.questions[lang].closest(".question-language-field")?.classList.toggle("cas", type === "cas");
    el.languageChecks[lang].checked = true;
    delete state.legacyQuestionInputs?.[lang];
    changed = true;
  }
  if (changed) state.questionLanguageIndependent = false;
  return changed;
}

function reconcileXmlChoices(variables, requirePairs = null) {
  const statements = splitMaximaStatements(stripMaximaComments(expandCompactChoices(extractMainVariableSection(variables))));
  const assignments = [...new Map(statements.map(parseMaximaAssignment).filter(Boolean).map(item => [item.name, item])).values()];
  const optionPattern = /^%__[CW]optL?\d+L?$/;
  if (!assignments.some(item => optionPattern.test(item.name))) return false;
  const rows = [];
  const languages = [...LANGS];
  for (const truth of ["C", "W"]) {
    const options = managedAssignments(assignments, new RegExp(`^%__${truth}optL?(\\d+)L?$`), languages);
    const messages = managedAssignments(assignments, new RegExp(`^%__${truth}msg(\\d+)L?$`), languages);
    const data = optionPatternData(options, baseLang());
    if (data.paired) {
      for (let index = 0; index < data.patterns.length; index++) appendImportedRows(rows, String(index + 1).padStart(2, "0"), truth, index, data, messages, languages);
    } else {
      for (const option of options) {
        const single = optionPatternData([option], baseLang());
        appendImportedRows(rows, String(option.slot).padStart(2, "0"), truth, 0, single, messages.filter(item => item.slot === option.slot), languages);
      }
    }
  }
  if (!rows.length) throw new Error("XMLの選択肢を復元できません");
  // Reconstructed XML definitions are authoritative. Keep CASText feedback as
  // a CAS expression; do not stringify the object or flatten option contents.
  const before = JSON.stringify(state.rows);
  state.rows = rows;
  assignFeedbackModesFromValues(rows);
  el.requirePairs.checked = typeof requirePairs === "boolean" ? requirePairs
    : assignments.some(item => optionPattern.test(item.name) && item.expression.includes("%__mcq_pattern_order"));
  el.feedbackByTruth.checked = el.requirePairs.checked && rows.every(row => row.feedback_by_truth);
  return before !== JSON.stringify(rows);
}

function importXmlText(xmlText, filename = "", includeSource = null) {
  const documentNode = new DOMParser().parseFromString(xmlText, "application/xml");
  if (documentNode.querySelector("parsererror")) throw new Error("XMLの構文が不正です");
  const variables = documentNode.querySelector("questionvariables > text")?.textContent || "";
  if (!variables.trim()) throw new Error("questionvariables が見つかりません");
  const metadata = readEditorMetadata(variables);
  let formatFallback = false;
  let questionTextUpdated = false;
  if (metadata) {
    applyAppStateSnapshot(metadata);
    const authoritativeVariables = includeSource?.content ? includeSource.content + "\n" + extractMainVariableSection(variables) : variables;
    questionTextUpdated = reconcileXmlQuestionTexts(authoritativeVariables);
    questionTextUpdated = reconcileXmlChoices(authoritativeVariables, metadata.settings?.requirePairs) || questionTextUpdated;
    if (metadata.schema === "mcq-webapp-editor-v1") formatFallback = restoreEditorFormats(metadata, authoritativeVariables);
    if (!includeSource) {
      const main = extractMainVariableSection(variables);
      const generated = main.match(/\/\*+\s*Generated by mcq-webapp\s*\*+\//);
      if (generated) {
        const body = main.slice(generated.index + generated[0].length);
        const boundary = findManagedAssignmentRanges(body)[0];
        if (boundary) {
          el.qvars.value = withoutTextVariables(body.slice(0, boundary.start)).trim();
          state.qvars = [el.qvars.value];
        }
      }
    }
    if (includeSource) {
      state.includeSource = { ...state.includeSource, ...includeSource };
      el.qvars.value = createIncludeEditSkeleton(includeSource.content);
      state.qvars = [el.qvars.value];
      restoreIncludeDirectory();
      syncIncludeControls();
    }
  } else {
    state.textVariables = [];
    setReferenceInfo("");
    importLegacyQuestionVariables(includeSource?.content || variables, documentNode, filename, variables);
    if (el.castextTemplate) el.castextTemplate.checked = /mcq_template_pre_cas\.(?:mac|txt)/.test(variables);
    state.includeSource = includeSource;
    state.legacyQuestionInputs = {};
    state.includeFilename = includeSource?.filename || basenameFromPath(includeSource?.path) || "";
    restoreIncludeDirectory();
    syncIncludeControls();
  }
  // Executable XML/includes take precedence over editing metadata.
  state.libraryIncludes = Object.fromEntries(libraryIncludeRanges(variables + "\n" + (includeSource?.content || "")).map(item => [item.id, item.url]));
  const importedBase = variables.match(/stack_include\(\s*"([^"\r\n]+\/(?:multilang_library|mcq_template_pre_cas)\.(?:mac|txt))"/);
  if (importedBase) state.libraryBaseUrl = new URL("./", importedBase[1]).href;
  for (const item of manualLibraryIncludes()) delete state.libraryIncludes[item.id];
  // XML declarations are grouped by truth, but the paired editor needs each
  // pattern's C/W rows together. Sort only after restoring original pattern IDs.
  if (el.requirePairs.checked) {
    state.rows.sort((a, b) => Number(a.pattern) - Number(b.pattern)
      || (normalizeTruth(a.truth) === "C" ? 0 : 1) - (normalizeTruth(b.truth) === "C" ? 0 : 1));
  }
  resetDerivedResults();
  renderRows();
  updateCorrectCountControls();
  updateQuestionLanguageVisibility();
  updateBaseLanguageUi();
  updateOutput();
  if (formatFallback) window.mcqNotice?.(uiText("XML本文と編集形式が一致しない項目は、式を保持して読み込みました。"));
  else if (questionTextUpdated) window.mcqNotice?.(uiText("問題文・選択肢・フィードバックをXML本文から読み込みました。"));
  return {
    baseLanguage: baseLang(),
    languages: activeLangs(),
    patterns: groupPatterns().length,
  };
}

function applyAppStateSnapshot(snapshot) {
  if (!snapshot || snapshot.version !== 1 || !Array.isArray(snapshot.rows)) throw new Error("再編集用データが不正です");
  state.libraryIncludes = snapshot.libraryIncludes ? parseLibraryConfig(snapshot.libraryIncludes) : {};
  if (snapshot.libraryBaseUrl) state.libraryBaseUrl = normalizedIncludeBaseUrl(snapshot.libraryBaseUrl);
  el.questionId.value = baseTitle(snapshot.questionId);
  setMode(snapshot.mode === "cb" ? "cb" : "rb");
  el.baseLanguage.value = normalizeLang(snapshot.baseLanguage);
  LANGS.forEach((lang) => {
    el.languageChecks[lang].checked = (snapshot.activeLanguages || []).includes(lang) || lang === el.baseLanguage.value;
    const question = snapshot.questions?.[lang] || {};
    el.questions[lang].value = String(question.value || "");
    state.questionTypes[lang] = question.type === "castext" ? "castext" : normalizeValueType(question.type);
    el.questionModes[lang].value = state.questionTypes[lang];
    el.questions[lang].closest(".question-language-field")?.classList.toggle("cas", state.questionTypes[lang] === "cas");
  });
  state.textVariables = readTextVariables(snapshot.textVariables || []);
  setReferenceInfo(snapshot.referenceInfo);
  state.questionLanguageIndependent = Boolean(snapshot.questionLanguageIndependent);
  state.rows = structuredClone(snapshot.rows);
  el.parameters.value = cleanParameterStatements(snapshot.parameters);
  el.qvars.value = String(snapshot.qvars || "");
  state.qvars = [el.qvars.value];
  if (el.noCorrectOption) el.noCorrectOption.checked = Boolean(snapshot.settings?.noCorrectOption);
  if (el.noIdeaOption) el.noIdeaOption.checked = Boolean(snapshot.settings?.noIdeaOption);
  if (el.radioMultiplePrompt) el.radioMultiplePrompt.checked = Boolean(snapshot.settings?.radioMultiplePrompt);
  if (el.castextTemplate) el.castextTemplate.checked = Boolean(snapshot.settings?.castextTemplate);
  if (el.scoringMethod) el.scoringMethod.value = String(snapshot.settings?.scoringMethod || "1");
  el.numOptions.value = String(snapshot.settings?.numOptions || 2);
  el.numCorrect.value = String(snapshot.settings?.numCorrect ?? 1);
  el.randomCorrect.checked = Boolean(snapshot.settings?.randomCorrect);
  el.correctCounts.value = String(snapshot.settings?.correctCounts || "1, 2");
  el.requirePairs.checked = snapshot.settings?.requirePairs !== false;
  el.feedbackByTruth.checked = Boolean(snapshot.settings?.feedbackByTruth);
  state.rows.forEach((row) => {
    if (typeof row.feedback_by_truth !== "boolean") {
      row.feedback_by_truth = el.requirePairs.checked && Boolean(snapshot.settings?.feedbackByTruth);
    }
  });
  if (el.requirePairs.checked) synchronizeSharedFeedback();
  state.translationsStale = false;
  state.legacyQuestionInputs = snapshot.legacyQuestionInputs || {};
  state.xmlFilename = normalizedXmlFilename(snapshot.xmlFilename || "");
  state.includeFilename = String(snapshot.includeFilename || (snapshot.includeSource?.autoUrl ? "" : snapshot.includeSource?.filename) || "");
  state.includeSource = snapshot.includeSource ? {
    url: String(snapshot.includeSource.url || ""),
    path: String(snapshot.includeSource.path || ""),
    filename: String(snapshot.includeSource.filename || basenameFromPath(snapshot.includeSource.path) || "include.txt"),
    generated: Boolean(snapshot.includeSource.generated),
    autoUrl: Boolean(snapshot.includeSource.autoUrl),
  } : null;
  restoreIncludeDirectory();
  syncIncludeControls();
}

function changeIncludeMode() {
  if (!el.saveVariablesSeparately.checked) {
    state.includeSource = null;
    syncIncludeControls();
    updateOutput();
    return;
  }

  const title = titleForSave();
  if (!title) {
    el.saveVariablesSeparately.checked = false;
    return;
  }
  const filename = selectedIncludeFilename();
  const path = filename;
  let defaultUrl;
  try {
    defaultUrl = publicIncludeUrl(path);
  } catch (error) {
    setStatus(error.message, true);
    el.saveVariablesSeparately.checked = false;
    el.includeBaseUrl.focus();
    return;
  }
  state.includeSource = {
    url: defaultUrl,
    path,
    filename,
    generated: true,
    autoUrl: true,
  };
  syncIncludeControls();
  updateOutput();
  setStatus(`問題変数を ${filename} として保存する設定にしました`);
}

function restoreIncludeDirectory() {
  if (!state.includeSource?.url) return;
  try { el.includeBaseUrl.value = new URL("./", state.includeSource.url).href; }
  catch { /* URL validation reports malformed imported addresses later. */ }
}

function syncIncludeControls() {
  syncIncludeFilename();
  const enabled = Boolean(state.includeSource);
  el.saveVariablesSeparately.checked = enabled;
  el.downloadIncludeButton.hidden = false;
  el.downloadIncludeButton.disabled = !enabled;
}

function normalizeIncludeFilename(value) {
  const stem = cleanId(basenameFromPath(value || "")).replace(/\.txt$/i, "");
  return stem ? `${stem}.txt` : "";
}

function selectedIncludeFilename() {
  return state.includeFilename || (!state.includeSource?.autoUrl && state.includeSource?.filename)
    || (baseTitle(el.questionId.value) ? `${baseTitle(el.questionId.value)}.txt` : "");
}

function syncIncludeFilename() {
  if (el.includeFilename) el.includeFilename.value = selectedIncludeFilename();
  const preview = el.includeUrlFilename;
  if (preview) {
    const filename = selectedIncludeFilename();
    preview.textContent = filename ? encodeURIComponent(filename) : "";
    try { preview.title = filename ? publicIncludeUrl(filename) : ""; }
    catch { preview.title = ""; }
  }
}

function refreshGeneratedIncludeSource() {
  if (!state.includeSource) return;
  const filename = selectedIncludeFilename();
  if (!filename) return;
  if (state.includeSource.autoUrl) {
    const path = filename;
    state.includeSource.url = publicIncludeUrl(path);
    state.includeSource.path = path;
  } else if (filename !== state.includeSource.filename) {
    const url = new URL(state.includeSource.url);
    url.pathname = url.pathname.replace(/[^/]*$/, encodeURIComponent(filename));
    state.includeSource.url = url.href;
    state.includeSource.path = (state.includeSource.path || "").replace(/[^/]*$/, filename);
  }
  state.includeSource.filename = filename;
}

function importLegacyQuestionVariables(variables, documentNode, filename, xmlVariables = variables) {
  const preamble = variables !== xmlVariables ? legacyIncludePreamble(xmlVariables) : { parameters: "", settings: {} };
  el.parameters.value = preamble.parameters;
  const flags = stripMaximaComments(xmlVariables).match(/%_MCQ_FLAGS\s*:\s*\[\s*(?:true|false)\s*,\s*(?:true|false)\s*,\s*(true|false)\s*,\s*(true|false)/);
  const settingsSource = stripMaximaComments(xmlVariables);
  if (el.radioMultiplePrompt) el.radioMultiplePrompt.checked = /%__mcq_rb_cb\s*:\s*"rb2"/.test(settingsSource);
  const literal = (name) => [...settingsSource.matchAll(new RegExp(name + "\\s*:\\s*(true|false|[1-4])\\s*[;$]", "g"))].at(-1)?.[1];
  if (el.noCorrectOption) el.noCorrectOption.checked = (literal("%__mcq_nocorrectopt") || flags?.[2]) === "true";
  if (el.noIdeaOption) el.noIdeaOption.checked = (literal("%__mcq_noidea") || flags?.[1]) === "true";
  if (el.scoringMethod) el.scoringMethod.value = literal("%__mcq_scmethod") || "1";
  el.parameters.value = el.parameters.value.replace(/%__mcq_(?:nocorrectopt|noidea|scmethod)\s*:\s*(?:true|false|[1-4])\s*[;$]/g, "").replace(/%__mcq_nocorrecttrue:is\(%_MCQ_NUM_COPTS=0\);/g, "").trim();
  const main = extractMainVariableSection(variables);
  const uncommented = stripMaximaComments(expandCompactChoices(main));
  const statements = splitMaximaStatements(uncommented);
  const assignments = statements.map(parseMaximaAssignment).filter(Boolean);
  const qtextAssignment = assignments.find((item) => item.name === "%__mcq_qtextL");
  if (!qtextAssignment) throw new Error("%__mcq_qtextL を解析できません");
  const qtextAssoc = extractLanguageAssociation(qtextAssignment.expression);
  if (!qtextAssoc) throw new Error("問題文の多言語連想配列を解析できません");

  const detectedLangs = [...qtextAssoc.keys()].filter((lang) => LANGS.includes(lang));
  const base = detectedLangs.includes("ja") ? "ja" : detectedLangs[0] || "ja";
  el.baseLanguage.value = base;
  LANGS.forEach((lang) => {
    el.languageChecks[lang].checked = detectedLangs.includes(lang) || lang === base;
    const item = qtextAssoc.get(lang);
    if (!item) return;
    const typed = typedFromAst(item);
    el.questions[lang].value = typed.value;
    state.questionTypes[lang] = typed.type;
    el.questionModes[lang].value = typed.type;
  });

  const cOptions = managedAssignments(assignments, /^%__CoptL?(\d+)L?$/, detectedLangs);
  const wOptions = managedAssignments(assignments, /^%__WoptL?(\d+)L?$/, detectedLangs);
  const cMessages = managedAssignments(assignments, /^%__Cmsg(\d+)L?$/, detectedLangs);
  const wMessages = managedAssignments(assignments, /^%__Wmsg(\d+)L?$/, detectedLangs);
  const allLegacyLangs = [...new Set([
    ...detectedLangs,
    ...[...cOptions, ...wOptions, ...cMessages, ...wMessages].flatMap((item) => [...item.assoc.keys()]),
  ])].filter((lang) => LANGS.includes(lang));
  allLegacyLangs.forEach((lang) => { el.languageChecks[lang].checked = true; });
  const cData = optionPatternData(cOptions, base);
  const wData = optionPatternData(wOptions, base);
  const patternCount = Math.max(cData.patterns.length, wData.patterns.length);
  if (!patternCount) throw new Error("選択肢の多言語連想配列を解析できません");

  const rows = [];
  for (let patternIndex = 0; patternIndex < patternCount; patternIndex += 1) {
    const pattern = String(patternIndex + 1).padStart(2, "0");
    appendImportedRows(rows, pattern, "C", patternIndex, cData, cMessages, allLegacyLangs);
    appendImportedRows(rows, pattern, "W", patternIndex, wData, wMessages, allLegacyLangs);
  }
  if (!rows.length) throw new Error("選択肢を復元できません");
  state.rows = rows;

  const managed = /^(?:%__mcq_qtextL|%__[CW](?:optL?|msg)\d+L?|%__mcq_pattern_order)$/;
  if (variables !== xmlVariables) {
    el.qvars.value = createIncludeEditSkeleton(variables);
  } else {
    const qvarStatements = statements.filter((statement) => {
      if (/^\s*if not numberp\(%_MCQ_NUM_(?:OPTS|COPTS)\)/.test(statement)) return false;
      const parsed = parseMaximaAssignment(statement);
      if (!parsed) return statement.trim();
      if (managed.test(parsed.name)) return false;
      if (/^%__mcq_(nocorrectopt|noidea|scmethod)$/.test(parsed.name) && /^(true|false|[1-4])$/.test(parsed.expression)) return false;
      if (parsed.name === "%__mcq_nocorrecttrue" && parsed.expression === "is(%_MCQ_NUM_COPTS=0)") return false;
      return true;
    });
    el.qvars.value = qvarStatements.map((item) => item.trim()).filter(Boolean).join("\n");
  }
  if (/MCQ_CHOICES_BEGIN/.test(main) && variables === xmlVariables) {
    const body = main.split(/\/\*+\s*Generated by mcq-webapp\s*\*+\//)[1] || "";
    const boundary = findManagedAssignmentRanges(body)[0];
    if (boundary) el.qvars.value = body.slice(0, boundary.start).trim();
  }
  state.qvars = [el.qvars.value];

  const xmlName = documentNode.querySelector("question > name > text")?.textContent?.trim();
  el.questionId.value = baseTitle(xmlName || filename);
  setMode(/%__mcq_rb_cb\s*:\s*"cb"/.test(xmlVariables) || documentNode.querySelector('input > type')?.textContent === "checkbox" ? "cb" : "rb");
  const numOptions = preamble.settings["%_MCQ_NUM_OPTS"] || variables.match(/%_MCQ_NUM_OPTS\s*:\s*(\d+)/)?.[1];
  const correctSetting = preamble.settings["%_MCQ_NUM_COPTS"]
    || variables.match(/%_MCQ_NUM_COPTS\s*:\s*(rand\s*\(\s*\[[^\]]+\]\s*\)|\d+)/)?.[1] || "1";
  el.numOptions.value = numOptions || String(Math.min(2, patternCount));
  const correctCounts = correctSetting.match(/^rand\s*\(\s*\[([^\]]+)\]\s*\)$/)?.[1];
  el.numCorrect.value = /^\d+$/.test(correctSetting) ? correctSetting : "1";
  el.randomCorrect.checked = Boolean(correctCounts);
  el.correctCounts.value = correctCounts?.trim() || "1, 2";
  el.requirePairs.checked = cData.paired && wData.paired;
  assignFeedbackModesFromValues(rows);
  el.feedbackByTruth.checked = el.requirePairs.checked && rows.every((row) => row.feedback_by_truth);
  if (el.requirePairs.checked) synchronizeSharedFeedback();
  state.translationsStale = false;
}

function legacyIncludePreamble(xmlVariables) {
  const main = extractMainVariableSection(xmlVariables);
  const match = /\bstack_include\s*\(/.exec(maskMaximaCommentsAndStrings(main));
  if (!match) return { parameters: "", settings: {} };
  const prefix = main.slice(0, match.index);
  const settings = {};
  const parameters = [];
  let start = 0;
  while (start < prefix.length) {
    const end = scanMaximaStatementEnd(prefix, start);
    const statement = prefix.slice(start, end);
    const parsed = parseMaximaAssignment(stripMaximaComments(statement));
    if (parsed && ["%_MCQ_NUM_OPTS", "%_MCQ_NUM_COPTS"].includes(parsed.name)) {
      const supported = parsed.name === "%_MCQ_NUM_OPTS" ? /^\d+$/ : /^(?:\d+|rand\s*\(\s*\[[\d,\s]+\]\s*\))$/;
      if (!supported.test(parsed.expression)) throw new Error(`選択肢設定を解析できません: ${parsed.raw}`);
      settings[parsed.name] = parsed.expression;
      const offset = maskMaximaCommentsAndStrings(statement).indexOf(parsed.name);
      parameters.push(statement.slice(0, offset));
    } else parameters.push(statement);
    start = end;
  }
  return { parameters: cleanParameterStatements(parameters.join("")), settings };
}

function extractMainVariableSection(code) {
  const match = code.match(/MAIN QUESTION VARIABLES[^\n]*\*\/([\s\S]*?)\/\*+\s*END OF MAIN QUESTION VARIABLES/i);
  return match ? match[1] : code;
}

function stripMaximaComments(code) {
  let output = "";
  let quoted = false;
  let escaped = false;
  let commentDepth = 0;
  for (let index = 0; index < code.length; index += 1) {
    const char = code[index];
    const next = code[index + 1];
    if (commentDepth) {
      if (char === "/" && next === "*") { commentDepth += 1; index += 1; }
      else if (char === "*" && next === "/") { commentDepth -= 1; index += 1; }
      continue;
    }
    if (!quoted && char === "/" && next === "*") { commentDepth = 1; index += 1; continue; }
    output += char;
    if (quoted && char === "\\" && !escaped) { escaped = true; continue; }
    if (char === '"' && !escaped) quoted = !quoted;
    escaped = false;
  }
  return output;
}

function splitMaximaStatements(code) {
  const statements = [];
  let start = 0;
  let quoted = false;
  let escaped = false;
  let depth = 0;
  for (let index = 0; index < code.length; index += 1) {
    const char = code[index];
    if (quoted && char === "\\" && !escaped) { escaped = true; continue; }
    if (char === '"' && !escaped) quoted = !quoted;
    escaped = false;
    if (quoted) continue;
    if ("([{ ".includes(char) && char !== " ") depth += 1;
    if (")]}`".includes(char)) depth = Math.max(0, depth - 1);
    if ((char === ";" || char === "$") && depth === 0) {
      statements.push(code.slice(start, index + 1));
      start = index + 1;
    }
  }
  if (code.slice(start).trim()) statements.push(code.slice(start));
  return statements;
}

function parseMaximaAssignment(statement) {
  const match = statement.trim().match(/^([%A-Za-z_][%A-Za-z0-9_]*)\s*:/);
  if (!match) return null;
  return { name: match[1], expression: statement.trim().slice(match[0].length).replace(/[;$]\s*$/, "").trim(), raw: statement };
}

function managedCanonicalName(name) {
  if (name === "%__mcq_qtextL") return "qtext";
  const option = name.match(/^%__([CW])optL?(\d+)L?$/);
  if (option) return `${option[1]}opt${Number(option[2])}`;
  const message = name.match(/^%__([CW])msg(\d+)L?$/);
  if (message) return `${message[1]}msg${Number(message[2])}`;
  return "";
}

function withoutTextVariables(source) {
  return source.replace(/\/\* MCQ_TEXT_VARIABLES_BEGIN \*\/[\s\S]*?\/\* MCQ_TEXT_VARIABLES_END \*\//g, "");
}

function createIncludeEditSkeleton(source) {
  source = withoutTextVariables(source);
  source = source.replace(/\/\* MCQ_CHOICES_BEGIN \*\/[\s\S]*?\/\* MCQ_CHOICES_END \*\//, "/* MCQ_WEBAPP_SLOT:choices */");
  let output = source;
  const ranges = findManagedAssignmentRanges(source);
  ranges.sort((a, b) => b.start - a.start).forEach((range) => {
    output = `${output.slice(0, range.start)}/* MCQ_WEBAPP_SLOT:${range.canonical} */${output.slice(range.end)}`;
  });
  return `${output.trim()}\n`;
}

function findManagedAssignmentRanges(source) {
  const masked = maskMaximaCommentsAndStrings(source);
  const pattern = /%__(?:mcq_qtextL|[CW](?:optL?\d+L?|msg\d+L?))\s*:/g;
  const ranges = [];
  let match;
  while ((match = pattern.exec(masked))) {
    const name = match[0].replace(/\s*:\s*$/, "");
    const canonical = managedCanonicalName(name);
    if (!canonical) continue;
    ranges.push({ start: match.index, end: scanMaximaStatementEnd(source, match.index), canonical, name });
  }
  return ranges;
}

function maskMaximaCommentsAndStrings(source) {
  let output = "";
  let quoted = false;
  let escaped = false;
  let commentDepth = 0;
  for (let index = 0; index < source.length; index += 1) {
    const char = source[index];
    const next = source[index + 1];
    if (commentDepth) {
      if (char === "/" && next === "*") { output += "  "; commentDepth += 1; index += 1; continue; }
      if (char === "*" && next === "/") { output += "  "; commentDepth -= 1; index += 1; continue; }
      output += char === "\n" ? "\n" : " ";
      continue;
    }
    if (!quoted && char === "/" && next === "*") { output += "  "; commentDepth = 1; index += 1; continue; }
    if (quoted) {
      output += char === "\n" ? "\n" : " ";
      if (char === "\\" && !escaped) { escaped = true; continue; }
      if (char === '"' && !escaped) quoted = false;
      escaped = false;
      continue;
    }
    if (char === '"') { quoted = true; output += " "; }
    else output += char;
  }
  return output;
}

function scanMaximaStatementEnd(source, start) {
  let quoted = false;
  let escaped = false;
  let commentDepth = 0;
  let depth = 0;
  for (let index = start; index < source.length; index += 1) {
    const char = source[index];
    const next = source[index + 1];
    if (commentDepth) {
      if (char === "/" && next === "*") { commentDepth += 1; index += 1; }
      else if (char === "*" && next === "/") { commentDepth -= 1; index += 1; }
      continue;
    }
    if (!quoted && char === "/" && next === "*") { commentDepth = 1; index += 1; continue; }
    if (quoted && char === "\\" && !escaped) { escaped = true; continue; }
    if (char === '"' && !escaped) quoted = !quoted;
    escaped = false;
    if (quoted) continue;
    if ("([{ ".includes(char) && char !== " ") depth += 1;
    else if (")]}".includes(char)) depth = Math.max(0, depth - 1);
    else if ((char === ";" || char === "$") && depth === 0) return index + 1;
  }
  return source.length;
}

function managedAssignments(assignments, pattern, fallbackLangs = []) {
  return assignments.map((item) => {
    const match = item.name.match(pattern);
    if (!match) return null;
    const isDirectOption = /^%__[CW]optL?\d+L?$/.test(item.name)
      && !item.expression.trim().startsWith("[")
      && !item.expression.includes("%__mcq_pattern_order");
    let assoc = isDirectOption ? null : extractLanguageAssociation(item.expression);
    const languageIndependent = /^%__(?:C|W)optL?\d+$/.test(item.name);
    if (!assoc) {
      const isOption = /^%__[CW]optL?\d+L?$/.test(item.name);
      const listStart = item.expression.indexOf("[");
      if ((!isOption || item.expression.includes("%__mcq_pattern_order")) && listStart >= 0) {
        try {
          const shared = parseMaximaValue(item.expression, listStart).node;
          assoc = new Map(fallbackLangs.map((lang) => [lang, shared]));
      } catch { /* leave unsupported expressions untouched */ }
      }
      if (!assoc && item.expression.trim()) {
        const shared = { kind: "raw", value: item.expression.trim() };
        assoc = new Map(fallbackLangs.map((lang) => [lang, shared]));
      }
    }
    return assoc ? { ...item, slot: Number(match[1]), assoc, languageIndependent } : null;
  }).filter((item) => item?.assoc).sort((a, b) => a.slot - b.slot);
}

function extractLanguageAssociation(expression) {
  for (let index = 0; index < expression.length; index += 1) {
    if (expression[index] !== "[") continue;
    try {
      const parsed = parseMaximaValue(expression, index);
      if (parsed.node.kind !== "list") continue;
      const entries = parsed.node.items;
      if (!entries.length || !entries.every((entry) => entry.kind === "list" && entry.items[0]?.kind === "string" && LANGS.includes(entry.items[0].value))) continue;
      return new Map(entries.map((entry) => [entry.items[0].value, entry.items[1]]));
    } catch { /* try the next list */ }
  }
  return null;
}

function parseMaximaValue(text, start) {
  let index = skipWhitespace(text, start);
  if (text[index] === '"') {
    let value = "";
    index += 1;
    while (index < text.length) {
      if (text[index] === "\\" && index + 1 < text.length) {
        const escaped = text[index + 1];
        value += escaped === "n" ? "\n" : escaped;
        index += 2;
      } else if (text[index] === '"') {
        return { node: { kind: "string", value }, index: index + 1 };
      } else value += text[index++];
    }
    throw new Error("文字列が閉じていません");
  }
  if (text[index] === "[") {
    const items = [];
    index += 1;
    while (index < text.length) {
      index = skipWhitespace(text, index);
      if (text[index] === "]") {
        index += 1;
        const value = text.slice(skipWhitespace(text, start), index);
        while (text[skipWhitespace(text, index)] === "[") index = skipBalanced(text, skipWhitespace(text, index), "[", "]");
        return { node: { kind: "list", items, value }, index };
      }
      const parsed = parseMaximaValue(text, index);
      items.push(parsed.node);
      index = skipWhitespace(text, parsed.index);
      if (text[index] === ",") index += 1;
      else if (text[index] !== "]") throw new Error("リストの区切りが不正です");
    }
    throw new Error("リストが閉じていません");
  }
  const rawStart = index;
  let depth = 0;
  let quoted = false;
  let escaped = false;
  while (index < text.length) {
    const char = text[index];
    if (quoted && char === "\\" && !escaped) { escaped = true; index += 1; continue; }
    if (char === '"' && !escaped) quoted = !quoted;
    escaped = false;
    if (!quoted) {
      if ("([{ ".includes(char) && char !== " ") depth += 1;
      else if (")]}".includes(char)) {
        if (depth === 0 && char === "]") break;
        depth = Math.max(0, depth - 1);
      } else if (char === "," && depth === 0) break;
    }
    index += 1;
  }
  return { node: { kind: "raw", value: text.slice(rawStart, index).trim() }, index };
}

function skipWhitespace(text, index) {
  while (/\s/.test(text[index] || "")) index += 1;
  return index;
}

function skipBalanced(text, start, open, close) {
  let depth = 0;
  let quoted = false;
  for (let index = start; index < text.length; index += 1) {
    const char = text[index];
    if (char === '"' && text[index - 1] !== "\\") quoted = !quoted;
    if (quoted) continue;
    if (char === open) depth += 1;
    if (char === close && --depth === 0) return index + 1;
  }
  return text.length;
}

function typedFromAst(node) {
  if (!node) return { type: "text", value: "" };
  return node.kind === "string" ? { type: "text", value: node.value } : { type: "cas", value: node.value || "" };
}

function optionPatternData(assignments, base) {
  if (!assignments.length) return { paired: false, patterns: [], languages: new Map(), listExpressions: [], languageIndependent: [] };
  const firstValue = assignments[0].assoc.get(base);
  // Only the legacy randomized exporter uses a list of patterns. A directly
  // assigned list (including a list of lists) is one candidate-list expression.
  const nestedPatterns = assignments[0].expression.includes("%__mcq_pattern_order")
    && firstValue?.kind === "list";
  if (nestedPatterns) {
    return { paired: true, patterns: firstValue.items, languages: assignments[0].assoc, listExpressions: firstValue.items.map(() => true), languageIndependent: firstValue.items.map(() => assignments[0].languageIndependent) };
  }
  return {
    paired: false,
    patterns: assignments.map((item) => item.assoc.get(base)).filter(Boolean),
    languages: new Map(LANGS.map((lang) => [lang, { kind: "list", items: assignments.map((item) => item.assoc.get(lang)).filter(Boolean) }])),
    listExpressions: assignments.map(() => true),
    languageIndependent: assignments.map((item) => item.languageIndependent),
  };
}

function appendImportedRows(target, pattern, truth, patternIndex, optionData, messageAssignments, languages) {
  const basePattern = optionData.patterns[patternIndex];
  const listExpression = Boolean(optionData.listExpressions?.[patternIndex]);
  const baseChoices = basePattern && listExpression ? [basePattern]
    : basePattern?.kind === "list" ? basePattern.items : basePattern ? [basePattern] : [];
  baseChoices.forEach((baseChoice, choiceIndex) => {
    const row = { pattern, truth };
    languages.forEach((lang) => {
      const langRoot = optionData.languages.get(lang);
      const langPattern = optionData.paired ? langRoot?.items?.[patternIndex] : langRoot?.items?.[patternIndex];
      const langChoices = langPattern && listExpression ? [langPattern]
        : langPattern?.kind === "list" ? langPattern.items : langPattern ? [langPattern] : [];
      const choiceNode = langChoices[choiceIndex] || (lang === baseLang() ? baseChoice : null);
      const typedChoice = listExpression && choiceNode
        ? { type: "cas", value: choiceNode.value || "" }
        : typedFromAst(choiceNode);
      row[`choice_${lang}`] = typedChoice.value;
      row[`choice_type_${lang}`] = typedChoice.type;
      row[`choice_list_expr_${lang}`] = Boolean(optionData.listExpressions?.[patternIndex] && typedChoice.type === "cas");
      row.choice_language_independent = Boolean(optionData.languageIndependent?.[patternIndex]);
    });
    target.push(row);
  });
  const firstRow = target.find((row) => row.pattern === pattern && row.truth === truth);
  if (!firstRow) return;
  languages.forEach((lang) => {
    const messages = messageAssignments[0]?.assoc?.get(lang);
    const messageNode = messages?.kind === "list" ? messages.items[patternIndex] : messageAssignments[patternIndex]?.assoc?.get(lang);
    const typedMessage = typedFromAst(messageNode);
    firstRow[`feedback_${lang}`] = typedMessage.value;
    firstRow[`feedback_type_${lang}`] = typedMessage.type;
  });
}

async function readWorkbook(file) {
  if (!window.XLSX) throw new Error("XLSXライブラリ読込待ち");
  const workbook = XLSX.read(await file.arrayBuffer(), { type: "array" });
  const sheet = workbook.Sheets[workbook.SheetNames[0]];
  return XLSX.utils.sheet_to_json(sheet, { header: 1, defval: "", raw: false });
}

async function readDelimited(file) {
  const delimiter = file.name.toLowerCase().endsWith(".tsv") ? "\t" : ",";
  return parseDelimited(await file.text(), delimiter);
}

function parseDelimited(text, delimiter) {
  text = String(text).replace(/^\uFEFF/, "");
  const rows = [];
  let row = [], value = "", quoted = false, closed = false, line = 1;
  const invalid = () => new Error(uiText('CSVの引用符が不正です。引用されたセル内の引用符は二重にしてください（例: ""abc""）。行') + ": " + line);
  for (let i = 0; i < text.length; i += 1) {
    const char = text[i], next = text[i + 1];
    if (quoted) {
      if (char === '"' && next === '"') { value += '"'; i += 1; }
      else if (char === '"') { quoted = false; closed = true; }
      else value += char;
    } else if (char === delimiter) {
      row.push(value); value = ""; closed = false;
    } else if (char === "\n" || char === "\r") {
      row.push(value); rows.push(row); row = []; value = ""; closed = false;
    } else if (char === '"' && !value && !closed) {
      quoted = true;
    } else {
      if (closed || char === '"') throw invalid();
      value += char;
    }
    if (char === "\n" || (char === "\r" && next !== "\n")) line += 1;
    if (char === "\r" && next === "\n" && !quoted) { i += 1; line += 1; }
  }
  if (quoted) throw invalid();
  row.push(value);
  rows.push(row);
  return rows;
}

function applyRecords(records) {
  let meaningful = records.filter((record) => record.some((value) => String(value).trim()));
  const hasTitle = meaningful.some(record => csvRecordKind(record) === "config" && String(record[1] || "").trim().toLowerCase() === "title");
  if (hasTitle) meaningful = meaningful.filter(record => !(csvRecordKind(record) === "config" && ["question_id", "id"].includes(String(record[1] || "").trim().toLowerCase())));
  const version = meaningful.find((record) =>
    csvRecordKind(record) === "config" && String(record[1] || "").trim().toLowerCase() === "csv_schema"
  )?.[2];
  const hasV2Record = meaningful.some((record) => /^(?:option|feedback)\d+[cw]?$/i.test(csvRecordKind(record)));
  const schema = String(version || "").trim();
  if (schema && !["1", "2", "3"].includes(schema)) throw new Error(uiText("未対応のCSV schemaです") + ": " + schema);
  resetCsvImportState();
  // Earlier CSVs relied on the unconditional legacy include in the templates.
  if (!meaningful.some(record => csvRecordKind(record) === "config" && String(record[1]).trim().toLowerCase() === "include_libraries")) {
    state.libraryIncludes = {ky_linear_algebra: defaultLibraryUrl("ky_linear_algebra")};
  }
  const result = ["2", "3"].includes(schema) || hasV2Record
    ? applyCsvV2Records(meaningful, schema === "3" ? 3 : 2)
    : applyLegacyRecords(meaningful);
  const reference = meaningful.findLast(record =>
    csvRecordKind(record) === "config" && String(record[1] || "").trim().toLowerCase() === "reference_info"
  );
  if (reference) setReferenceInfo(reference.slice(2).join(","), true);
  for (const item of manualLibraryIncludes()) delete state.libraryIncludes[item.id];
  syncLibraryControls();
  return result;
}

function csvRecordKind(record) {
  return String(record[0] || "").replace(/^\uFEFF/, "").trim().toLowerCase();
}

function resetDerivedResults() {
  state.evaluationRequestId = (state.evaluationRequestId || 0) + 1;
  state.casEvaluation = { status: "idle", stale: false, variables: [], expressions: {} };
  state.translationsStale = false;
  state.fileTranslationProgress = null;
  for (const key of ["casDiagnostics", "casDiagnosticSummary", "casEvaluationSource", "translationStatus", "stackApiResult", "stackApiStatus"]) {
    if (el[key]) el[key].textContent = "";
  }
  if (el.casEvaluationSource) el.casEvaluationSource.dataset.source = "";
  for (const key of ["casDiagnosticsPanel", "casVariablesPanel", "translationPanel", "stackApiResultPanel"]) {
    if (el[key]) el[key].open = false;
  }
  if (el.casDiagnosticsPanel) el.casDiagnosticsPanel.hidden = true;
  if (el.translationJson) el.translationJson.value = "";
  if (el.xmlOutput) el.xmlOutput.value = "";
  if (el.evaluateCasButton) el.evaluateCasButton.disabled = false;
  if (el.casVariablesBody) renderCasVariables();
  if (el.casEvaluationStatus) setCasEvaluationStatus("未評価", "idle");
}

function clearAllEntries() {
  if (!window.confirm(uiText("すべての問題入力をクリアします。よろしいですか？"))) return;
  resetCsvImportState();
  window.mcqFileTargets?.reset();
  el.languageChecks[baseLang()].checked = true;
  for (const id of ["sourceText", "sampleSearch", "dataFileInput", "xmlFileInput"]) {
    const field = document.getElementById(id);
    if (field) field.value = "";
  }
  renderRows();
  updateCorrectCountControls();
  updateQuestionLanguageVisibility();
  el.xmlOutput.value = "";
  setStatus("すべての問題入力をクリアしました");
  window.mcqNotice?.("すべての問題入力をクリアしました");
}

function resetCsvImportState() {
  setReferenceInfo("");
  state.textVariables = [];
  state.libraryIncludes = {};
  syncLibraryControls();
  state.legacyQuestionInputs = {};
  state.xmlFilename = "";
  if (el.xmlFilename) el.xmlFilename.value = "";
  state.includeFilename = "";
  resetDerivedResults();
  state.rows = [];
  state.qvars = [];
  el.qvars.value = "";
  el.questionId.value = "";
  el.baseLanguage.value = INITIAL_LOCALE;
  setMode("rb", false);
  el.numOptions.value = "2";
  el.numCorrect.value = "1";
  el.randomCorrect.checked = false;
  el.correctCounts.value = "";
  el.requirePairs.checked = false;
  if (el.noCorrectOption) el.noCorrectOption.checked = false;
  if (el.noIdeaOption) el.noIdeaOption.checked = false;
  if (el.radioMultiplePrompt) el.radioMultiplePrompt.checked = false;
  if (el.castextTemplate) el.castextTemplate.checked = false;
  if (el.scoringMethod) el.scoringMethod.value = "1";
  el.parameters.value = "";
  state.includeSource = null;
  syncIncludeControls();
  LANGS.forEach((lang) => {
    el.questions[lang].value = "";
    state.questionTypes[lang] = "text";
    el.questionModes[lang].value = "text";
    el.questions[lang].closest(".question-language-field")?.classList.remove("cas");
    el.languageChecks[lang].checked = false;
  });
  state.questionLanguageIndependent = false;
  el.feedbackByTruth.checked = false;
  syncLibraryControls();
}

function applyCsvV2Records(records, schema = 2) {
  const warnings = [];
  records = prepareCandidateRecords(records, schema, warnings);
  const rows = [];
  const qvars = [];
  const qtexts = new Map();
  const feedback = new Map();
  const seen = new Set();

  records.filter((record) => csvRecordKind(record) === "config").forEach((record) => {
    applyConfig(String(record[1] || "").trim().toLowerCase(), String(record[2] || "").trim());
  });
  const feedbackDefault = parseFeedbackMode(records.find((record) =>
    csvRecordKind(record) === "config" && String(record[1] || "").trim().toLowerCase() === "feedback_by_truth"
  )?.[2]);

  records.filter((record) => csvRecordKind(record) !== "config").forEach((record, recordIndex) => {
    const kind = csvRecordKind(record);
    const type = normalizeCsvValueType(record[1]);
    const language = csvLanguage(record[2], recordIndex + 1, /^option\d+[cw]$/i.test(kind));
    const value = String(record.slice(3).join(",")).trim();
    const optionMatch = kind.match(/^option(\d+)([cw])$/i);
    const feedbackMatch = kind.match(/^feedback(\d+)([cw])?$/i);

    if (kind === "qtextl") {
      assertCsvType(kind, type, ["string", "cas", "castext"], recordIndex + 1);
      const key = language.independent ? "n/a" : language.lang;
      warnDuplicate(seen, `qtextL:${key}`, warnings, recordIndex + 1);
      qtexts.set(key, { type, value, independent: language.independent });
      if (!language.independent) el.languageChecks[language.lang].checked = true;
    } else if (kind === "qvar") {
      assertCsvType(kind, type, ["cas"], recordIndex + 1);
      if (!language.independent) throw new Error(`行 ${recordIndex + 1}: qvar の第3列は n/a にしてください`);
      if (value) qvars.push(value);
    } else if (optionMatch) {
      assertCsvType(kind, type, ["string", "cas", "cas_list"], recordIndex + 1);
      const pattern = normalizePatternId(optionMatch[1]);
      const truth = optionMatch[2].toUpperCase();
      const lang = language.independent ? baseLang() : language.lang;
      let row = rows.find((item) => item.pattern === pattern && item.truth === truth && (item.candidate_id || "") === language.candidate);

      if (!row) {
        row = { pattern, truth, candidate_id: language.candidate, feedback_by_truth: feedbackDefault === "true" };
        rows.push(row);
      }
      if (row.choice_language_independent !== undefined
          && row.choice_language_independent !== language.independent) {
        throw new Error(`行 ${recordIndex + 1}: ${kind} に n/a と言語別の指定は混在できません`);
      }
      row.choice_language_independent = language.independent;
      row.choice_verbatim = type !== "string";
      row[`choice_${lang}`] = value;
      row[`choice_type_${lang}`] = type === "string" ? "text" : "cas";
      row[`choice_list_expr_${lang}`] = type === "cas_list";
      if (!language.independent) el.languageChecks[lang].checked = true;
    } else if (feedbackMatch) {
      assertCsvType(kind, type, ["string", "cas"], recordIndex + 1);
      const pattern = normalizePatternId(feedbackMatch[1]);
      const truth = feedbackMatch[2]?.toUpperCase() || null;
      const key = truth ? `${pattern}:${truth}` : pattern;
      const lang = language.independent ? baseLang() : language.lang;
      warnDuplicate(seen, `${kind}:${language.independent ? "n/a" : lang}`, warnings, recordIndex + 1);
      if (!feedback.has(key)) feedback.set(key, { independent: language.independent });
      const entry = feedback.get(key);
      if (entry.independent !== language.independent) {
        throw new Error(`行 ${recordIndex + 1}: ${kind} に n/a と言語別の指定は混在できません`);
      }
      entry.independent = language.independent;
      entry.feedback_verbatim = type === "cas";
      entry[`feedback_${lang}`] = value;
      entry[`feedback_type_${lang}`] = type === "cas" ? "cas" : "text";
      if (!language.independent) el.languageChecks[lang].checked = true;
    } else if (kind) {
      warnings.push(`行 ${recordIndex + 1}: 未対応の項目 ${record[0]} を無視しました`);
    }
  });

  if (!rows.length) throw new Error("option 行を読み込めませんでした");
  warnings.push(...completeMissingPairs(rows));
  applyCsvV2Feedback(rows, feedback, feedbackDefault, warnings);
  applyImportedQuestionTexts(qtexts, warnings);
  finishRecordImport(rows, qvars);
  if(schema < 3) {
    for(const row of state.rows)for(const lang of activeLangs())if(row[`choice_type_${lang}`]==="cas" && knownChoiceList(row[`choice_${lang}`]))row[`choice_list_expr_${lang}`]=true;
    updateCorrectCountControls();
  }
  warnings.push(...csvCoverageWarnings());
  return { warnings, schema };
}

function normalizeCsvValueType(value) {
  const type = String(value || "").trim().toLowerCase();
  if (["text", "string", "文字列"].includes(type)) return "string";
  if (["cas", "expression", "式"].includes(type)) return "cas";
  if (["list", "cas_list", "caslist"].includes(type)) return "cas_list";
  return type;
}

function assertCsvType(kind, type, allowed, line) {
  if (!allowed.includes(type)) {
    throw new Error(`行 ${line}: ${kind} の型 ${type || "(空欄)"} は使用できません`);
  }
}

function csvLanguage(value, line, candidates = false) {
  const token = String(value || "n/a").trim().toLowerCase() || "n/a";
  const match = token.match(/^(n\/a|[a-z]{2})(?:_?([0-9]+))?$/);
  if (!match || (match[1] !== "n/a" && !LANGS.includes(match[1])) || (match[2] && !candidates)) throw new Error(uiText("不正な言語・候補識別子です") + `: ${value} (${line})`);
  const number = match[2] ? Number(match[2]) : 0;
  if (match[2] && (!Number.isSafeInteger(number) || number < 1)) throw new Error(uiText("候補番号は正の整数にしてください"));
  return { independent: match[1] === "n/a", lang: match[1] === "n/a" ? baseLang() : match[1], candidate: number ? String(number) : "" };
}

// Migrate only legacy CAS literals. Never execute expressions to infer contents.
function prepareCandidateRecords(records, schema, warnings) {
  let prepared = records.map(record => [...record]);
  if (schema < 3) prepared = prepared.flatMap(record => {
    if (!/^(option|feedback)\d+[cw]?$/i.test(csvRecordKind(record))) return [record];
    const type = normalizeCsvValueType(record[1]), value = record.slice(3).join(",");
    if (type === "cas") {
      const text = casExpressionToEditorText(value);
      if (text !== null) return [[record[0], "string", record[2], text]];
    }
    return [record];
  });
  const groups = new Map();
  for (const record of prepared) {
    const kind = csvRecordKind(record), option = /^option\d+[cw]$/i.test(kind);
    if (!option && !/^feedback\d+[cw]?$/i.test(kind)) continue;
    const lang = csvLanguage(record[2], 0, option), type = normalizeCsvValueType(record[1]);
    if (type !== "string" && !lang.independent) warnings.push(uiText("旧CAS式の言語情報を保持しました。自動翻訳の対象外です") + `: ${record[0]} / ${record[2]}`);
    if (!option) continue;
    if (!groups.has(kind)) groups.set(kind, []);
    groups.get(kind).push({record, lang});
  }
  for (const entries of groups.values()) {
    const reserved = entries.reduce((max, item) => Math.max(max, Number(item.lang.candidate)), 0);
    const counts = new Map();
    for (const {lang} of entries) { const key=lang.independent?"n/a":lang.lang; counts.set(key,(counts.get(key)||0)+1); }
    const numbered = reserved > 0 || [...counts.values()].some(n=>n>1);
    const used = new Map(), next = new Map();
    for (const {record,lang} of entries) {
      const key=lang.independent?"n/a":lang.lang;
      if(!used.has(key)) {used.set(key,new Set());next.set(key,reserved+1);}
      let id=lang.candidate;
      if (!id && numbered) {id=String(next.get(key));next.set(key,Number(id)+1);}
      if (used.get(key).has(id)) { id=String(next.get(key));next.set(key,Number(id)+1); }
      if(id!==lang.candidate) warnings.push(uiText("候補番号を自動割当しました。翻訳の対応を確認してください")+`: ${record[0]} / ${record[2]} → ${key}_${String(id).padStart(2,"0")}`);
      used.get(key).add(id);
      record[2]=key+(id?"_"+String(id).padStart(2,"0"):"");
    }
  }
  return prepared;
}

function ensureCandidateIds() {
  const groups=new Map();
  for(const row of state.rows){const key=`${row.pattern}:${row.truth}`;if(!groups.has(key))groups.set(key,[]);groups.get(key).push(row);}
  for(const rows of groups.values()) {
    if(rows.length===1 && !rows[0].candidate_id)continue;
    let max=Math.max(0,...rows.map(row=>Number(row.candidate_id)||0)); const seen=new Set();
    for(const row of rows){if(!row.candidate_id||seen.has(row.candidate_id))row.candidate_id=String(++max);seen.add(row.candidate_id);}
  }
}

function csvCoverageWarnings() {
  try { validateTranslationCoverage(); return []; }
  catch(error) { return [uiText("翻訳が不足しています。CSVは途中保存できます。次回、多言語展開を補ってください")+": "+error.message]; }
}

function warnDuplicate(seen, key, warnings, line) {
  if (seen.has(key)) warnings.push(`行 ${line}: ${key} が重複しているため、後の値を使用しました`);
  seen.add(key);
}

function normalizePatternId(value) {
  const number = Number.parseInt(String(value), 10);
  if (!Number.isFinite(number) || number < 1) throw new Error(`パターン番号 ${value} が不正です`);
  return String(number).padStart(2, "0");
}

function parseFeedbackMode(value) {
  const token = String(value || "").trim().toLowerCase();
  if (token === "mixed") return "mixed";
  return parseBoolean(token) ? "true" : "false";
}

function completeMissingPairs(rows) {
  if (!el.requirePairs.checked) return [];
  const warnings = [];
  const patterns = [...new Set(rows.map((row) => row.pattern))];
  patterns.forEach((pattern) => {
    const patternRows = rows.filter((row) => row.pattern === pattern);
    ["C", "W"].forEach((truth) => {
      if (patternRows.some((row) => row.truth === truth)) return;
      rows.push({
        pattern,
        truth,
        feedback_by_truth: patternRows.some((row) => row.feedback_by_truth),
        choice_language_independent: false,
        [`choice_${baseLang()}`]: "",
        [`choice_type_${baseLang()}`]: "text",
      });
      warnings.push(`パターン ${Number(pattern)} に option${Number(pattern)}${truth} がないため、空欄行を追加しました`);
    });
  });
  return warnings;
}

function applyCsvV2Feedback(rows, feedback, feedbackDefault, warnings) {
  const patterns = [...new Set(rows.map((row) => row.pattern))];
  patterns.forEach((pattern) => {
    const shared = feedback.get(pattern);
    const correct = feedback.get(`${pattern}:C`);
    const wrong = feedback.get(`${pattern}:W`);
    const separate = Boolean(correct || wrong) || (!shared && feedbackDefault === "true");
    if (shared && (correct || wrong)) {
      warnings.push(`パターン ${Number(pattern)} に共通と正解・不正解別のfeedbackが併記されています。正解・不正解別を優先しました`);
    }
    rows.filter((row) => row.pattern === pattern).forEach((row) => {
      row.feedback_by_truth = separate;
      const entry = separate
        ? (feedback.get(`${pattern}:${row.truth}`) || shared)
        : shared;
      if (!entry) return;
      Object.entries(entry).forEach(([key, value]) => {
        if (key.startsWith("feedback_")) row[key] = value;
      });
      row.feedback_language_independent = Boolean(entry.independent);
    });
  });
}

function applyImportedQuestionTexts(qtexts, warnings) {
  const independent = qtexts.get("n/a");
  if (independent && qtexts.size > 1) {
    throw new Error("qtextL に n/a と言語別の指定は混在できません");
  }
  state.questionLanguageIndependent = Boolean(independent);
  const entries = independent ? [[baseLang(), independent]] : [...qtexts.entries()];
  entries.forEach(([lang, item]) => {
    el.questions[lang].value = item.value;
    state.questionTypes[lang] = ["cas", "castext"].includes(item.type) ? item.type : "text";
    el.questionModes[lang].value = state.questionTypes[lang];
    el.questions[lang].closest(".question-language-field")?.classList.toggle("cas", item.type === "cas");
    el.languageChecks[lang].checked = true;
  });
}

function finishRecordImport(rows, qvars) {
  el.languageChecks[baseLang()].checked = true;
  updateQuestionLanguageVisibility();
  state.rows = rows;
  if (el.requirePairs.checked) synchronizeSharedFeedback();
  state.qvars = qvars;
  el.qvars.value = qvars.join("\n");
  state.translationsStale = false;
  updateCorrectCountControls();
}

function applyLegacyRecords(records) {
  const rows = [];
  const feedback = new Map();
  const qvars = [];
  const qtexts = {};
  const feedbackByTruthConfigured = records.some((record) =>
    String(record[0] || "").replace(/^\uFEFF/, "").trim().toLowerCase() === "config"
    && String(record[1] || "").trim().toLowerCase() === "feedback_by_truth"
  );
  el.feedbackByTruth.checked = false;

  records.filter((record) => record.some((value) => String(value).trim())).forEach((record) => {
    const kind = csvRecordKind(record);
    if (kind === "qtextl") {
      const type = isValueType(record[2]) ? normalizeValueType(record[2]) : "text";
      qtexts[normalizeLang(record[1])] = { type, value: String(record.slice(isValueType(record[2]) ? 3 : 2).join(",")).trim() };
    } else if (kind === "qvar") {
      qvars.push(String(record.slice(2).join(",")).trim());
    } else if (kind === "option") {
      const pattern = String(record[1] || "").trim();
      const truth = normalizeTruth(record[2]);
      const hasLang = LANGS.includes(String(record[3] || "").trim().toLowerCase()) && record.length >= 5;
      const lang = hasLang ? normalizeLang(record[3]) : "ja";
      const typeIndex = hasLang ? 4 : 3;
      const rawType = isValueType(record[typeIndex]) ? String(record[typeIndex]).trim().toLowerCase() : "text";
      const type = normalizeValueType(rawType);
      const independenceIndex = typeIndex + (isValueType(record[typeIndex]) ? 1 : 0);
      const independenceToken = String(record[independenceIndex] || "").trim().toLowerCase();
      const hasIndependence = ["independent", "dependent"].includes(independenceToken);
      const choice = String(record.slice(independenceIndex + (hasIndependence ? 1 : 0)).join(",")).trim();
      let row = rows.find((item) => item.pattern === pattern && item.truth === truth && !item[`choice_${lang}`]);
      if (!row) {
        row = { pattern, truth };
        rows.push(row);
      }
      row[`choice_${lang}`] = choice;
      row[`choice_type_${lang}`] = type;
      row[`choice_list_expr_${lang}`] = ["cas_list", "caslist"].includes(rawType);
      if (hasIndependence) row.choice_language_independent = independenceToken === "independent";
    } else if (kind === "feedback") {
      const pattern = String(record[1] || "").trim();
      const truthToken = String(record[2] || "").trim();
      const hasTruth = isTruthToken(truthToken);
      const langIndex = hasTruth ? 3 : 2;
      const hasLang = LANGS.includes(String(record[langIndex] || "").trim().toLowerCase());
      const lang = hasLang ? normalizeLang(record[langIndex]) : "ja";
      const possibleTypeIndex = hasLang ? langIndex + 1 : langIndex;
      const type = isValueType(record[possibleTypeIndex]) ? normalizeValueType(record[possibleTypeIndex]) : "text";
      const valueIndex = possibleTypeIndex + (isValueType(record[possibleTypeIndex]) ? 1 : 0);
      const value = String(record.slice(valueIndex).join(",")).trim();
      const key = hasTruth ? `${pattern}:${normalizeTruth(truthToken)}` : pattern;
      if (!feedback.has(key)) feedback.set(key, {});
      feedback.get(key)[`feedback_${lang}`] = value;
      feedback.get(key)[`feedback_type_${lang}`] = type;
    } else if (kind === "config") {
      applyConfig(String(record[1] || "").trim().toLowerCase(), String(record.slice(2).join(",")).trim());
    }
  });

  rows.forEach((row) => {
    Object.assign(row, feedback.get(`${row.pattern}:${row.truth}`) || feedback.get(row.pattern) || {});
    row.feedback_by_truth = feedbackByTruthConfigured
      ? el.feedbackByTruth.checked
      : feedback.has(`${row.pattern}:C`) || feedback.has(`${row.pattern}:W`);
  });
  if (!rows.length) throw new Error("option 行を読み込めませんでした");
  const warnings = completeMissingPairs(rows);
  LANGS.forEach((lang) => {
    if (qtexts[lang] != null) {
      el.questions[lang].value = qtexts[lang].value;
      state.questionTypes[lang] = qtexts[lang].type;
      el.questionModes[lang].value = qtexts[lang].type;
      el.questions[lang].closest(".question-language-field")?.classList.toggle("cas", qtexts[lang].type === "cas");
      el.languageChecks[lang].checked = true;
    }
  });
  updateQuestionLanguageVisibility();
  state.rows = rows;
  if (el.requirePairs.checked) synchronizeSharedFeedback();
  state.qvars = qvars;
  el.qvars.value = qvars.join("\n");
  state.translationsStale = false;
  updateCorrectCountControls();
  return { warnings, schema: 1 };
}

function applyConfig(key, value) {
  if (key === "text_variables") state.textVariables = readTextVariables(JSON.parse(value));
  if (key === "library_base_url") state.libraryBaseUrl = normalizedIncludeBaseUrl(value);
  if (key === "include_libraries") state.libraryIncludes = parseLibraryConfig(value);
  if (key === "xml_filename") state.xmlFilename = normalizedXmlFilename(value);
  if (key === "legacy_question_inputs") state.legacyQuestionInputs = value ? JSON.parse(value) : {};
  if (key === "radio_multiple_prompt" && el.radioMultiplePrompt) el.radioMultiplePrompt.checked = parseBoolean(value);
  if (key === "include_filename") state.includeFilename = normalizeIncludeFilename(value);
  if (key === "nocorrectopt") el.noCorrectOption.checked = parseBoolean(value);
  if (key === "castext_template" && el.castextTemplate) el.castextTemplate.checked = parseBoolean(value);
  if (key === "noidea") el.noIdeaOption.checked = parseBoolean(value);
  if (key === "scmethod") {
    if (!["1", "2", "3", "4"].includes(value)) throw new Error("採点方式は1〜4を指定してください");
    el.scoringMethod.value = value;
  }
  if (key === "parameters") el.parameters.value = cleanParameterStatements(value);
  if (["title", "question_id", "id"].includes(key)) el.questionId.value = baseTitle(value);
  if (key === "mode") setMode(value.toLowerCase().startsWith("c") ? "cb" : "rb");
  if (key === "num_options") el.numOptions.value = value;
  if (key === "num_correct") el.numCorrect.value = value;
  if (key === "random_correct") el.randomCorrect.checked = parseBoolean(value);
  if (key === "correct_counts") el.correctCounts.value = value;
  if (key === "require_pairs") el.requirePairs.checked = parseBoolean(value);
  if (key === "feedback_by_truth") el.feedbackByTruth.checked = parseBoolean(value);
  if (key === "languages") {
    const selected = String(value).split(/[\s,]+/).map((lang) => lang.trim().toLowerCase()).filter(Boolean);
    LANGS.forEach((lang) => { el.languageChecks[lang].checked = selected.includes(lang); });
  }
  if (key === "base_language") {
    el.baseLanguage.value = normalizeLang(value);
    el.languageChecks[el.baseLanguage.value].checked = true;
    updateBaseLanguageUi();
    updateQuestionLanguageVisibility();
  }
}

function downloadSampleCsv() {
  const records = [
    ["config", "csv_schema", "2"],
    ["config", "title", "sample-mcq"],
    ["config", "mode", state.mode],
    ["config", "num_options", "2"],
    ["config", "num_correct", "1"],
    ["config", "random_correct", el.randomCorrect.checked ? "true" : "false"],
    ["config", "correct_counts", el.correctCounts.value],
    ["config", "nocorrectopt", el.noCorrectOption?.checked ? "true" : "false"],
    ["config", "legacy_question_inputs", JSON.stringify(state.legacyQuestionInputs || {})],
    ["config", "radio_multiple_prompt", el.radioMultiplePrompt?.checked ? "true" : "false"],
    ["config", "noidea", el.noIdeaOption?.checked ? "true" : "false"],
    ["config", "include_filename", state.includeFilename || ""],
    ["config", "include_libraries", JSON.stringify(effectiveLibraryIncludes())],
    ["config", "library_base_url", state.libraryBaseUrl || DEFAULT_INCLUDE_BASE_URL],
    ["config", "xml_filename", state.xmlFilename || ""],
    ["config", "castext_template", el.castextTemplate?.checked ? "true" : "false"],
    ["config", "scmethod", el.scoringMethod?.value || "1"],
    ["config", "require_pairs", el.requirePairs.checked ? "true" : "false"],
    ["config", "feedback_by_truth", el.requirePairs.checked ? "mixed" : "true"],
    ["config", "base_language", baseLang()],
    ["qtextL", "string", "ja", el.requirePairs.checked ? DEFAULT_QUESTION_TEXTS.ja : "次の方程式の解に関する主張について正しいものを __SELTYPE__。"],
    ["qtextL", "string", "en", el.requirePairs.checked ? DEFAULT_QUESTION_TEXTS.en : "__SELTYPE__ correct statements about solutions of equations."],
    ["qvar", "cas", "n/a", "aa1:rand([1, 2, 3])"],
    ["qvar", "cas", "n/a", "aa2:rand([3, 4, 5])"],
  ];
  if (el.requirePairs.checked) {
    records.push(
      ["option1C", "string", "ja", "太陽は恒星である"],
      ["option1W", "string", "ja", "太陽は惑星である"],
      ["feedback1", "string", "ja", "太陽は自ら光を放つ恒星です。"],
      ["option2C", "string", "ja", "地球は惑星である"],
      ["option2W", "string", "ja", "地球は恒星である"],
      ["feedback2C", "string", "ja", "地球は太陽の周りを公転する惑星です。"],
      ["feedback2W", "string", "ja", "地球は恒星ではなく、太陽の周りを公転する惑星です。"]
    );
  } else {
    records.push(
      ["option1C", "cas_list", "n/a", '["\\(x^2=1\\) の解は \\(x=1,-1\\) である", "\\(x^2-1=0\\) の解は \\(x=\\pm1\\) である"]'],
      ["feedback1C", "string", "ja", "因数分解すると \\((x-1)(x+1)=0\\) です。"],
      ["option2W", "cas_list", "n/a", '["\\(x^2=1\\) の解は \\(x=1\\) だけである", "\\(x^2-1=0\\) の解は正の数だけである"]'],
      ["feedback2W", "string", "ja", "負の解 \\(x=-1\\) もあります。"]
    );
  }
  downloadText("mcq_sample.csv", csvText(records), "text/csv;charset=utf-8");
}

async function downloadProjectZip() {
  const title = titleForSave();
  if (!title) return;
  try {
    compactCandidatesForSave();
    const files = { 'question.csv': csvText(currentCsvRecords(title)) };
    try { files['question.xml'] = generateXml(); } catch { /* A draft can resume from CSV. */ }
    const response = await fetch(webappUrl('/api/project-export'), {
      method: 'POST', headers: {'Content-Type': 'application/json'},
      body: JSON.stringify({files})
    });
    if (!response.ok) throw new Error((await response.json()).error);
    const url = URL.createObjectURL(await response.blob());
    const link = document.createElement('a');
    link.href = url; link.download = title + '-project.zip'; link.click();
    setTimeout(() => URL.revokeObjectURL(url), 1000);
  } catch (error) { setStatus(error.message, true); }
}

async function downloadCurrentCsv(overwrite = false) {
  const title = titleForSave();
  if (!title) return;
  try {
    compactCandidatesForSave();
    const records = currentCsvRecords(title);
    const warnings = csvCoverageWarnings();
    const filename = `${title}.csv`;
    const saved = await window.mcqSaveQuestionFile("csv", filename, csvText(records), "text/csv;charset=utf-8", overwrite);
    if (!saved) return;
    setStatus([saved.downloaded ? `${saved.name} のダウンロードを開始しました。保存状況はブラウザで確認してください` : `${saved.name} ${uiText("を保存しました")}`, ...warnings].join("\n"));
  } catch (error) {
    setStatus(`CSVを保存できません: ${error.message}`, true);
  }
}

function currentCsvRecords(title) {
  ensureCandidateIds();
  const records = csvSettingsAndFeedbackRecords(title);
  for (const row of state.rows) {
    const name=`option${csvPatternToken(row.pattern)}${normalizeTruth(row.truth)}`;
    const langs=row.choice_language_independent?["n/a"]:activeLangs();
    for(const token of langs) {
      const lang=token==="n/a"?baseLang():token;
      const item=localizedTyped(row,"choice",lang);
      const label=token+(row.candidate_id?"_"+String(row.candidate_id).padStart(2,"0"):"");
      // Keep explicit empty candidates, including incomplete translations.
      records.push([name,item.listExpression?"list":item.type==="cas"?"cas":"string",label,item.value]);
    }
  }
  // Keep settings and question variables in their existing order; group editable
  // choices and feedback by numeric pattern, preserving each item's candidate order.
  const header = [];
  const patterns = [];
  for (const record of records) {
    const match = record[0].match(/^(option|feedback)(\d+)([CW])?$/);
    if (!match) header.push(record);
    else patterns.push({ record, pattern: Number(match[2]),
      order: (match[1] === "option" ? 0 : 2) + (match[3] === "W" ? 1 : 0) });
  }
  patterns.sort((a, b) => a.pattern - b.pattern || a.order - b.order);
  return header.concat(patterns.map(item => item.record));
}

function csvSettingsAndFeedbackRecords(title) {
  const records = [
    ["config", "csv_schema", "3"],
    ["config", "title", title],
    ...(state.referenceInfo ? [["config", "reference_info", state.referenceInfo]] : []),
    ...(state.textVariables?.length ? [["config", "text_variables", JSON.stringify(state.textVariables)]] : []),
    ["config", "mode", state.mode],
    ["config", "num_options", el.numOptions.value],
    ["config", "num_correct", el.numCorrect.value],
    ["config", "random_correct", el.randomCorrect.checked ? "true" : "false"],
    ["config", "correct_counts", el.correctCounts.value],
    ["config", "nocorrectopt", el.noCorrectOption?.checked ? "true" : "false"],
    ["config", "legacy_question_inputs", JSON.stringify(state.legacyQuestionInputs || {})],
    ["config", "radio_multiple_prompt", el.radioMultiplePrompt?.checked ? "true" : "false"],
    ["config", "noidea", el.noIdeaOption?.checked ? "true" : "false"],
    ["config", "include_filename", state.includeFilename || ""],
    ["config", "include_libraries", JSON.stringify(effectiveLibraryIncludes())],
    ["config", "library_base_url", state.libraryBaseUrl || DEFAULT_INCLUDE_BASE_URL],
    ["config", "xml_filename", state.xmlFilename || ""],
    ["config", "castext_template", el.castextTemplate?.checked ? "true" : "false"],
    ["config", "scmethod", el.scoringMethod?.value || "1"],
    ["config", "require_pairs", el.requirePairs.checked ? "true" : "false"],
    ["config", "feedback_by_truth", feedbackModeConfigValue()],
    ["config", "base_language", baseLang()],
    ["config", "languages", activeLangs().join(",")],
    ...(cleanParameterStatements(el.parameters.value) ? [["config", "parameters", cleanParameterStatements(el.parameters.value)]] : []),
  ];

  const questionLanguages = state.questionLanguageIndependent ? ["n/a"] : activeLangs();
  questionLanguages.forEach((langToken) => {
    const lang = langToken === "n/a" ? baseLang() : langToken;
    const value = el.questions[lang].value.trim();
    if (value) records.push(["qtextL", csvValueType(state.questionTypes[lang]), langToken, value]);
  });
  state.qvars
    .map((expression) => String(expression).trim())
    .filter(Boolean)
    .forEach((expression) => records.push(["qvar", "cas", "n/a", expression]));

  const writtenFeedback = new Set();
  state.rows.forEach((row) => {
    const key = feedbackGroupKey(row);
    if (writtenFeedback.has(key)) return;
    writtenFeedback.add(key);
    const groupRows = state.rows.filter((candidate) => feedbackGroupKey(candidate) === key);
    const independent = groupRows.some((candidate) => candidate.feedback_language_independent);
    const languages = independent ? ["n/a"] : activeLangs();
    languages.forEach((langToken) => {
      const lang = langToken === "n/a" ? baseLang() : langToken;
      const source = groupRows.find((candidate) => String(candidate[`feedback_${lang}`] || "").trim());
      const value = String(source?.[`feedback_${lang}`] || "").trim();
      if (!value) return;
      const suffix = el.requirePairs.checked && !patternFeedbackSeparate(row)
        ? ""
        : normalizeTruth(row.truth);
      records.push([
        `feedback${csvPatternToken(row.pattern)}${suffix}`,
        csvValueType(source?.[`feedback_type_${lang}`]),
        langToken,
        value,
      ]);
    });
  });
  return records;
}

function csvValueType(type, listExpression = false) {
  if (listExpression) return "cas_list";
  if (type === "castext") return "castext";
  return type === "cas" ? "cas" : "string";
}

function csvPatternToken(value) {
  const token = String(value || "").trim();
  if (!/^\d+$/.test(token) || Number(token) < 1) {
    throw new Error(`パターン番号 ${token || "(空欄)"} は正の整数にしてください`);
  }
  return String(Number(token));
}

function csvLine(values) {
  return values.map((value) => `"${String(value).replace(/"/g, '""')}"`).join(",");
}

function csvText(records) {
  return `\ufeff${records.map(csvLine).join("\n")}`;
}

async function downloadXml(overwrite = false) {
  const title = titleForSave();
  if (!title) return;
  try {
    compactCandidatesForSave();
    const xml = generateXml();
    if(window.MCQ_QBANK_SAVE_CLOSE){await window.MCQ_QBANK_SAVE_CLOSE();return;}
    el.xmlOutput.value = xml;
    syncXmlFilename();
    const filename = normalizedXmlFilename(state.xmlFilename) || `${xmlFileStem(title)}.xml`;
    const saved = await window.mcqSaveQuestionFile("xml", filename, xml, "application/xml;charset=utf-8", overwrite);
    if (!saved) return;
    setStatus(saved.downloaded ? `${saved.name} のダウンロードを開始しました。保存状況はブラウザで確認してください` : `${saved.name} ${uiText("を保存しました")}`);
  } catch (error) {
    setStatus(`XMLを保存できません: ${error.message}`, true);
  }
}

function downloadIncludeFile() {
  if (!state.includeSource) {
    setStatus("includeファイルを使用するXMLが読み込まれていません", true);
    return;
  }
  try {
    if (!selectedIncludeFilename() && !titleForSave()) return;
    refreshGeneratedIncludeSource();
    const filename = selectedIncludeFilename();
    downloadText(filename, generateIncludeFileContent(), "text/plain;charset=utf-8");
    setStatus(`${filename} のダウンロードを開始しました。保存状況はブラウザで確認してください`);
  } catch (error) {
    setStatus(`includeファイルを保存できません: ${error.message}`, true);
  }
}

function titleForSave() {
  let value = el.questionId.value.trim();
  if (!value) {
    value = window.prompt(uiText("タイトルが未入力です。保存するファイルのタイトルを入力してください。"), "MCQ_sampleXYZ")?.trim() || "";
    if (!value) {
      setStatus("タイトルが未入力のため保存を中止しました", true);
      el.questionId.focus();
      return "";
    }
    el.questionId.value = value;
    updateOutput();
  }
  const title = baseTitle(value);
  if (!title) {
    setStatus("保存に使用できるタイトルを入力してください", true);
    el.questionId.focus();
    return "";
  }
  if (el.questionId.value !== title) {
    el.questionId.value = title;
    updateOutput();
  }
  return title;
}

async function copyCasDebugCode() {
  await window.mcqCopyText(el.qvars.value);
}

function generateIncludeFileContent() {
  if (state.includeSource?.generated) return `${generateVariableBlock(false).trim()}\n`;
  const generated = generateVariableBlock(false);
  const choiceBlock = generated.match(/\/\* MCQ_CHOICES_BEGIN \*\/[\s\S]*?\/\* MCQ_CHOICES_END \*\//)?.[0];
  const generatedAssignments = splitMaximaStatements(stripMaximaComments(choiceBlock ? generated.replace(choiceBlock, "") : generated))
    .map(parseMaximaAssignment)
    .filter(Boolean);
  const managed = new Map();
  if (choiceBlock) managed.set("choices", choiceBlock);
  generatedAssignments.forEach((assignment) => {
    const canonical = managedCanonicalName(assignment.name);
    if (canonical) managed.set(canonical, assignment.raw.trim());
  });

  if (state.textVariables?.length && managed.has("qtext")) {
    managed.set("qtext", [...textVariableLines(), managed.get("qtext")].join("\n"));
  }
  let output = el.qvars.value;

  const used = new Set();
  output = output.replace(/\/\*\s*MCQ_WEBAPP_SLOT:([A-Za-z0-9]+)\s*\*\//g, (marker, canonical) => {
    const replacement = managed.get(canonical);
    if (!replacement) return marker;
    used.add(canonical);
    return replacement;
  });

  const additions = [...managed.entries()].filter(([canonical]) => !used.has(canonical)).map(([, statement]) => statement);
  if (additions.length) {
    const eofIndex = output.search(/\/\*+\s*EOF/i);
    const insertion = `\n\n${additions.join("\n\n")}\n`;
    output = eofIndex >= 0
      ? `${output.slice(0, eofIndex)}${insertion}${output.slice(eofIndex)}`
      : `${output.trimEnd()}${insertion}`;
  }
  return `${output.trim()}\n`;
}

function downloadText(filename, text, type) {
  const blob = new Blob([text], { type });
  const url = URL.createObjectURL(blob);
  const anchor = document.createElement("a");
  anchor.href = url;
  anchor.download = filename;
  anchor.click();
  URL.revokeObjectURL(url);
}

function normalizeTruth(value) {
  return ["c", "correct", "true", "1", "正解", "真"].includes(String(value ?? "").trim().toLowerCase()) ? "C" : "W";
}

function isTruthToken(value) {
  return ["c", "w", "correct", "wrong", "true", "false", "1", "0", "正解", "誤答", "真", "偽"]
    .includes(String(value ?? "").trim().toLowerCase());
}

function parseBoolean(value) {
  return ["true", "1", "yes", "on", "必須"].includes(String(value ?? "").trim().toLowerCase());
}

function isValueType(value) {
  return ["text", "string", "cas", "cas_list", "caslist", "expression", "式", "文字列"].includes(String(value ?? "").trim().toLowerCase());
}

function normalizeValueType(value) {
  return ["cas", "cas_list", "caslist", "expression", "式"].includes(String(value ?? "").trim().toLowerCase()) ? "cas" : "text";
}
function normalizeLang(value) {
  const lang = String(value || "ja").trim().toLowerCase();
  return LANGS.includes(lang) ? lang : "ja";
}

function positiveInt(value, label) {
  const number = Number.parseInt(value, 10);
  if (!Number.isFinite(number) || number < 1) throw new Error(`${label}が不正です`);
  return number;
}

function nonNegativeInt(value, label) {
  const number = Number.parseInt(value, 10);
  if (!Number.isFinite(number) || number < 0) throw new Error(`${label}が不正です`);
  return number;
}

function cleanId(value) {
  return String(value || "").trim().replace(/[^\w.-]+/g, "_");
}

function baseTitle(value) {
  return cleanId(basenameFromPath(value))
    .replace(/\.(?:xml|csv|txt)$/i, "")
    .replace(/^001\./i, "")
    .replace(/-(?:cb|rb2?)$/i, "");
}

function normalizedXmlFilename(value) {
  const name = basenameFromPath(String(value || "")).replace(/[\x00-\x1f<>:"|?*]/g, "_").trim();
  return name ? name.replace(/\.xml$/i, "") + ".xml" : "";
}

function syncXmlFilename() {
  if (!el.xmlFilename) return;
  el.xmlFilename.value = state.xmlFilename || (baseTitle(el.questionId.value) ? `${xmlFileStem(el.questionId.value)}.xml` : "");
}

function xmlFileStem(title) {
  return `001.${baseTitle(title)}-${state.mode === "cb" ? "cb" : el.radioMultiplePrompt?.checked ? "rb2" : "rb"}`;
}

function escapeXml(value) {
  return String(value).replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;");
}

function upperFirst(value) {
  return value.charAt(0).toUpperCase() + value.slice(1);
}

function nextPattern(truth = null) {
  const maximum = patternLimit(truth);
  const used = new Set(state.rows.filter(row => !truth || normalizeTruth(row.truth) === truth).map(row => Number(row.pattern)));
  for (let n = 1; n <= maximum; n++) {
    if (!used.has(n)) return String(n).padStart(2, "0");
  }
  setStatus(uiText("パターン番号がテンプレートの上限を超えています。"), true);
  return null;
}

function setStatus(message, isError = false, isWarning = false) {
  el.statusLine.textContent = message;
  if (isError || /コピー|読み込|保存/.test(message)) window.mcqNotice?.(message, isError);
  el.statusLine.classList.toggle("error", isError);
  el.statusLine.classList.toggle("warning", !isError && isWarning);
}
