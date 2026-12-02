const d = new Date();
document.getElementById("year").textContent = d.getFullYear();
document.querySelector("#lastModified").textContent = `Last modified: ${document.lastModified}`;

const form = document.querySelector("#todo-form");
const input = document.querySelector("#todo-input");
const taskList = document.querySelector("#todo-list");
const completedList = document.querySelector("#completed-list");
const taskCount = document.querySelector("#task-count");
const emptyMessage = document.querySelector("#empty-message");
const clearCompletedButton = document.querySelector("#clear-completed");
const storageKey = "wdd131-todo-tasks";

let tasks = loadTasks();

function loadTasks() {
    try {
        const savedTasks = JSON.parse(localStorage.getItem(storageKey));
        return Array.isArray(savedTasks) ? savedTasks : [];
    } catch {
        return [];
    }
}

function saveTasks() {
    localStorage.setItem(storageKey, JSON.stringify(tasks));
}

function createTask(task) {
    const listItem = document.createElement("li");
    listItem.dataset.id = task.id;
    listItem.classList.toggle("completed", task.completed);

    const checkbox = document.createElement("input");
    checkbox.type = "checkbox";
    checkbox.className = "task-checkbox";
    checkbox.checked = task.completed;
    checkbox.setAttribute("aria-label", `Mark ${task.text} as ${task.completed ? "not completed" : "completed"}`);

    const text = document.createElement("span");
    text.textContent = task.text;

    const deleteButton = document.createElement("button");
    deleteButton.type = "button";
    deleteButton.className = "delete-button";
    deleteButton.textContent = "×";
    deleteButton.setAttribute("aria-label", `Delete ${task.text}`);

    listItem.append(checkbox, text, deleteButton);
    return listItem;
}

function renderTasks() {
    taskList.replaceChildren();
    completedList.replaceChildren();

    tasks.forEach((task) => {
        const listItem = createTask(task);
        (task.completed ? completedList : taskList).appendChild(listItem);
    });

    const remaining = tasks.filter((task) => !task.completed).length;
    taskCount.textContent = remaining;
    emptyMessage.hidden = tasks.length > 0;
    clearCompletedButton.disabled = !tasks.some((task) => task.completed);
}

function addTask(text) {
    tasks.push({
        id: crypto.randomUUID ? crypto.randomUUID() : `${Date.now()}-${Math.random()}`,
        text,
        completed: false
    });
    saveTasks();
    renderTasks();
}

form.addEventListener("submit", (event) => {
    event.preventDefault();
    const task = input.value.trim();

    if (task) {
        addTask(task);
        input.value = "";
        input.focus();
    }
});

function handleListAction(event) {
    const listItem = event.target.closest("li");
    if (!listItem) return;

    if (event.target.matches(".delete-button")) {
        tasks = tasks.filter((task) => task.id !== listItem.dataset.id);
        saveTasks();
        renderTasks();
    } else if (event.target.matches(".task-checkbox")) {
        const task = tasks.find((item) => item.id === listItem.dataset.id);
        if (task) {
            task.completed = event.target.checked;
            saveTasks();
            renderTasks();
        }
    }
}

taskList.addEventListener("click", handleListAction);
completedList.addEventListener("click", handleListAction);

clearCompletedButton.addEventListener("click", () => {
    tasks = tasks.filter((task) => !task.completed);
    saveTasks();
    renderTasks();
});

renderTasks();