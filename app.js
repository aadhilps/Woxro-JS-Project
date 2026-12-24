const form = document.getElementById("todo-form");
const input = document.getElementById("todo-input");
const list = document.getElementById("todo-list");
const errorMsg = document.getElementById("error-msg");
const taskCount = document.getElementById("task-count");
const emptyState = document.getElementById("empty-state");
const STORAGE_KEY = "to_do_app_tasks_v1";

function updateHeader() {
  const items = document.querySelectorAll(".todo-item");
  const remaining = document.querySelectorAll(".todo-item:not(.is-completed)").length;

  taskCount.textContent = `remaining: ${remaining}`;
  emptyState.classList.toggle("is-hidden", items.length > 0);
}

function saveTasks() {
  const items = [];
  const rows = list.querySelectorAll(".todo-item");

  for (const li of rows) {
    const span = li.querySelector(".todo-text");
    const text = span ? span.textContent : "";
    const completed = li.classList.contains("is-completed");

    items.push({ text, completed });
  }

  const jsonText = JSON.stringify(items);
  localStorage.setItem(STORAGE_KEY, jsonText);
}

function readSavedTasks() {
  const raw = localStorage.getItem(STORAGE_KEY);
  if (!raw) return [];

  try {
    return JSON.parse(raw);
  } catch (error) {
    console.error("saved data was corrupt:", error);
    return [];
  }
}

function loadTasks() {
  const savedItems = readSavedTasks();
  if (!Array.isArray(savedItems)) return;

  for (const item of savedItems) {
    const li = document.createElement("li");
    li.className = item.completed ? "todo-item is-completed" : "todo-item";

    const checkBox = document.createElement("input");
    checkBox.type = "checkbox";
    checkBox.className = "toggle-box";
    checkBox.checked = Boolean(item.completed);

    const span = document.createElement("span");
    span.className = "todo-text";
    span.textContent = item.text ? String(item.text) : "";

    const deleteBtn = document.createElement("button");
    deleteBtn.type = "button";
    deleteBtn.className = "delete-btn";
    deleteBtn.textContent = "delete";

    li.append(checkBox, span, deleteBtn);
    list.append(li);
  }
}

loadTasks();
updateHeader();

form.addEventListener("submit", (event) => {
  event.preventDefault();
  const text = input.value.trim();
  if (!text) {
    errorMsg.textContent = "please input a valid message!";
    input.classList.add("is-invalid");
    input.focus();
    return;
  }

  errorMsg.textContent = "";
  input.classList.remove("is-invalid");

  const li = document.createElement("li");
  li.className = "todo-item";

  const checkBox = document.createElement("input");
  checkBox.type = "checkbox";
  checkBox.className = "toggle-box";

  const span = document.createElement("span");
  span.className = "todo-text";
  span.textContent = text;

  const deleteBtn = document.createElement("button");
  deleteBtn.type = "button";
  deleteBtn.className = "delete-btn";
  deleteBtn.textContent = "delete";

  li.append(checkBox, span, deleteBtn);
  list.append(li);

  updateHeader();
  saveTasks();

  input.value = "";
  input.focus();
});

list.addEventListener("click", (event) => {
  const deleteBtn = event.target.closest(".delete-btn");
  if (!deleteBtn) return;

  const li = deleteBtn.closest(".todo-item");
  li.remove();
  updateHeader();
  saveTasks();
});

list.addEventListener("change", (event) => {
  const checkBox = event.target.closest(".toggle-box");
  if (!checkBox) return;

  const li = checkBox.closest(".todo-item");
  if (!li) return;
  li.classList.toggle("is-completed", checkBox.checked);

  updateHeader();
  saveTasks();
});

input.addEventListener("input", () => {
  if (input.classList.contains("is-invalid") && input.value.trim()) {
    errorMsg.textContent = "";
    input.classList.remove("is-invalid");
  }
});