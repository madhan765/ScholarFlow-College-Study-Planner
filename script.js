const taskForm = document.getElementById("taskForm");
const taskIdInput = document.getElementById("taskId");
const taskNameInput = document.getElementById("taskName");
const subjectInput = document.getElementById("subject");
const dueDateInput = document.getElementById("dueDate");
const priorityInput = document.getElementById("priority");
const taskList = document.getElementById("taskList");
const emptyMessage = document.getElementById("emptyMessage");
const filterInput = document.getElementById("filter");
const saveButton = document.getElementById("saveButton");
const cancelEditButton = document.getElementById("cancelEdit");

let tasks = JSON.parse(localStorage.getItem("studyPlannerTasks") || "[]");

document.getElementById("today").textContent =
  new Date().toLocaleDateString(undefined, {
    year: "numeric", month: "short", day: "numeric"
  });

function saveTasks() {
  localStorage.setItem("studyPlannerTasks", JSON.stringify(tasks));
}

function updateSummary() {
  document.getElementById("totalCount").textContent = tasks.length;
  document.getElementById("pendingCount").textContent =
    tasks.filter(task => !task.completed).length;
  document.getElementById("completedCount").textContent =
    tasks.filter(task => task.completed).length;
}

function renderTasks() {
  const filter = filterInput.value;
  const visibleTasks = tasks.filter(task => {
    if (filter === "Pending") return !task.completed;
    if (filter === "Completed") return task.completed;
    return true;
  });

  taskList.innerHTML = "";
  emptyMessage.classList.toggle("hidden", visibleTasks.length !== 0);

  visibleTasks.forEach(task => {
    const card = document.createElement("article");
    card.className = `task ${task.completed ? "completed" : ""}`;

    const main = document.createElement("div");
    main.className = "task-main";

    const title = document.createElement("p");
    title.className = "task-title";
    title.textContent = task.name;

    const meta = document.createElement("div");
    meta.className = "task-meta";

    const subject = document.createElement("span");
    subject.textContent = `Subject: ${task.subject}`;

    const due = document.createElement("span");
    due.textContent = `Due: ${task.dueDate}`;

    const priority = document.createElement("span");
    priority.className = `tag ${task.priority.toLowerCase()}`;
    priority.textContent = `${task.priority} priority`;

    meta.append(subject, due, priority);
    main.append(title, meta);

    const actions = document.createElement("div");
    actions.className = "task-actions";

    const completeButton = document.createElement("button");
    completeButton.className = "small-button secondary";
    completeButton.textContent = task.completed ? "Mark pending" : "Complete";
    completeButton.addEventListener("click", () => toggleTask(task.id));

    const editButton = document.createElement("button");
    editButton.className = "small-button secondary";
    editButton.textContent = "Edit";
    editButton.addEventListener("click", () => editTask(task.id));

    const deleteButton = document.createElement("button");
    deleteButton.className = "small-button danger";
    deleteButton.textContent = "Delete";
    deleteButton.addEventListener("click", () => deleteTask(task.id));

    actions.append(completeButton, editButton, deleteButton);
    card.append(main, actions);
    taskList.append(card);
  });

  updateSummary();
}

taskForm.addEventListener("submit", event => {
  event.preventDefault();

  const taskData = {
    name: taskNameInput.value.trim(),
    subject: subjectInput.value.trim(),
    dueDate: dueDateInput.value,
    priority: priorityInput.value
  };

  if (!taskData.name || !taskData.subject || !taskData.dueDate) return;

  const editingId = taskIdInput.value;

  if (editingId) {
    tasks = tasks.map(task =>
      task.id === editingId ? { ...task, ...taskData } : task
    );
  } else {
    tasks.push({
      id: String(Date.now()),
      ...taskData,
      completed: false
    });
  }

  saveTasks();
  resetForm();
  renderTasks();
});

function editTask(id) {
  const task = tasks.find(item => item.id === id);
  if (!task) return;

  taskIdInput.value = task.id;
  taskNameInput.value = task.name;
  subjectInput.value = task.subject;
  dueDateInput.value = task.dueDate;
  priorityInput.value = task.priority;
  document.getElementById("formTitle").textContent = "Edit study task";
  saveButton.textContent = "Save changes";
  cancelEditButton.classList.remove("hidden");
  taskNameInput.focus();
}

function deleteTask(id) {
  if (!confirm("Delete this study task?")) return;
  tasks = tasks.filter(task => task.id !== id);
  saveTasks();
  renderTasks();
  if (taskIdInput.value === id) resetForm();
}

function toggleTask(id) {
  tasks = tasks.map(task =>
    task.id === id ? { ...task, completed: !task.completed } : task
  );
  saveTasks();
  renderTasks();
}

function resetForm() {
  taskForm.reset();
  taskIdInput.value = "";
  priorityInput.value = "Medium";
  document.getElementById("formTitle").textContent = "Add a study task";
  saveButton.textContent = "Add task";
  cancelEditButton.classList.add("hidden");
}

cancelEditButton.addEventListener("click", resetForm);
filterInput.addEventListener("change", renderTasks);

renderTasks();
