const CHECK_ICON = '<svg viewBox="0 0 16 16" aria-hidden="true"><path d="m3 8 3.1 3.1L13 4.5" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"/></svg>';
const DELETE_ICON = '<svg viewBox="0 0 16 16" aria-hidden="true"><path d="M3.5 5h9M6 5V3.5h4V5m1.5 0-.5 8H5l-.5-8m2.2 2v4.2m2.6-4.2v4.2" fill="none" stroke="currentColor" stroke-width="1.3" stroke-linecap="round" stroke-linejoin="round"/></svg>';

const escapeHTML = (value) => String(value).replace(/[&<>"']/g, (char) => ({
  "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;",
}[char]));

export function cacheElements() {
  return {
    list: document.querySelector("#task-list"),
    form: document.querySelector("#task-form"),
    title: document.querySelector("#task-title"),
    subject: document.querySelector("#task-subject"),
    error: document.querySelector("#form-error"),
    search: document.querySelector("#task-search"),
    toast: document.querySelector("#toast-region"),
  };
}

export function renderPlanner({ elements, store, filter, query }) {
  const tasks = store.snapshot();
  const stats = store.stats();
  const percent = stats.total ? Math.round((stats.completed / stats.total) * 100) : 0;
  const visible = store.select({ filter, query });
  document.querySelector("#completion-rate").textContent = percent;
  document.querySelector("#ring-count").textContent = stats.completed;
  document.querySelector("#total-count").textContent = stats.total;
  document.querySelector("#pending-count").textContent = `${stats.pending} ${stats.pending === 1 ? "still to begin" : "still to begin"}`;
  document.querySelector("#heading-count").textContent = stats.total;
  document.querySelector("#filter-all-count").textContent = stats.total;
  document.querySelector("#filter-pending-count").textContent = stats.pending;
  document.querySelector("#filter-completed-count").textContent = stats.completed;
  document.querySelector("#progress-ring").style.strokeDashoffset = String(295.3 * (1 - percent / 100));
  document.querySelector("#completed-copy").textContent = stats.completed
    ? `${stats.completed} ${stats.completed === 1 ? "thing" : "things"} finished.`
    : "Nothing finished just yet.";
  document.querySelector("#progress-hint").textContent = stats.total
    ? `${stats.pending} ${stats.pending === 1 ? "small step" : "small steps"} left in your list.`
    : "Every small finish counts.";
  document.querySelector("#list-footer-copy").textContent = stats.total
    ? `You’ve got this — ${stats.pending ? "one small step at a time." : "look at all you’ve done."}`
    : "A clear space to begin.";

  document.querySelectorAll(".filter-button").forEach((button) => {
    const selected = button.dataset.filter === filter;
    button.classList.toggle("is-selected", selected);
    button.setAttribute("aria-pressed", String(selected));
  });
  elements.list.setAttribute("aria-busy", "false");
  if (visible.length === 0) {
    const title = query ? "Nothing found this time." : filter === "completed"
      ? "No finished tasks yet." : filter === "pending" ? "You’re all caught up." : "Your list starts here.";
    const description = query ? "Try another title, or clear your search." : filter === "all"
      ? "Add one thing you’d like to make progress on." : filter === "pending"
        ? "There’s nothing waiting on your list." : "When you finish a task, it will land here.";
    elements.list.innerHTML = `<div class="empty-state"><div class="empty-illustration" aria-hidden="true">＋</div><h3>${title}</h3><p>${description}</p></div>`;
    return;
  }
  elements.list.innerHTML = visible.map((task) => {
    const date = task.createdAt ? new Intl.DateTimeFormat(undefined, { month: "short", day: "numeric" }).format(new Date(task.createdAt)) : "";
    return `<article class="task-row${task.completed ? " is-complete" : ""}">
      <button class="task-check" type="button" data-action="toggle" data-id="${escapeHTML(task.id)}" aria-label="${task.completed ? "Mark" : "Complete"} ${escapeHTML(task.title)}" aria-pressed="${task.completed}">${CHECK_ICON}</button>
      <div class="task-main"><h3 class="task-title">${escapeHTML(task.title)}</h3><div class="task-meta"><span class="subject-badge">${escapeHTML(task.subject)}</span>${date ? `<span class="task-date">Added ${escapeHTML(date)}</span>` : ""}</div></div>
      <span class="status-badge">${task.completed ? "Finished" : "In progress"}</span>
      <button class="delete-button" type="button" data-action="delete" data-id="${escapeHTML(task.id)}" aria-label="Delete ${escapeHTML(task.title)}">${DELETE_ICON}</button>
    </article>`;
  }).join("");
}

export function showToast(region, message, type = "success") {
  const item = document.createElement("div");
  item.className = `toast${type === "error" ? " error" : ""}`;
  item.setAttribute("role", type === "error" ? "alert" : "status");
  item.textContent = message;
  region.append(item);
  window.setTimeout(() => {
    item.classList.add("out");
    window.setTimeout(() => item.remove(), 220);
  }, 3000);
}
