// Reads the files in content/ and guided/ and draws the page.
// To change topics, areas, roles or suggestions, edit those files instead of this one.

const LEVELS = {
  start: "Start here",
  core: "Core",
  useful: "Useful",
};

// Name used to remember the chosen role in this browser.
const SAVED_ROLE = "atlas-role";

let roles = [];
let sections = [];
let chosenRole = null; // null means "Everything"
let guided = {}; // role name: text of its file in guided/

start();

async function start() {
  try {
    const contents = await (await load("content/contents.json")).json();
    roles = contents.roles;
    sections = await Promise.all(
      contents.sections.map(async (file) => readSection(await (await load("content/" + file)).text()))
    );
    await Promise.all(roles.map(loadGuided));
  } catch (error) {
    byId("summary").textContent =
      location.protocol === "file:"
        ? "This page needs a local web server. The README explains how to start one."
        : "The atlas could not be loaded. " + error.message;
    return;
  }

  loadSaved();
  drawRoleButtons();
  drawAreas();
  drawTable();
  drawGuided();
  update();
  scrollToChosenRole();

  byId("search").addEventListener("input", update);
}

async function load(path) {
  // "no-cache" makes the browser check for a newer copy, so edits show up straight away.
  const response = await fetch(path, { cache: "no-cache" });
  if (!response.ok) throw new Error(path + " was not found.");
  return response;
}

// "LLM systems" is read from guided/llm-systems.md. A role without a file has no box.
async function loadGuided(role) {
  try {
    guided[role] = await (await load("guided/" + role.toLowerCase().replaceAll(" ", "-") + ".md")).text();
  } catch {
    guided[role] = "";
  }
}

// ---------- Reading a content file ----------

// Turns one Markdown file into { name, areas }.
// CONTRIBUTING.md describes the format.
function readSection(text) {
  const section = { name: "", areas: [] };
  let area = null;

  for (const rawLine of text.split("\n")) {
    const line = rawLine.trim();

    if (line.startsWith("## ")) {
      area = { name: line.slice(3).trim(), levels: {}, topics: [], suggestion: null };
      section.areas.push(area);
    } else if (line.startsWith("# ")) {
      section.name = line.slice(2).trim();
    } else if (area && line.startsWith("- ")) {
      area.topics.push(line.slice(2).trim());
    } else if (area && line.startsWith("Suggested ")) {
      area.suggestion = readSuggestion(line);
    } else if (area) {
      readLevel(line, area);
    }
  }
  return section;
}

// "Core: Backend, Security"
function readLevel(line, area) {
  for (const [level, label] of Object.entries(LEVELS)) {
    if (!line.startsWith(label + ":")) continue;
    for (const role of line.slice(label.length + 1).split(",")) {
      area.levels[role.trim()] = level;
    }
  }
}

// "Suggested material: [Name](https://example.com)"
function readSuggestion(line) {
  const match = line.match(/^(Suggested [^:]+): \[(.+)\]\((https:\/\/\S+)\)$/);
  return match ? { label: match[1], name: match[2], link: match[3] } : null;
}

// ---------- Reading a guided practice file ----------

// Turns the small part of Markdown used in guided/ into page elements:
// headings, lists, tables, **bold** and [links](https://example.com).
function readGuided(text) {
  const parts = [];
  let group = null; // the list or table being built

  for (const rawLine of text.split("\n")) {
    const line = rawLine.trim();
    const listItem = line.match(/^(-|\d+\.) (.+)$/);

    if (line.startsWith("## ")) {
      group = null;
      parts.push(make("h2", "", line.slice(3)));
    } else if (listItem) {
      const tag = listItem[1] === "-" ? "UL" : "OL";
      if (group?.tagName !== tag) parts.push((group = make(tag)));
      const item = make("li");
      item.append(...readInline(listItem[2]));
      group.append(item);
    } else if (line.startsWith("|")) {
      if (group?.tagName !== "TABLE") {
        group = make("table");
        const scroll = make("div", "scroll");
        scroll.tabIndex = 0;
        scroll.append(group);
        parts.push(scroll);
      }
      if (!/^[|\s:-]+$/.test(line)) group.append(readRow(line, group.rows.length === 0));
    } else {
      group = null;
    }
  }
  return parts;
}

// "| Area | Source |"
function readRow(line, isHeader) {
  const row = make("tr");
  for (const text of line.split("|").slice(1, -1)) {
    const cell = make(isHeader ? "th" : "td");
    if (isHeader) cell.scope = "col";
    cell.append(...readInline(text.trim()));
    row.append(cell);
  }
  return row;
}

// "**Python:** [Name](https://example.com), parts 1 to 7"
function readInline(text) {
  return text.split(/(\*\*.+?\*\*|\[.+?\]\(https:\/\/\S+?\))/).map((piece) => {
    const link = piece.match(/^\[(.+)\]\((https:\/\/\S+)\)$/);
    if (link) {
      const element = make("a", "", link[1]);
      element.href = link[2];
      return element;
    }
    if (piece.startsWith("**")) return make("strong", "", piece.slice(2, -2));
    return piece;
  });
}

// ---------- Drawing the page ----------

function drawRoleButtons() {
  for (const role of [null, ...roles]) {
    const button = make("button", "", role || "Everything");
    button.addEventListener("click", () => {
      chosenRole = role;
      save(SAVED_ROLE, role || "");
      drawGuided();
      update();
    });
    byId("roles").append(button);
  }
}

function drawAreas() {
  for (const section of sections) {
    const sectionBox = make("section", "section");
    const areasBox = make("div", "areas");
    sectionBox.append(make("h2", "", section.name), areasBox);

    for (const area of section.areas) areasBox.append(drawArea(area));
    byId("atlas").append(sectionBox);
  }
}

function drawArea(area) {
  const box = make("div", "area");
  const heading = make("h3", "", area.name);
  area.box = box;
  area.note = make("small");
  heading.append(area.note);
  box.append(heading);

  area.topicBoxes = area.topics.map((topic) => make("span", "topic", topic));
  box.append(...area.topicBoxes);

  if (area.suggestion) {
    const line = make("p", "suggestion", area.suggestion.label + ": ");
    const link = make("a", "", area.suggestion.name);
    link.href = area.suggestion.link;
    line.append(link);
    box.append(line);
  }
  return box;
}

function drawGuided() {
  byId("guided-content").replaceChildren(...readGuided(guided[chosenRole] || ""));
}

function drawTable() {
  const head = make("thead");
  const headRow = make("tr");
  for (const title of ["Area", ...roles]) {
    const cell = make("th", "", title);
    cell.scope = "col";
    headRow.append(cell);
  }
  head.append(headRow);

  const body = make("tbody");
  for (const area of allAreas()) {
    const row = make("tr");
    const name = make("th", "", area.name);
    name.scope = "row";
    row.append(name);

    for (const role of roles) {
      const cell = make("td");
      const level = area.levels[role];
      if (level) cell.append(make("i", "dot " + level), make("span", "visually-hidden", LEVELS[level]));
      row.append(cell);
    }
    body.append(row);
  }
  byId("table").append(head, body);
}

// On small screens the role buttons scroll sideways, so bring the saved one into view.
function scrollToChosenRole() {
  const chosen = byId("roles").querySelector('[aria-pressed="true"]');
  byId("roles").scrollLeft = chosen.offsetLeft - byId("roles").offsetLeft - 20;
}

// Brings the page up to date after a role change or a search.
function update() {
  const search = byId("search").value.trim().toLowerCase();
  let matches = 0;

  [...byId("roles").children].forEach((button, i) => {
    button.setAttribute("aria-pressed", (i === 0 ? null : roles[i - 1]) === chosenRole);
  });

  byId("guided").hidden = !guided[chosenRole] || search !== "";

  for (const area of allAreas()) {
    let matchesHere = 0;

    area.topics.forEach((topic, i) => {
      const isMatch = search !== "" && topic.toLowerCase().includes(search);
      if (isMatch) matchesHere++;
      area.topicBoxes[i].classList.toggle("match", isMatch);
    });
    matches += matchesHere;

    const level = area.levels[chosenRole];
    const nameMatches = area.name.toLowerCase().includes(search);
    area.box.hidden = search !== "" && matchesHere === 0 && !nameMatches;
    area.box.className = "area";
    if (chosenRole && search === "") area.box.classList.add(level || "not-needed");

    area.note.textContent = LEVELS[level] || "";
  }

  for (const section of document.querySelectorAll(".section")) {
    section.hidden = !section.querySelector(".area:not([hidden])");
  }

  const total = allAreas().reduce((sum, area) => sum + area.topics.length, 0);
  byId("summary").textContent =
    `${total} topics in ${allAreas().length} areas`;
  byId("status").textContent = search ? `${matches} matching topics` : "";
}

// ---------- Remembering things in this browser ----------

function loadSaved() {
  try {
    const role = localStorage.getItem(SAVED_ROLE);
    if (roles.includes(role)) chosenRole = role;
  } catch {
    // Storage can be switched off. The page still works without it.
  }
}

function save(name, value) {
  try {
    localStorage.setItem(name, value);
  } catch {
    // As above.
  }
}

// ---------- Small helpers ----------

function allAreas() {
  return sections.flatMap((section) => section.areas);
}

function byId(id) {
  return document.getElementById(id);
}

function make(tag, className = "", text = "") {
  const element = document.createElement(tag);
  if (className) element.className = className;
  if (text) element.textContent = text;
  return element;
}
