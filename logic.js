const STORAGE_KEY = "little-study.tasks.v1";

// The store closes over its private task collection. Consumers interact only
// through the returned methods, so each change follows the same rules.
export function createTaskStore(initialTasks = []) {
  let tasks = initialTasks.map((task) => ({ ...task }));

  const snapshot = () => tasks.map((task) => ({ ...task }));
  const add = (title, subject) => {
    const task = {
      id: globalThis.crypto?.randomUUID?.() ?? `${Date.now()}-${Math.random().toString(16).slice(2)}`,
      title: title.trim(),
      subject: subject.trim(),
      completed: false,
      createdAt: new Date().toISOString(),
    };
    tasks = [task, ...tasks];
    return { ...task };
  };
  const toggle = (id) => {
    let updated = null;
    tasks = tasks.map((task) => {
      if (task.id !== id) return task;
      updated = { ...task, completed: !task.completed };
      return updated;
    });
    return updated ? { ...updated } : null;
  };
  const remove = (id) => {
    const found = tasks.some((task) => task.id === id);
    tasks = tasks.filter((task) => task.id !== id);
    return found;
  };
  const select = ({ filter = "all", query = "" } = {}) => {
    const normalized = query.trim().toLocaleLowerCase();
    return tasks.filter((task) => {
      const matchesStatus = filter === "all" ||
        (filter === "pending" && !task.completed) ||
        (filter === "completed" && task.completed);
      return matchesStatus && task.title.toLocaleLowerCase().includes(normalized);
    });
  };
  const stats = () => tasks.reduce((result, task) => {
    result.total += 1;
    if (task.completed) result.completed += 1;
    else result.pending += 1;
    return result;
  }, { total: 0, completed: 0, pending: 0 });

  return { snapshot, add, toggle, remove, select, stats };
}

export function validateTask(title, subject) {
  const cleanTitle = title.trim();
  const cleanSubject = subject.trim();
  if (!cleanTitle && !cleanSubject) return "Add a task name and a subject to get started.";
  if (!cleanTitle) return "Give this task a name first.";
  if (!cleanSubject) return "Add a subject so it’s easy to find later.";
  if (cleanTitle.length > 100) return "Keep task names under 100 characters.";
  if (cleanSubject.length > 40) return "Keep subjects under 40 characters.";
  return "";
}

export function getStorageKey() {
  return STORAGE_KEY;
}
