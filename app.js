const STORAGE_KEY = "to_do_app_tasks_v1";

const form = document.getElementById("todo-form");
const input = document.getElementById("todo-input");
const errorMsg = document.getElementById("error-msg");
const taskCount = document.getElementById("task-count");

const listsContainer = document.getElementById("lists-container");
const pendingList = document.getElementById("pending-list");
const completedList = document.getElementById("completed-list");

const pendingCount = document.getElementById("pending-count");
const completedCount = document.getElementById("completed-count");
const pendingEmpty = document.getElementById("pending-empty");
const completedEmpty = document.getElementById("completed-empty");
const clearCompletedBtn = document.getElementById("clear-completed-btn");

// 1. Build a single task <li> element (reused by both submit and loadTasks)
function createTaskElement(text, completed) {
  const li = document.createElement("li");
  li.className = completed ? "todo-item is-completed" : "todo-item";

  const label = document.createElement("label");
  label.className = "todo-label";

  const checkBox = document.createElement("input");
  checkBox.type = "checkbox";
  checkBox.className = "toggle-box";
  checkBox.checked = Boolean(completed);

  const span = document.createElement("span");
  span.className = "todo-text";
  span.textContent = text;

  const deleteBtn = document.createElement("button");
  deleteBtn.type = "button";
  deleteBtn.className = "delete-btn";
  deleteBtn.textContent = "Delete";

  label.append(checkBox, span);
  li.append(label, deleteBtn);

  return li;
}

// 2. Update all counters, empty messages, and the Clear button
function updateUI() {
  const pendingTotal = pendingList.querySelectorAll(".todo-item").length;
  const completedTotal = completedList.querySelectorAll(".todo-item").length;

  taskCount.textContent = `${pendingTotal} pending · ${completedTotal} done`;
  pendingCount.textContent = pendingTotal;
  completedCount.textContent = completedTotal;

  pendingEmpty.classList.toggle("is-hidden", pendingTotal > 0);
  completedEmpty.classList.toggle("is-hidden", completedTotal > 0);
  clearCompletedBtn.classList.toggle("is-hidden", completedTotal === 0);
}

// 3. Save tasks from both lists into localStorage
function saveTasks() {
  const items = [];
  const rows = listsContainer.querySelectorAll(".todo-item");

  for (const li of rows) {
    const span = li.querySelector(".todo-text");
    const text = span ? span.textContent : "";
    const completed = li.classList.contains("is-completed");
    items.push({ text, completed });
  }

  localStorage.setItem(STORAGE_KEY, JSON.stringify(items));
}

function readSavedTasks() {
  const raw = localStorage.getItem(STORAGE_KEY);
  if (!raw) return [];

  try {
    return JSON.parse(raw);
  } catch (error) {
    console.error("Saved data was corrupt:", error);
    return [];
  }
}

// 4. Load saved tasks into the right section
function loadTasks() {
  const savedItems = readSavedTasks();
  if (!Array.isArray(savedItems)) return;

  for (const item of savedItems) {
    const text = item.text ? String(item.text) : "";
    const completed = Boolean(item.completed);
    const li = createTaskElement(text, completed);

    if (completed) {
      completedList.append(li);
    } else {
      pendingList.append(li);
    }
  }
}

// Initial boot
loadTasks();
updateUI();

// Add new task to Pending
form.addEventListener("submit", (event) => {
  event.preventDefault();
  const text = input.value.trim();

  if (!text) {
    errorMsg.textContent = "Please enter a task before adding.";
    input.classList.add("is-invalid");
    input.focus();
    return;
  }

  errorMsg.textContent = "";
  input.classList.remove("is-invalid");

  const li = createTaskElement(text, false);
  pendingList.append(li);

  updateUI();
  saveTasks();

  input.value = "";
  input.focus();
});

// Delete task (works for both Pending and Completed lists)
listsContainer.addEventListener("click", (event) => {
  const deleteBtn = event.target.closest(".delete-btn");
  if (!deleteBtn) return;

  const li = deleteBtn.closest(".todo-item");
  if (!li) return;

  li.remove();
  updateUI();
  saveTasks();
});

// Check / uncheck task and move it between Pending and Completed
listsContainer.addEventListener("change", (event) => {
  const checkBox = event.target.closest(".toggle-box");
  if (!checkBox) return;

  const li = checkBox.closest(".todo-item");
  if (!li) return;

  li.classList.toggle("is-completed", checkBox.checked);

  if (checkBox.checked) {
    completedList.append(li);
  } else {
    pendingList.append(li);
  }

  updateUI();
  saveTasks();
});

// Clear all completed tasks at once
clearCompletedBtn.addEventListener("click", () => {
  completedList.innerHTML = "";
  updateUI();
  saveTasks();
});

// Clear validation error as soon as the user types
input.addEventListener("input", () => {
  if (input.classList.contains("is-invalid") && input.value.trim()) {
    errorMsg.textContent = "";
    input.classList.remove("is-invalid");
  }
});