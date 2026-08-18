const FORM_ENDPOINT = "https://formspree.io/f/mkolkyll";
const DATA_URL = "https://script.google.com/macros/s/AKfycbyAHYX4sGp1XWm1HGxUAUzgYJCIXJVCzhICTVuTH7RnERISmhpTW0nIUj9BJLay3FAM/exec";

const $ = (selector, scope = document) => scope.querySelector(selector);
const $$ = (selector, scope = document) => [...scope.querySelectorAll(selector)];

let eventCount = 0;
let galleryCount = 1;
let tiktokCount = 0;
let mixCount = 0;

function normalizeKey(value = "") {
  return value.trim().toLowerCase();
}

async function loadLiveData() {
  try {
    const response = await fetch(DATA_URL, { cache: "no-store" });
    if (!response.ok) throw new Error("Could not load live card data.");
    const rows = await response.json();

    const flat = {};
    rows.forEach(row => {
      if (!row || !row.key) return;
      flat[normalizeKey(row.key)] = row.value ?? "";
    });

    // Profile fields
    $$("[data-key]").forEach(input => {
      const key = normalizeKey(input.dataset.key);
      if (flat[key] !== undefined && flat[key] !== "") {
        input.value = flat[key];
      }
    });

    buildEventsFromRows(rows);
    buildTiktoksFromRows(rows);
    buildMixesFromRows(rows);

  } catch (error) {
    console.warn(error);
    if (!eventCount) addEvent();
    if (!tiktokCount) addTikTok();
    if (!mixCount) addMix();
  }
}

function buildEventsFromRows(rows) {
  const events = [];
  let current = null;

  rows.forEach(row => {
    const key = (row.key || "").trim();
    const value = row.value || "";

    if (/^EVENT\s+\d+/i.test(key)) {
      if (current) events.push(current);
      current = {};
      return;
    }

    if (current) {
      current[normalizeKey(key)] = value;
    }
  });

  if (current) events.push(current);

  if (!events.length) {
    addEvent();
    return;
  }

  events.forEach(event => addEvent(event));
}

function addEvent(data = {}) {
  eventCount += 1;
  const index = eventCount;

  const card = document.createElement("article");
  card.className = "repeat-card";
  card.innerHTML = `
    <div class="repeat-card-head">
      <strong>Event ${index}</strong>
      <button class="remove-button" type="button">Remove</button>
    </div>

    <div class="event-fields">
      <label class="upload-box wide">
        <span>Event poster / image</span>
        <input type="file" name="Event ${index} Image Upload" accept="image/*">
        <b>Upload Event Image</b>
      </label>

      <label class="field">
        <span>Date</span>
        <input name="Event ${index} Date" value="${escapeHtml(data["date"] || "")}">
      </label>

      <label class="field">
        <span>Month and year</span>
        <input name="Event ${index} Month and year" value="${escapeHtml(data["month and year"] || "")}">
      </label>

      <label class="field">
        <span>Small title</span>
        <input name="Event ${index} Small title" value="${escapeHtml(data["small title"] || "")}">
      </label>

      <label class="field">
        <span>Big title</span>
        <input name="Event ${index} Big Title" value="${escapeHtml(data["big title"] || "")}">
      </label>

      <label class="field wide">
        <span>Location</span>
        <input name="Event ${index} Location" value="${escapeHtml(data["location"] || "")}">
      </label>

      <label class="field">
        <span>Time</span>
        <input name="Event ${index} Time" value="${escapeHtml(data["time"] || "")}">
      </label>

      <label class="field">
        <span>Event genre</span>
        <input name="Event ${index} Event genre" value="${escapeHtml(data["event genre"] || "")}">
      </label>

      <label class="field">
        <span>Button text</span>
        <input name="Event ${index} Button text" value="${escapeHtml(data["bottom text"] || "")}">
      </label>

      <label class="field">
        <span>Button link</span>
        <input name="Event ${index} Button link" value="${escapeHtml(data["bottom text link"] || "")}">
      </label>

      <label class="field wide">
        <span>Current image URL (optional)</span>
        <input name="Event ${index} Current image URL" value="${escapeHtml(data["image"] || "")}">
      </label>
    </div>
  `;

  $(".remove-button", card).addEventListener("click", () => card.remove());
  $("#eventsContainer").appendChild(card);
}

function addGallery() {
  galleryCount += 1;
  const index = galleryCount;

  const card = document.createElement("article");
  card.className = "gallery-upload-card";
  card.innerHTML = `
    <div class="gallery-preview gallery-preview--empty"><span>Image ${index}</span></div>
    <label class="upload-box upload-box--compact">
      <span>Gallery image ${index}</span>
      <input type="file" name="Gallery Image ${index}" accept="image/*">
      <b>Choose Image</b>
    </label>
    <label class="field">
      <span>Caption</span>
      <input name="Gallery Caption ${index}" placeholder="Optional caption">
    </label>
    <button class="remove-button gallery-remove" type="button">Remove</button>
  `;

  $(".gallery-remove", card).addEventListener("click", () => card.remove());
  $("#galleryContainer").appendChild(card);
}

function buildTiktoksFromRows(rows) {
  const values = [];
  rows.forEach(row => {
    const key = normalizeKey(row.key || "");
    if (key.includes("tiktok") && row.value) {
      values.push({ key, value: row.value });
    }
  });

  const likelyVideos = values.filter(item => item.key.includes("iframe") || item.key.includes("video") || item.key.includes("tiktok"));
  if (!likelyVideos.length) {
    addTikTok();
    return;
  }

  likelyVideos.slice(0, 4).forEach(item => addTikTok(item.value));
}

function addTikTok(value = "") {
  tiktokCount += 1;
  const index = tiktokCount;

  const card = document.createElement("article");
  card.className = "repeat-card";
  card.innerHTML = `
    <div class="repeat-card-head">
      <strong>TikTok / Reel ${index}</strong>
      <button class="remove-button" type="button">Remove</button>
    </div>
    <div class="field-grid">
      <label class="field">
        <span>TikTok / Reel URL</span>
        <input name="TikTok ${index} URL" value="${escapeHtml(value)}">
      </label>
      <label class="field">
        <span>Caption / label</span>
        <input name="TikTok ${index} Caption" placeholder="Live at After Dark">
      </label>
    </div>
  `;

  $(".remove-button", card).addEventListener("click", () => card.remove());
  $("#tiktokContainer").appendChild(card);
}

function buildMixesFromRows(rows) {
  const mixes = rows.filter(row => /^mix\s*\d+/i.test((row.key || "").trim()) && row.value);
  if (!mixes.length) {
    addMix();
    return;
  }
  mixes.forEach(row => addMix(row.value));
}

function addMix(value = "") {
  mixCount += 1;
  const index = mixCount;

  const card = document.createElement("article");
  card.className = "repeat-card";
  card.innerHTML = `
    <div class="repeat-card-head">
      <strong>Mix ${index}</strong>
      <button class="remove-button" type="button">Remove</button>
    </div>
    <div class="field-grid">
      <label class="field">
        <span>Mix title</span>
        <input name="Mix ${index} Title" placeholder="Midnight Pulse">
      </label>
      <label class="field">
        <span>SoundCloud / Mix link</span>
        <input name="Mix ${index} URL" value="${escapeHtml(value)}">
      </label>
    </div>
  `;

  $(".remove-button", card).addEventListener("click", () => card.remove());
  $("#mixesContainer").appendChild(card);
}

function escapeHtml(value = "") {
  return String(value)
    .replaceAll("&", "&amp;")
    .replaceAll('"', "&quot;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;");
}

$("[data-add-event]")?.addEventListener("click", () => addEvent());
$("[data-add-gallery]")?.addEventListener("click", addGallery);
$("[data-add-tiktok]")?.addEventListener("click", () => addTikTok());
$("[data-add-mix]")?.addEventListener("click", () => addMix());

const form = $("#updateForm");
const status = $("#formStatus");

form.action = FORM_ENDPOINT;

form.addEventListener("submit", async (event) => {
  event.preventDefault();

  if (FORM_ENDPOINT.includes("YOUR_FORM_ID")) {
    status.textContent = "Formspree is not connected yet. Replace YOUR_FORM_ID in script.js with your Formspree endpoint.";
    return;
  }

  status.textContent = "Sending update request…";

  try {
    const formData = new FormData(form);
    const response = await fetch(FORM_ENDPOINT, {
      method: "POST",
      body: formData,
      headers: {
        Accept: "application/json"
      }
    });

    if (!response.ok) {
      throw new Error("Submission failed.");
    }

    status.textContent = "Update request sent to Xinavane. Thank you.";
    form.classList.add("submitted");
  } catch (error) {
    console.error(error);
    status.textContent = "Could not send the request. Please try again.";
  }
});

loadLiveData();
