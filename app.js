
const STORAGE_KEY = "dogCareLedger.v1";
const CACHE_VERSION = "20260410";
const DEFAULT_PROFILE = {
  name: "Your Dog",
  breed: "",
  birthdate: "",
  weight: "",
  careFocus: ""
};

const PRESETS = {
  walk: {
    label: "Walk",
    icon: "🐾",
    category: "movement",
    title: "Walk",
    fields: ["movementType", "durationMin", "intensity", "social", "notes"],
    defaults: { movementType: "walk", durationMin: 20, intensity: "medium", social: "solo" }
  },
  park: {
    label: "Park / Play",
    icon: "🎾",
    category: "movement",
    title: "Dog park / play",
    fields: ["movementType", "durationMin", "intensity", "social", "notes"],
    defaults: { movementType: "park_play", durationMin: 30, intensity: "high", social: "dogs" }
  },
  meal: {
    label: "Meal",
    icon: "🥣",
    category: "nutrition",
    title: "Meal",
    fields: ["nutritionType", "item", "amount", "appetite", "notes"],
    defaults: { nutritionType: "meal", appetite: "good" }
  },
  water: {
    label: "Water",
    icon: "💧",
    category: "nutrition",
    title: "Water",
    fields: ["nutritionType", "amount", "notes"],
    defaults: { nutritionType: "water", amount: "Drank / refreshed bowl" }
  },
  sleep: {
    label: "Nap / Sleep",
    icon: "😴",
    category: "rest",
    title: "Nap / sleep",
    fields: ["restType", "durationMin", "quality", "interruptions", "notes"],
    defaults: { restType: "nap", durationMin: 60, quality: "good" }
  },
  medication: {
    label: "Medication",
    icon: "💊",
    category: "medication",
    title: "Medication",
    fields: ["medicationName", "dose", "notes"],
    defaults: {}
  },
  bathroom: {
    label: "Bathroom",
    icon: "🚽",
    category: "bathroom",
    title: "Bathroom",
    fields: ["bathroomType", "stoolQuality", "urgency", "notes"],
    defaults: { bathroomType: "both", stoolQuality: "normal", urgency: "normal" }
  },
  behavior: {
    label: "Behavior",
    icon: "🧠",
    category: "behavior",
    title: "Behavior note",
    fields: ["behaviorTag", "severity", "trigger", "notes"],
    defaults: { behaviorTag: "playful", severity: "mild" }
  },
  observation: {
    label: "Observation",
    icon: "📝",
    category: "observation",
    title: "Observation",
    fields: ["observationType", "notes"],
    defaults: { observationType: "general" }
  }
};

const SELECT_OPTIONS = {
  movementType: [
    ["walk", "Walk"],
    ["park_play", "Dog park / play"],
    ["fetch", "Fetch"],
    ["training", "Training"],
    ["hike", "Hike"],
    ["yard", "Yard time"],
    ["other", "Other"]
  ],
  intensity: [
    ["low", "Low"],
    ["medium", "Medium"],
    ["high", "High"]
  ],
  social: [
    ["solo", "Solo"],
    ["dogs", "With dogs"],
    ["people", "With people"],
    ["mixed", "Mixed"]
  ],
  nutritionType: [
    ["meal", "Meal"],
    ["treat", "Treat"],
    ["water", "Water"],
    ["supplement", "Supplement"]
  ],
  appetite: [
    ["poor", "Poor"],
    ["okay", "Okay"],
    ["good", "Good"],
    ["eager", "Eager"]
  ],
  restType: [
    ["overnight_sleep", "Overnight sleep"],
    ["nap", "Nap"],
    ["restless_sleep", "Restless sleep"]
  ],
  quality: [
    ["poor", "Poor"],
    ["okay", "Okay"],
    ["good", "Good"]
  ],
  bathroomType: [
    ["pee", "Pee"],
    ["poop", "Poop"],
    ["both", "Both"]
  ],
  stoolQuality: [
    ["normal", "Normal"],
    ["soft", "Soft"],
    ["loose", "Loose"],
    ["hard", "Hard"],
    ["n/a", "N/A"]
  ],
  urgency: [
    ["low", "Low"],
    ["normal", "Normal"],
    ["high", "High"]
  ],
  behaviorTag: [
    ["calm", "Calm"],
    ["playful", "Playful"],
    ["anxious", "Anxious"],
    ["reactive", "Reactive"],
    ["clingy", "Clingy"],
    ["withdrawn", "Withdrawn"],
    ["destructive", "Destructive"],
    ["vocal", "Vocal"],
    ["focused", "Focused"],
    ["tired", "Tired"],
    ["other", "Other"]
  ],
  severity: [
    ["mild", "Mild"],
    ["moderate", "Moderate"],
    ["high", "High"]
  ],
  observationType: [
    ["general", "General"],
    ["health", "Health"],
    ["social", "Social"],
    ["training", "Training"],
    ["appetite", "Appetite"],
    ["energy", "Energy"]
  ]
};

const state = loadState();
let activeView = "today";
let deferredInstallPrompt = null;

const ui = {
  appTitle: document.getElementById("appTitle"),
  subtitle: document.getElementById("subtitle"),
  todayDogName: document.getElementById("todayDogName"),
  todayDateLabel: document.getElementById("todayDateLabel"),
  summaryDate: document.getElementById("summaryDate"),
  summaryGrid: document.getElementById("summaryGrid"),
  quickGrid: document.getElementById("quickGrid"),
  watchCard: document.getElementById("watchCard"),
  todayTimeline: document.getElementById("todayTimeline"),
  timelineDate: document.getElementById("timelineDate"),
  timelineFilter: document.getElementById("timelineFilter"),
  timelineSearch: document.getElementById("timelineSearch"),
  timelineList: document.getElementById("timelineList"),
  patternRange: document.getElementById("patternRange"),
  patternMetrics: document.getElementById("patternMetrics"),
  exerciseBars: document.getElementById("exerciseBars"),
  behaviorBars: document.getElementById("behaviorBars"),
  appetiteBars: document.getElementById("appetiteBars"),
  thoughtsList: document.getElementById("thoughtsList"),
  profileForm: document.getElementById("profileForm"),
  entryDialog: document.getElementById("entryDialog"),
  entryForm: document.getElementById("entryForm"),
  entryDialogTitle: document.getElementById("entryDialogTitle"),
  dynamicFields: document.getElementById("dynamicFields"),
  deleteEntryBtn: document.getElementById("deleteEntryBtn"),
  duplicateEntryBtn: document.getElementById("duplicateEntryBtn"),
  closeEntryDialogBtn: document.getElementById("closeEntryDialogBtn"),
  thoughtDialog: document.getElementById("thoughtDialog"),
  thoughtForm: document.getElementById("thoughtForm"),
  thoughtDialogTitle: document.getElementById("thoughtDialogTitle"),
  deleteThoughtBtn: document.getElementById("deleteThoughtBtn"),
  closeThoughtDialogBtn: document.getElementById("closeThoughtDialogBtn"),
  installBtn: document.getElementById("installBtn"),
  themeToggleBtn: document.getElementById("themeToggleBtn")
};

boot();

function boot() {
  applyTheme(state.theme || "dark");
  bindEvents();
  seedProfileForm();
  renderQuickGrid();
  renderAll();
  registerServiceWorker();
}

function loadState() {
  const fallback = {
    profile: { ...DEFAULT_PROFILE },
    theme: "dark",
    entries: [],
    thoughts: []
  };
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return fallback;
    const parsed = JSON.parse(raw);
    return {
      ...fallback,
      ...parsed,
      profile: { ...DEFAULT_PROFILE, ...(parsed.profile || {}) },
      entries: Array.isArray(parsed.entries) ? parsed.entries : [],
      thoughts: Array.isArray(parsed.thoughts) ? parsed.thoughts : []
    };
  } catch (error) {
    console.error("Failed to parse local data", error);
    return fallback;
  }
}

function persist() {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
}

function bindEvents() {
  document.querySelectorAll(".tab").forEach((button) => {
    button.addEventListener("click", () => setActiveView(button.dataset.view));
  });

  document.getElementById("quickAddBtn").addEventListener("click", () => openEntryDialog("walk"));
  document.getElementById("goTimelineBtn").addEventListener("click", () => setActiveView("timeline"));
  document.getElementById("newThoughtBtn").addEventListener("click", () => openThoughtDialog());

  ui.timelineDate.value = toDateInputValue(new Date());
  ui.timelineDate.addEventListener("change", renderTimeline);
  ui.timelineFilter.addEventListener("change", renderTimeline);
  ui.timelineSearch.addEventListener("input", renderTimeline);
  ui.patternRange.addEventListener("change", renderPatterns);

  ui.profileForm.addEventListener("submit", handleProfileSave);
  document.getElementById("exportJsonBtn").addEventListener("click", exportJson);
  document.getElementById("exportCsvBtn").addEventListener("click", exportCsv);
  document.getElementById("importJsonInput").addEventListener("change", importJson);
  document.getElementById("clearAllBtn").addEventListener("click", clearAllData);
  document.getElementById("seedDemoBtn").addEventListener("click", seedDemoData);

  ui.entryForm.preset.addEventListener("change", () => syncEntryFormPreset(ui.entryForm.preset.value));
  ui.entryForm.addEventListener("submit", saveEntryFromForm);
  ui.deleteEntryBtn.addEventListener("click", deleteCurrentEntry);
  ui.duplicateEntryBtn.addEventListener("click", duplicateCurrentEntry);
  ui.closeEntryDialogBtn.addEventListener("click", () => ui.entryDialog.close());

  ui.thoughtForm.addEventListener("submit", saveThoughtFromForm);
  ui.deleteThoughtBtn.addEventListener("click", deleteCurrentThought);
  ui.closeThoughtDialogBtn.addEventListener("click", () => ui.thoughtDialog.close());

  ui.themeToggleBtn.addEventListener("click", toggleTheme);

  window.addEventListener("beforeinstallprompt", (event) => {
    event.preventDefault();
    deferredInstallPrompt = event;
    ui.installBtn.classList.remove("hidden");
  });
  ui.installBtn.addEventListener("click", async () => {
    if (!deferredInstallPrompt) return;
    deferredInstallPrompt.prompt();
    await deferredInstallPrompt.userChoice;
    deferredInstallPrompt = null;
    ui.installBtn.classList.add("hidden");
  });
}

function setActiveView(viewName) {
  activeView = viewName;
  document.querySelectorAll(".tab").forEach((tab) => tab.classList.toggle("active", tab.dataset.view === viewName));
  document.querySelectorAll(".view").forEach((view) => view.classList.toggle("active", view.id === `view-${viewName}`));
  if (viewName === "timeline") renderTimeline();
  if (viewName === "patterns") renderPatterns();
  if (viewName === "thoughts") renderThoughts();
}

function renderAll() {
  renderHeader();
  renderToday();
  renderTimeline();
  renderPatterns();
  renderThoughts();
}

function renderHeader() {
  const dogName = state.profile.name || "Your Dog";
  ui.appTitle.textContent = "Dog Care Ledger";
  ui.subtitle.textContent = state.profile.careFocus
    ? `Focused on ${state.profile.careFocus}.`
    : "Capture care in the moment. Spot patterns over time.";
  ui.todayDogName.textContent = dogName;
  ui.todayDateLabel.textContent = new Intl.DateTimeFormat(undefined, {
    weekday: "long",
    month: "long",
    day: "numeric",
    year: "numeric"
  }).format(new Date());
}

function renderQuickGrid() {
  const order = ["walk", "park", "meal", "water", "sleep", "medication", "bathroom", "behavior", "observation"];
  ui.quickGrid.innerHTML = order
    .map((key) => {
      const preset = PRESETS[key];
      return `
        <button class="quick-btn" type="button" data-preset="${key}">
          <span class="icon">${preset.icon}</span>
          <span class="title">${preset.label}</span>
          <span class="meta">${preset.category}</span>
        </button>`;
    })
    .join("");
  ui.quickGrid.querySelectorAll(".quick-btn").forEach((button) => {
    button.addEventListener("click", () => openEntryDialog(button.dataset.preset));
  });
}

function renderToday() {
  const todayEntries = getEntriesForDate(new Date()).sort(sortByTimestampDesc);
  const summary = calculateDailySummary(new Date());
  ui.summaryDate.textContent = formatShortDate(new Date());

  const metrics = [
    ["Exercise", `${summary.exerciseMin} min`],
    ["Meals", `${summary.meals}`],
    ["Sleep", `${summary.sleepHours.toFixed(1)} h`],
    ["Flags", `${summary.flags}`]
  ];
  ui.summaryGrid.innerHTML = metrics.map(([label, value]) => metricHtml(label, value)).join("");

  const flagged = state.entries
    .filter((entry) => entry.flagged)
    .sort(sortByTimestampDesc)[0];

  if (flagged) {
    ui.watchCard.classList.remove("empty-state");
    ui.watchCard.innerHTML = `
      <span class="flag-pill">Flagged to watch</span>
      <strong>${escapeHtml(flagged.title || PRESETS[flagged.preset]?.label || "Entry")}</strong>
      <span class="subtle">${formatDateTime(flagged.timestamp)}</span>
      <span>${escapeHtml(entrySummary(flagged))}</span>
    `;
  } else {
    ui.watchCard.className = "watch-card empty-state";
    ui.watchCard.textContent = "No flagged notes yet.";
  }

  if (!todayEntries.length) {
    ui.todayTimeline.innerHTML = emptyHtml("Nothing logged yet today. Use a quick button above to capture the next thing that happens.");
    return;
  }
  ui.todayTimeline.innerHTML = todayEntries.slice(0, 8).map((entry) => timelineItemHtml(entry, false)).join("");
  bindTimelineActions(ui.todayTimeline);
}

function renderTimeline() {
  const selectedDate = parseDateOnly(ui.timelineDate.value) || new Date();
  const filter = ui.timelineFilter.value || "all";
  const search = (ui.timelineSearch.value || "").trim().toLowerCase();

  const entries = getEntriesForDate(selectedDate)
    .filter((entry) => filter === "all" || entry.category === filter)
    .filter((entry) => {
      if (!search) return true;
      const haystack = [
        entry.title,
        entry.notes,
        entry.item,
        entry.amount,
        entry.behaviorTag,
        entry.trigger,
        entry.medicationName,
        entry.dose,
        entry.observationType
      ]
        .filter(Boolean)
        .join(" ")
        .toLowerCase();
      return haystack.includes(search);
    })
    .sort(sortByTimestampDesc);

  if (!entries.length) {
    ui.timelineList.innerHTML = emptyHtml("No matching entries for that day and filter.");
    return;
  }
  ui.timelineList.innerHTML = entries.map((entry) => timelineItemHtml(entry, true)).join("");
  bindTimelineActions(ui.timelineList);
}

function renderPatterns() {
  const days = Number(ui.patternRange.value || 30);
  const from = startOfDay(daysAgo(days - 1));
  const filtered = state.entries.filter((entry) => new Date(entry.timestamp) >= from);
  const metrics = calculateRangeMetrics(filtered, days);
  ui.patternMetrics.innerHTML = [
    ["Exercise total", `${metrics.exerciseMin} min`],
    ["Avg / day", `${metrics.avgExercisePerDay} min`],
    ["Meals", `${metrics.meals}`],
    ["Sleep", `${metrics.sleepHours.toFixed(1)} h`]
  ].map(([label, value]) => metricHtml(label, value)).join("");

  const daily = [];
  for (let offset = days - 1; offset >= 0; offset -= 1) {
    const day = daysAgo(offset);
    const value = getEntriesForDate(day)
      .filter((entry) => entry.category === "movement")
      .reduce((sum, entry) => sum + (Number(entry.durationMin) || 0), 0);
    daily.push({
      label: new Intl.DateTimeFormat(undefined, { month: "numeric", day: "numeric" }).format(day),
      value
    });
  }
  renderBars(ui.exerciseBars, daily, "min");

  const behaviorCounts = countBy(filtered.filter((entry) => entry.category === "behavior"), (entry) => entry.behaviorTag || "unspecified");
  renderBars(ui.behaviorBars, mapCountEntries(behaviorCounts).slice(0, 6), "");

  const appetiteCounts = countBy(
    filtered.filter((entry) => entry.category === "nutrition" && entry.nutritionType === "meal" && entry.appetite),
    (entry) => entry.appetite
  );
  renderBars(ui.appetiteBars, mapCountEntries(appetiteCounts), "");
}

function renderThoughts() {
  const thoughts = [...state.thoughts].sort(sortByTimestampDesc);
  if (!thoughts.length) {
    ui.thoughtsList.innerHTML = emptyHtml("No thoughts saved yet. Use this space for questions, patterns, and things to monitor.");
    return;
  }
  ui.thoughtsList.innerHTML = thoughts.map(thoughtItemHtml).join("");
  ui.thoughtsList.querySelectorAll("[data-action='edit-thought']").forEach((button) => {
    button.addEventListener("click", () => {
      const thought = state.thoughts.find((item) => item.id === button.dataset.id);
      if (thought) openThoughtDialog(thought);
    });
  });
}

function renderBars(container, items, suffix = "") {
  if (!items.length) {
    container.innerHTML = emptyHtml("No data in this range yet.");
    return;
  }
  const max = Math.max(...items.map((item) => Number(item.value) || 0), 1);
  container.innerHTML = items
    .map((item) => {
      const value = Number(item.value) || 0;
      const width = Math.max(6, Math.round((value / max) * 100));
      return `
        <div class="bar-row">
          <div class="bar-label">
            <span>${escapeHtml(labelize(item.label))}</span>
            <span>${value}${suffix ? ` ${suffix}` : ""}</span>
          </div>
          <div class="bar-track"><div class="bar-fill" style="width:${width}%"></div></div>
        </div>
      `;
    })
    .join("");
}

function handleProfileSave(event) {
  event.preventDefault();
  const formData = new FormData(event.currentTarget);
  state.profile = {
    name: String(formData.get("name") || "").trim() || "Your Dog",
    breed: String(formData.get("breed") || "").trim(),
    birthdate: String(formData.get("birthdate") || ""),
    weight: String(formData.get("weight") || "").trim(),
    careFocus: String(formData.get("careFocus") || "").trim()
  };
  persist();
  renderHeader();
  alert("Profile saved locally on this device.");
}

function seedProfileForm() {
  Object.entries(state.profile).forEach(([key, value]) => {
    if (ui.profileForm.elements[key]) {
      ui.profileForm.elements[key].value = value || "";
    }
  });
}

function openEntryDialog(presetKey, existingEntry = null) {
  ui.entryForm.reset();
  ui.entryForm.entryId.value = existingEntry?.id || "";
  ui.entryDialogTitle.textContent = existingEntry ? "Edit entry" : "Quick log";
  ui.deleteEntryBtn.classList.toggle("hidden", !existingEntry);
  ui.duplicateEntryBtn.classList.toggle("hidden", !existingEntry);

  const presetSelect = ui.entryForm.preset;
  presetSelect.innerHTML = Object.entries(PRESETS)
    .map(([key, preset]) => `<option value="${key}">${preset.label}</option>`)
    .join("");

  const activePreset = existingEntry?.preset || presetKey || "walk";
  presetSelect.value = activePreset;

  ui.entryForm.timestamp.value = existingEntry
    ? toDateTimeLocalValue(existingEntry.timestamp)
    : toDateTimeLocalValue(new Date());

  ui.entryForm.title.value = existingEntry?.title || PRESETS[activePreset].title;
  ui.entryForm.flagged.value = String(Boolean(existingEntry?.flagged));
  syncEntryFormPreset(activePreset, existingEntry);
  ui.entryDialog.showModal();
}

function syncEntryFormPreset(presetKey, entry = null) {
  const preset = PRESETS[presetKey];
  if (!preset) return;
  if (!ui.entryForm.title.value) ui.entryForm.title.value = preset.title;
  const values = {
    ...(preset.defaults || {}),
    ...(entry || {})
  };
  ui.dynamicFields.innerHTML = preset.fields.map((fieldName) => fieldHtml(fieldName, values[fieldName])).join("");
}

function saveEntryFromForm(event) {
  event.preventDefault();
  const formData = new FormData(ui.entryForm);
  const presetKey = String(formData.get("preset"));
  const preset = PRESETS[presetKey];
  const entryId = String(formData.get("entryId") || "").trim();

  const entry = {
    id: entryId || crypto.randomUUID(),
    preset: presetKey,
    category: preset.category,
    timestamp: String(formData.get("timestamp")),
    title: String(formData.get("title") || "").trim() || preset.title,
    flagged: String(formData.get("flagged")) === "true",
    movementType: String(formData.get("movementType") || ""),
    durationMin: toNullableNumber(formData.get("durationMin")),
    intensity: String(formData.get("intensity") || ""),
    social: String(formData.get("social") || ""),
    nutritionType: String(formData.get("nutritionType") || ""),
    item: String(formData.get("item") || "").trim(),
    amount: String(formData.get("amount") || "").trim(),
    appetite: String(formData.get("appetite") || ""),
    restType: String(formData.get("restType") || ""),
    quality: String(formData.get("quality") || ""),
    interruptions: String(formData.get("interruptions") || "").trim(),
    bathroomType: String(formData.get("bathroomType") || ""),
    stoolQuality: String(formData.get("stoolQuality") || ""),
    urgency: String(formData.get("urgency") || ""),
    behaviorTag: String(formData.get("behaviorTag") || ""),
    severity: String(formData.get("severity") || ""),
    trigger: String(formData.get("trigger") || "").trim(),
    medicationName: String(formData.get("medicationName") || "").trim(),
    dose: String(formData.get("dose") || "").trim(),
    observationType: String(formData.get("observationType") || ""),
    notes: String(formData.get("notes") || "").trim(),
    updatedAt: new Date().toISOString()
  };

  const existingIndex = state.entries.findIndex((item) => item.id === entry.id);
  if (existingIndex >= 0) {
    state.entries[existingIndex] = {
      ...state.entries[existingIndex],
      ...entry
    };
  } else {
    entry.createdAt = new Date().toISOString();
    state.entries.push(entry);
  }
  persist();
  ui.entryDialog.close();
  renderAll();
  setActiveView(activeView);
}

function deleteCurrentEntry() {
  const entryId = ui.entryForm.entryId.value;
  if (!entryId) return;
  if (!confirm("Delete this entry from local storage?")) return;
  state.entries = state.entries.filter((entry) => entry.id !== entryId);
  persist();
  ui.entryDialog.close();
  renderAll();
}

function duplicateCurrentEntry() {
  const entryId = ui.entryForm.entryId.value;
  const existing = state.entries.find((entry) => entry.id === entryId);
  if (!existing) return;
  const duplicate = {
    ...existing,
    id: crypto.randomUUID(),
    timestamp: toDateTimeLocalValue(new Date())
  };
  openEntryDialog(existing.preset, duplicate);
  ui.entryForm.entryId.value = "";
  ui.entryDialogTitle.textContent = "Duplicate entry";
  ui.deleteEntryBtn.classList.add("hidden");
}

function openThoughtDialog(thought = null) {
  ui.thoughtForm.reset();
  ui.thoughtDialogTitle.textContent = thought ? "Edit thought" : "New thought";
  ui.deleteThoughtBtn.classList.toggle("hidden", !thought);
  ui.thoughtForm.thoughtId.value = thought?.id || "";
  ui.thoughtForm.timestamp.value = thought ? toDateTimeLocalValue(thought.timestamp) : toDateTimeLocalValue(new Date());
  ui.thoughtForm.title.value = thought?.title || "";
  ui.thoughtForm.content.value = thought?.content || "";
  ui.thoughtDialog.showModal();
}

function saveThoughtFromForm(event) {
  event.preventDefault();
  const formData = new FormData(ui.thoughtForm);
  const thought = {
    id: String(formData.get("thoughtId") || "").trim() || crypto.randomUUID(),
    timestamp: String(formData.get("timestamp")),
    title: String(formData.get("title") || "").trim(),
    content: String(formData.get("content") || "").trim(),
    updatedAt: new Date().toISOString()
  };
  const index = state.thoughts.findIndex((item) => item.id === thought.id);
  if (index >= 0) {
    state.thoughts[index] = { ...state.thoughts[index], ...thought };
  } else {
    thought.createdAt = new Date().toISOString();
    state.thoughts.push(thought);
  }
  persist();
  ui.thoughtDialog.close();
  renderThoughts();
}

function deleteCurrentThought() {
  const thoughtId = ui.thoughtForm.thoughtId.value;
  if (!thoughtId) return;
  if (!confirm("Delete this thought from local storage?")) return;
  state.thoughts = state.thoughts.filter((thought) => thought.id !== thoughtId);
  persist();
  ui.thoughtDialog.close();
  renderThoughts();
}

function bindTimelineActions(container) {
  container.querySelectorAll("[data-action='edit-entry']").forEach((button) => {
    button.addEventListener("click", () => {
      const entry = state.entries.find((item) => item.id === button.dataset.id);
      if (entry) openEntryDialog(entry.preset, entry);
    });
  });
  container.querySelectorAll("[data-action='duplicate-entry']").forEach((button) => {
    button.addEventListener("click", () => {
      const entry = state.entries.find((item) => item.id === button.dataset.id);
      if (!entry) return;
      const duplicate = { ...entry, id: crypto.randomUUID(), timestamp: toDateTimeLocalValue(new Date()) };
      openEntryDialog(entry.preset, duplicate);
      ui.entryForm.entryId.value = "";
      ui.entryDialogTitle.textContent = "Duplicate entry";
      ui.deleteEntryBtn.classList.add("hidden");
    });
  });
}

function exportJson() {
  const payload = JSON.stringify(state, null, 2);
  downloadFile(`dog-care-ledger-backup-${toDateStamp(new Date())}.json`, payload, "application/json");
}

function exportCsv() {
  const fields = [
    "id", "timestamp", "category", "preset", "title", "flagged", "movementType", "durationMin", "intensity", "social",
    "nutritionType", "item", "amount", "appetite", "restType", "quality", "interruptions",
    "bathroomType", "stoolQuality", "urgency", "behaviorTag", "severity", "trigger",
    "medicationName", "dose", "observationType", "notes"
  ];
  const rows = [fields.join(",")].concat(
    state.entries
      .sort(sortByTimestampDesc)
      .map((entry) => fields.map((field) => csvEscape(entry[field])).join(","))
  );
  downloadFile(`dog-care-ledger-entries-${toDateStamp(new Date())}.csv`, rows.join("\n"), "text/csv");
}

function importJson(event) {
  const file = event.target.files?.[0];
  if (!file) return;
  const reader = new FileReader();
  reader.onload = () => {
    try {
      const parsed = JSON.parse(String(reader.result));
      state.profile = { ...DEFAULT_PROFILE, ...(parsed.profile || {}) };
      state.theme = parsed.theme || state.theme;
      state.entries = Array.isArray(parsed.entries) ? parsed.entries : [];
      state.thoughts = Array.isArray(parsed.thoughts) ? parsed.thoughts : [];
      persist();
      seedProfileForm();
      applyTheme(state.theme);
      renderAll();
      alert("Backup imported.");
    } catch (error) {
      alert("Could not import that file. Make sure it is a Dog Care Ledger JSON backup.");
      console.error(error);
    } finally {
      event.target.value = "";
    }
  };
  reader.readAsText(file);
}

function clearAllData() {
  if (!confirm("Clear all dog profile, entries, and thoughts stored on this device?")) return;
  state.profile = { ...DEFAULT_PROFILE };
  state.entries = [];
  state.thoughts = [];
  persist();
  seedProfileForm();
  renderAll();
}

function seedDemoData() {
  if (!confirm("Load demo data? This replaces your current local data.")) return;
  const now = new Date();
  state.profile = {
    name: "Milo",
    breed: "Border collie mix",
    birthdate: "2021-05-18",
    weight: "48 lb",
    careFocus: "joint health and reactivity"
  };
  state.entries = [];
  state.thoughts = [];

  const days = 9;
  for (let i = 0; i < days; i += 1) {
    const day = daysAgo(i);
    const dateStamp = toDateInputValue(day);
    state.entries.push(
      makeDemoEntry("meal", `${dateStamp}T07:30`, { item: "Breakfast kibble", amount: "1.5 cups", appetite: i % 5 === 0 ? "okay" : "good" }),
      makeDemoEntry("walk", `${dateStamp}T08:20`, { durationMin: 22 + (i % 4) * 8, intensity: "medium" }),
      makeDemoEntry("bathroom", `${dateStamp}T08:55`, { bathroomType: "both", stoolQuality: i % 6 === 0 ? "soft" : "normal" }),
      makeDemoEntry(i % 2 === 0 ? "park" : "sleep", `${dateStamp}T13:00`, i % 2 === 0
        ? { durationMin: 35 + (i % 3) * 10, intensity: "high", social: "dogs" }
        : { durationMin: 90, quality: "good" }),
      makeDemoEntry("meal", `${dateStamp}T18:15`, { item: "Dinner", amount: "1.5 cups", appetite: i % 7 === 0 ? "poor" : "good", flagged: i % 7 === 0 }),
      makeDemoEntry(i % 4 === 0 ? "behavior" : "observation", `${dateStamp}T20:10`, i % 4 === 0
        ? { behaviorTag: i % 8 === 0 ? "reactive" : "playful", severity: i % 8 === 0 ? "moderate" : "mild", trigger: i % 8 === 0 ? "delivery truck" : "" }
        : { observationType: "energy", notes: i % 3 === 0 ? "Seemed especially settled after afternoon activity." : "Normal evening wind-down." })
    );
  }

  state.thoughts = [
    {
      id: crypto.randomUUID(),
      timestamp: toDateTimeLocalValue(now),
      title: "Worth tracking after dog park days",
      content: "He seems more settled in the evening after high-social play, but I want to watch whether appetite dips slightly at dinner on those same days.",
      createdAt: now.toISOString(),
      updatedAt: now.toISOString()
    },
    {
      id: crypto.randomUUID(),
      timestamp: toDateTimeLocalValue(daysAgo(3)),
      title: "Question for vet / trainer",
      content: "Is the occasional bark-reactivity around trucks just arousal spillover, or something worth more targeted work?",
      createdAt: now.toISOString(),
      updatedAt: now.toISOString()
    }
  ];

  persist();
  seedProfileForm();
  renderAll();
  alert("Demo data loaded.");
}

function makeDemoEntry(preset, timestamp, overrides = {}) {
  const base = PRESETS[preset];
  return {
    id: crypto.randomUUID(),
    preset,
    category: base.category,
    timestamp,
    title: base.title,
    flagged: false,
    ...base.defaults,
    notes: "",
    createdAt: new Date().toISOString(),
    updatedAt: new Date().toISOString(),
    ...overrides
  };
}

function toggleTheme() {
  const next = state.theme === "dark" ? "light" : "dark";
  state.theme = next;
  persist();
  applyTheme(next);
}

function applyTheme(theme) {
  document.documentElement.setAttribute("data-theme", theme);
  ui.themeToggleBtn.textContent = theme === "dark" ? "☾" : "☀";
}

function registerServiceWorker() {
  if ("serviceWorker" in navigator) {
    window.addEventListener("load", () => {
      navigator.serviceWorker.register("./service-worker.js").catch((error) => {
        console.error("Service worker registration failed", error);
      });
    });
  }
}

function getEntriesForDate(date) {
  const target = toDateInputValue(date);
  return state.entries.filter((entry) => toDateInputValue(new Date(entry.timestamp)) === target);
}

function calculateDailySummary(date) {
  const entries = getEntriesForDate(date);
  const exerciseMin = entries
    .filter((entry) => entry.category === "movement")
    .reduce((sum, entry) => sum + (Number(entry.durationMin) || 0), 0);
  const meals = entries.filter((entry) => entry.category === "nutrition" && entry.nutritionType === "meal").length;
  const sleepMin = entries
    .filter((entry) => entry.category === "rest")
    .reduce((sum, entry) => sum + (Number(entry.durationMin) || 0), 0);
  const flags = entries.filter((entry) => entry.flagged).length;
  return {
    exerciseMin,
    meals,
    sleepHours: sleepMin / 60,
    flags
  };
}

function calculateRangeMetrics(entries, days) {
  const exerciseMin = entries
    .filter((entry) => entry.category === "movement")
    .reduce((sum, entry) => sum + (Number(entry.durationMin) || 0), 0);
  const meals = entries.filter((entry) => entry.category === "nutrition" && entry.nutritionType === "meal").length;
  const sleepMin = entries
    .filter((entry) => entry.category === "rest")
    .reduce((sum, entry) => sum + (Number(entry.durationMin) || 0), 0);

  return {
    exerciseMin,
    avgExercisePerDay: Math.round(exerciseMin / days),
    meals,
    sleepHours: sleepMin / 60
  };
}

function countBy(items, getter) {
  return items.reduce((acc, item) => {
    const key = getter(item) || "unspecified";
    acc[key] = (acc[key] || 0) + 1;
    return acc;
  }, {});
}

function mapCountEntries(object) {
  return Object.entries(object)
    .map(([label, value]) => ({ label, value }))
    .sort((a, b) => b.value - a.value);
}

function metricHtml(label, value) {
  return `
    <div class="metric">
      <div class="label">${escapeHtml(label)}</div>
      <div class="value">${escapeHtml(value)}</div>
    </div>`;
}

function timelineItemHtml(entry, showDate = true) {
  const preset = PRESETS[entry.preset];
  return `
    <article class="timeline-item">
      <div class="timeline-item-head">
        <div>
          <div class="category-pill">${preset?.icon || "•"} ${escapeHtml(labelize(entry.category))}</div>
          <h4 class="timeline-title">${escapeHtml(entry.title || preset?.label || "Entry")}</h4>
        </div>
        <div class="timeline-meta">${showDate ? formatDateTime(entry.timestamp) : formatTime(entry.timestamp)}</div>
      </div>
      <div class="timeline-body">${escapeHtml(entrySummary(entry))}</div>
      <div class="timeline-actions">
        ${entry.flagged ? `<span class="flag-pill">Watch</span>` : ""}
        <button class="ghost" data-action="edit-entry" data-id="${entry.id}" type="button">Edit</button>
        <button class="ghost" data-action="duplicate-entry" data-id="${entry.id}" type="button">Duplicate</button>
      </div>
    </article>
  `;
}

function thoughtItemHtml(thought) {
  return `
    <article class="thought-item">
      <div class="thought-head">
        <div>
          <h4 class="thought-title">${escapeHtml(thought.title)}</h4>
          <div class="thought-meta">${formatDateTime(thought.timestamp)}</div>
        </div>
      </div>
      <div class="thought-body">${escapeHtml(thought.content || "")}</div>
      <div class="thought-actions">
        <button class="ghost" data-action="edit-thought" data-id="${thought.id}" type="button">Edit</button>
      </div>
    </article>
  `;
}

function fieldHtml(name, value = "") {
  switch (name) {
    case "movementType":
      return selectField("Movement type", "movementType", value, SELECT_OPTIONS.movementType);
    case "durationMin":
      return `
        <label>
          Duration (min)
          <div class="stack">
            <input name="durationMin" type="number" min="0" step="1" value="${value || ""}" placeholder="Minutes" />
            <div class="inline-controls">
              ${[10, 20, 30, 45, 60, 90].map((min) => `<button type="button" class="secondary chip-btn" data-fill="durationMin" data-value="${min}">${min}</button>`).join("")}
            </div>
          </div>
        </label>`;
    case "intensity":
      return selectField("Intensity", "intensity", value, SELECT_OPTIONS.intensity);
    case "social":
      return selectField("Social context", "social", value, SELECT_OPTIONS.social);
    case "nutritionType":
      return selectField("Nutrition type", "nutritionType", value, SELECT_OPTIONS.nutritionType);
    case "item":
      return textField("Item", "item", value, "Food, treat, or supplement");
    case "amount":
      return textField("Amount", "amount", value, "e.g. 1.5 cups");
    case "appetite":
      return selectField("Appetite", "appetite", value, SELECT_OPTIONS.appetite);
    case "restType":
      return selectField("Rest type", "restType", value, SELECT_OPTIONS.restType);
    case "quality":
      return selectField("Sleep quality", "quality", value, SELECT_OPTIONS.quality);
    case "interruptions":
      return textField("Interruptions", "interruptions", value, "Optional");
    case "bathroomType":
      return selectField("Bathroom type", "bathroomType", value, SELECT_OPTIONS.bathroomType);
    case "stoolQuality":
      return selectField("Stool quality", "stoolQuality", value, SELECT_OPTIONS.stoolQuality);
    case "urgency":
      return selectField("Urgency", "urgency", value, SELECT_OPTIONS.urgency);
    case "behaviorTag":
      return selectField("Behavior tag", "behaviorTag", value, SELECT_OPTIONS.behaviorTag);
    case "severity":
      return selectField("Severity", "severity", value, SELECT_OPTIONS.severity);
    case "trigger":
      return textField("Trigger / context", "trigger", value, "Optional");
    case "medicationName":
      return textField("Medication / supplement", "medicationName", value, "Name");
    case "dose":
      return textField("Dose", "dose", value, "e.g. 1 chew, 20 mg");
    case "observationType":
      return selectField("Observation type", "observationType", value, SELECT_OPTIONS.observationType);
    case "notes":
      return `
        <label class="full-width">
          Notes
          <textarea name="notes" rows="4" maxlength="2000" placeholder="Optional quick note">${escapeHtml(value || "")}</textarea>
        </label>`;
    default:
      return "";
  }
}

function selectField(label, name, currentValue, options) {
  return `
    <label>
      ${label}
      <select name="${name}">
        ${options.map(([value, display]) => `<option value="${value}" ${String(currentValue) === value ? "selected" : ""}>${escapeHtml(display)}</option>`).join("")}
      </select>
    </label>`;
}

function textField(label, name, value = "", placeholder = "") {
  return `
    <label>
      ${label}
      <input name="${name}" type="text" maxlength="120" value="${escapeHtml(value || "")}" placeholder="${escapeHtml(placeholder)}" />
    </label>`;
}

document.addEventListener("click", (event) => {
  const button = event.target.closest(".chip-btn");
  if (!button) return;
  const field = ui.entryForm.elements[button.dataset.fill];
  if (field) field.value = button.dataset.value;
});

function entrySummary(entry) {
  const parts = [];
  switch (entry.category) {
    case "movement":
      parts.push(labelize(entry.movementType || entry.preset));
      if (entry.durationMin) parts.push(`${entry.durationMin} min`);
      if (entry.intensity) parts.push(labelize(entry.intensity));
      if (entry.social) parts.push(labelize(entry.social));
      break;
    case "nutrition":
      parts.push(labelize(entry.nutritionType || entry.preset));
      if (entry.item) parts.push(entry.item);
      if (entry.amount) parts.push(entry.amount);
      if (entry.appetite) parts.push(`appetite: ${labelize(entry.appetite)}`);
      break;
    case "rest":
      parts.push(labelize(entry.restType || entry.preset));
      if (entry.durationMin) parts.push(`${(entry.durationMin / 60).toFixed(entry.durationMin >= 60 ? 1 : 0)} h`);
      if (entry.quality) parts.push(`quality: ${labelize(entry.quality)}`);
      break;
    case "bathroom":
      parts.push(labelize(entry.bathroomType || "bathroom"));
      if (entry.stoolQuality && entry.stoolQuality !== "n/a") parts.push(`stool: ${labelize(entry.stoolQuality)}`);
      if (entry.urgency) parts.push(`urgency: ${labelize(entry.urgency)}`);
      break;
    case "behavior":
      if (entry.behaviorTag) parts.push(labelize(entry.behaviorTag));
      if (entry.severity) parts.push(`severity: ${labelize(entry.severity)}`);
      if (entry.trigger) parts.push(`trigger: ${entry.trigger}`);
      break;
    case "medication":
      if (entry.medicationName) parts.push(entry.medicationName);
      if (entry.dose) parts.push(entry.dose);
      break;
    case "observation":
      if (entry.observationType) parts.push(labelize(entry.observationType));
      break;
    default:
      break;
  }
  if (entry.notes) parts.push(entry.notes);
  return parts.filter(Boolean).join(" • ");
}

function emptyHtml(message) {
  return `<div class="empty-state">${escapeHtml(message)}</div>`;
}

function sortByTimestampDesc(a, b) {
  return new Date(b.timestamp) - new Date(a.timestamp);
}

function formatDateTime(value) {
  const date = new Date(value);
  return new Intl.DateTimeFormat(undefined, {
    month: "short",
    day: "numeric",
    hour: "numeric",
    minute: "2-digit"
  }).format(date);
}

function formatShortDate(value) {
  return new Intl.DateTimeFormat(undefined, {
    month: "short",
    day: "numeric",
    year: "numeric"
  }).format(value);
}

function formatTime(value) {
  return new Intl.DateTimeFormat(undefined, {
    hour: "numeric",
    minute: "2-digit"
  }).format(new Date(value));
}

function toDateInputValue(value) {
  const date = new Date(value);
  const adjusted = new Date(date.getTime() - date.getTimezoneOffset() * 60000);
  return adjusted.toISOString().slice(0, 10);
}

function toDateTimeLocalValue(value) {
  const date = new Date(value);
  const adjusted = new Date(date.getTime() - date.getTimezoneOffset() * 60000);
  return adjusted.toISOString().slice(0, 16);
}

function parseDateOnly(yyyyMmDd) {
  if (!yyyyMmDd) return null;
  const [year, month, day] = yyyyMmDd.split("-").map(Number);
  return new Date(year, month - 1, day, 12, 0, 0);
}

function daysAgo(days) {
  const date = new Date();
  date.setHours(12, 0, 0, 0);
  date.setDate(date.getDate() - days);
  return date;
}

function startOfDay(date) {
  const clone = new Date(date);
  clone.setHours(0, 0, 0, 0);
  return clone;
}

function toDateStamp(date) {
  return toDateInputValue(date).replaceAll("-", "");
}

function toNullableNumber(value) {
  const numeric = Number(value);
  return Number.isFinite(numeric) && String(value).trim() !== "" ? numeric : null;
}

function csvEscape(value) {
  const stringValue = value == null ? "" : String(value);
  return `"${stringValue.replaceAll(`"`, `""`)}"`;
}

function labelize(value) {
  return String(value || "")
    .replaceAll("_", " ")
    .replace(/\b\w/g, (char) => char.toUpperCase());
}

function downloadFile(filename, content, mimeType) {
  const blob = new Blob([content], { type: mimeType });
  const url = URL.createObjectURL(blob);
  const anchor = document.createElement("a");
  anchor.href = url;
  anchor.download = filename;
  document.body.appendChild(anchor);
  anchor.click();
  anchor.remove();
  URL.revokeObjectURL(url);
}

function escapeHtml(value) {
  return String(value ?? "")
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;")
    .replaceAll("'", "&#39;");
}
