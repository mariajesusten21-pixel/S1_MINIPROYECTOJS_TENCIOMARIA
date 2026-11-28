import { getStorageKey } from "./logic.js";

// Promise wrapper keeps the persistence boundary asynchronous and replaceable.
export function readTasks() {
  return new Promise((resolve, reject) => {
    window.setTimeout(() => {
      try {
        const raw = localStorage.getItem(getStorageKey());
        if (!raw) return resolve([]);
        const parsed = JSON.parse(raw);
        if (!Array.isArray(parsed)) return reject(new Error("Saved study list has an unexpected format."));
        resolve(parsed.filter((item) =>
          item && typeof item.id === "string" &&
          typeof item.title === "string" && typeof item.subject === "string" &&
          typeof item.completed === "boolean"
        ));
      } catch (error) {
        reject(error);
      }
    }, 90);
  });
}

export async function saveTasks(tasks) {
  try {
    await new Promise((resolve, reject) => {
      window.setTimeout(() => {
        try {
          localStorage.setItem(getStorageKey(), JSON.stringify(tasks));
          resolve();
        } catch (error) {
          reject(error);
        }
      }, 40);
    });
  } catch (error) {
    throw new Error(error?.name === "QuotaExceededError"
      ? "Your browser is out of storage space. Try removing a few tasks."
      : "Your changes couldn’t be saved. Please check browser storage settings.");
  }
}
