# Study Bloom Planner

A browser-based study planner for organizing coursework by title and subject.
The page is built with HTML, CSS, and native JavaScript ES modules. It saves
tasks in the browser with `localStorage`, so the list remains available after
reloading in the same browser.

## Features

- Add a task with a title and subject.
- Mark a task finished or return it to the to-do list.
- Delete tasks.
- Filter the list by all, to-do, or finished tasks.
- Search task titles.
- View the task total and completion percentage.
- Save and restore tasks with `localStorage`.
- Receive visible success and error feedback.

## Project files

| File | Responsibility |
| --- | --- |
| `index.html` | Page structure, task form, accessible controls, and the native module entry point. |
| `style.css` | Layout, colors, responsive styles, and feedback appearance. |
| `main.js` | Application startup, event handling, validation flow, rendering coordination, and persistence feedback. |
| `logic.js` | Closure-based task store, task operations, statistics, and input validation. |
| `async.js` | Promise-based task loading and saving through `localStorage`. |
| `ui.js` | DOM element lookup, task and progress rendering, HTML escaping, and toast messages. |

`index.html` loads `main.js` using `<script type="module">`. `main.js` imports
the other three JavaScript modules. Vite is used to serve and build the page;
the planner's active page does not use a frontend framework.

The generated starter also includes unused React files under `src/`. They are
not loaded by `index.html` and are not part of the planner's active app code.

## Assignment requirements

1. **Meaningful closure — `logic.js`, `createTaskStore()`**  
   The function keeps its `tasks` array private and returns methods such as
   `add`, `toggle`, `remove`, `select`, `stats`, and `snapshot`. Those methods
   share access to the same closed-over task state.

2. **`map()`, `filter()`, and `reduce()` — `logic.js` and `ui.js`**  
   `createTaskStore()` copies tasks and produces updated task arrays with
   `map()`. `renderPlanner()` uses `map()` to turn visible tasks into list
   markup. `remove()` filters out a task by ID, and `select()` filters by
   status and title search. `stats()` reduces the task list into total,
   completed, and pending counts.

3. **Promise handling — `async.js` and `main.js`**  
   `readTasks()` returns a Promise and resolves or rejects based on the
   `localStorage` read and JSON parsing result. `saveTasks()` awaits a Promise.
   `main.js` serializes saves through `saveChain` and handles save failures
   with `.catch()`.

4. **Async function with `await` — `async.js` and `main.js`**  
   `saveTasks()` awaits its write Promise. `initialize()` awaits `readTasks()`,
   and the form and task-action handlers await persistence.

5. **`try/catch` error handling — `async.js` and `main.js`**  
   Storage access and JSON parsing are guarded in `readTasks()` and
   `saveTasks()`. `initialize()` catches load errors, while the save chain
   catches write errors and reports them to the user.

6. **Input validation — `logic.js`, `main.js`, and `index.html`**  
   `validateTask()` trims both values and rejects blank titles or subjects and
   values beyond the 100-character title and 40-character subject limits.
   The submit handler displays the validation message and focuses the relevant
   field. The inputs also declare `required` and `maxlength`.

7. **Visible success and error messages — `ui.js`, `main.js`, and `index.html`**  
   `showToast()` creates accessible status or alert messages in the
   `#toast-region`. Successful task actions show a success message. Load and
   save failures show error messages, and validation errors appear beside the
   form in `#form-error`.

8. **`localStorage` persistence — `async.js`**  
   `readTasks()` restores the saved JSON list and `saveTasks()` writes it.
   `logic.js` provides the storage key through `getStorageKey()`. This is
   browser-local storage, not account-based or cross-device synchronization.

9. **Separate JavaScript modules — `index.html`, `main.js`, `logic.js`,
   `async.js`, and `ui.js`**  
   The entry point is `main.js`; task rules and state, asynchronous storage,
   and DOM presentation have separate responsibilities.

10. **README documentation — `README.md`**  
    This file describes the project, provides the run command, and identifies
    where each assignment requirement is implemented.

## Run the planner

In Replit, open the Study Planner web preview. The configured web workflow
starts the Vite development server. From the workspace root, the workflow's
command is:

```sh
pnpm --filter @workspace/study-planner run dev
```

The Replit workflow supplies the port and base path required by the Vite
configuration.

## Quick manual check

1. Add a task with a title and subject; confirm it appears and the total updates.
2. Submit with either field blank; confirm an inline validation message appears.
3. Mark a task finished; confirm the finished count and percentage update.
4. Search for part of a title and switch between the three filters.
5. Delete a task and confirm the total changes.
6. Reload the page; confirm remaining tasks are restored.
