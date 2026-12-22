const FIELDS = [
  "apiBase",
  "jwt",
  "konkName",
  "skuMinMs",
  "skuMaxMs",
  "pageMinMs",
  "pageMaxMs",
  "groupMinMs",
  "groupMaxMs",
];

const DEFAULTS = {
  apiBase: "http://localhost:3232",
  jwt: "",
  konkName: "all",
  skuMinMs: 2000,
  skuMaxMs: 5000,
  pageMinMs: 2000,
  pageMaxMs: 4000,
  groupMinMs: 10000,
  groupMaxMs: 20000,
};

const logEl = document.getElementById("log");

function appendLog(entry) {
  const level = (entry && entry.level) || "info";
  const konk = entry && entry.konk ? `${entry.konk} ` : "";
  const message = (entry && entry.message) || JSON.stringify(entry);
  const line = `[${new Date().toISOString().slice(11, 19)}] ${level}: ${konk}${message}\n`;
  logEl.textContent += line;
  logEl.scrollTop = logEl.scrollHeight;
}

async function load() {
  const stored = await chrome.storage.local.get(DEFAULTS);
  for (const key of FIELDS) {
    const el = document.getElementById(key);
    if (el) {
      el.value = stored[key] ?? DEFAULTS[key];
    }
  }
}

async function save() {
  const payload = {};
  for (const key of FIELDS) {
    const el = document.getElementById(key);
    payload[key] = el.type === "number" ? Number(el.value) : el.value.trim();
  }
  await chrome.storage.local.set(payload);
  appendLog({ level: "info", message: "Настройки сохранены" });
}

document.getElementById("save").addEventListener("click", () => {
  save();
});

document.getElementById("compensate").addEventListener("click", async () => {
  await save();
  const konkName = document.getElementById("konkName").value;
  appendLog({ level: "info", message: `Compensate ${konkName}` });
  chrome.runtime.sendMessage({ type: "START_COMPENSATION", konkName });
});

document.getElementById("fill").addEventListener("click", async () => {
  await save();
  const konkName = document.getElementById("konkName").value;
  appendLog({ level: "info", message: `Fill ${konkName}` });
  chrome.runtime.sendMessage({ type: "START_FILL", konkName });
});

document.getElementById("stop").addEventListener("click", () => {
  const konkName = document.getElementById("konkName").value;
  chrome.runtime.sendMessage({ type: "STOP", konkName });
});

chrome.runtime.onMessage.addListener((message) => {
  if (!message) return;
  if (message.type === "LOG" || message.type === "BTW_CLIENT_SCRAPE_LOG") {
    appendLog(message.payload);
  }
  if (message.type === "DONE" || message.type === "BTW_CLIENT_SCRAPE_DONE") {
    const payload = message.payload || {};
    const konk = payload.konk ? ` ${payload.konk}` : "";
    appendLog({ level: "info", message: `Run finished${konk}` });
  }
});

load();
