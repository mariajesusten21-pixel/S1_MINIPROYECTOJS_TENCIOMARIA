import { createTaskStore, validateTask } from "./logic.js";
import { readTasks, saveTasks } from "./async.js";
import { cacheElements, renderPlanner, showToast } from "./ui.js";

const elements = cacheElements();
let store = createTaskStore();
let filter = "all";
let query = "";
let saveChain = Promise.resolve();

function paint() {
  renderPlanner({ elements, store, filter, query });
}

// Serialize writes so quick successive interactions cannot overwrite newer state.
function persist(message) {
  const snapshot = store.snapshot();
  saveChain = saveChain.then(() => saveTasks(snapshot))
    .then(() => {
      if (message) showToast(elements.toast, message);
    })
    .catch((error) => {
      console.error("Study Planner save failed:", error);
      showToast(elements.toast, error.message || "Your changes couldn’t be saved.", "error");
    });
  return saveChain;
}

function setFormOpen(open) {
  elements.form.hidden = !open;
  if (open) {
    window.setTimeout(() => elements.title.focus(), 30);
  } else {
    elements.error.textContent = "";
  }
}

document.querySelector("#open-task-form").addEventListener("click", () => setFormOpen(true));
document.querySelector(".close-form").addEventListener("click", () => setFormOpen(false));

elements.form.addEventListener("submit", async (event) => {
  event.preventDefault();
  const title = elements.title.value;
  const subject = elements.subject.value;
  const validationMessage = validateTask(title, subject);
  if (validationMessage) {
    elements.error.textContent = validationMessage;
    (title.trim() ? elements.subject : elements.title).focus();
    return;
  }
  elements.error.textContent = "";
  store.add(title, subject);
  elements.form.reset();
  setFormOpen(false);
  paint();
  await persist("Task added to your study list.");
});

elements.list.addEventListener("click", async (event) => {
  const button = event.target.closest("button[data-action]");
  if (!button) return;
  const { action, id } = button.dataset;
  if (action === "toggle") {
    const task = store.toggle(id);
    if (!task) return;
    paint();
    await persist(task.completed ? "Marked as finished. Nice work." : "Task moved back to your list.");
  }
  if (action === "delete") {
    const task = store.snapshot().find((item) => item.id === id);
    if (!task) return;
    store.remove(id);
    paint();
    await persist("Task removed from your list.");
  }
});

document.querySelectorAll(".filter-button").forEach((button) => {
  button.addEventListener("click", () => {
    filter = button.dataset.filter;
    paint();
  });
});

elements.search.addEventListener("input", () => {
  query = elements.search.value;
  paint();
});

document.addEventListener("keydown", (event) => {
  if (event.key === "Escape" && !elements.form.hidden) {
    setFormOpen(false);
    document.querySelector("#open-task-form").focus();
  }
});

const dateLabel = new Intl.DateTimeFormat(undefined, { weekday: "long", month: "long", day: "numeric" })
  .format(new Date());
document.querySelector("#today-label").textContent = dateLabel;

async function initialize() {
  try {
    const savedTasks = await readTasks();
    store = createTaskStore(savedTasks);
  } catch (error) {
    console.error("Study Planner load failed:", error);
    showToast(elements.toast, "We couldn’t read your saved list. You can still add tasks.", "error");
  } finally {
    paint();
  }
}

elements.list.innerHTML = `<div class="empty-state" aria-label="Loading your study list"><div class="empty-illustration" aria-hidden="true"></div><h3>Gathering your list…</h3><p>Just a moment while we settle in.</p></div>`;
initialize();
