const STORAGE_KEY = "taskflow_tasks";
const PROFILE_KEY = "taskflow_profile";
const THEME_KEY = "taskflow_theme";

let tasks = JSON.parse(localStorage.getItem(STORAGE_KEY)) || [];
let currentFilter = "all";
let editingTaskId = null;

let profile = JSON.parse(localStorage.getItem(PROFILE_KEY)) || {
  name: "Estudiante"
};

let darkMode = localStorage.getItem(THEME_KEY) === "dark";

const today = new Date();
today.setHours(0, 0, 0, 0);

let displayedMonth = new Date(today.getFullYear(), today.getMonth(), 1);
let selectedDate = toDateString(today);

const taskModal = document.getElementById("taskModal");
const taskForm = document.getElementById("taskForm");
const taskList = document.getElementById("taskList");
const calendarDays = document.getElementById("calendarDays");

const titleInput = document.getElementById("taskTitle");
const descriptionInput = document.getElementById("taskDescription");
const dateInput = document.getElementById("taskDate");
const priorityInput = document.getElementById("taskPriority");

const priorityNames = {
  high: "Alta",
  medium: "Media",
  low: "Baja"
};

// FECHAS

function toDateString(date) {
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, "0");
  const day = String(date.getDate()).padStart(2, "0");
  return `${year}-${month}-${day}`;
}

function parseLocalDate(dateString) {
  const [year, month, day] = dateString.split("-").map(Number);
  return new Date(year, month - 1, day);
}

function getTodayString() {
  return toDateString(new Date());
}

function getTomorrowString() {
  const tomorrow = new Date();
  tomorrow.setHours(0, 0, 0, 0);
  tomorrow.setDate(tomorrow.getDate() + 1);
  return toDateString(tomorrow);
}

function formatDate(dateString) {
  if (!dateString) return "Sin fecha";

  return parseLocalDate(dateString).toLocaleDateString("es-PE", {
    day: "numeric",
    month: "short",
    year: "numeric"
  });
}

// PERFIL

function saveProfile() {
  localStorage.setItem(PROFILE_KEY, JSON.stringify(profile));
  renderProfile();
}

function renderProfile() {
  const name = profile.name || "Estudiante";
  const initial = name.charAt(0).toUpperCase();

  document.getElementById("welcomeName").textContent = name;
  document.getElementById("profileButtonName").textContent = name;
  document.getElementById("profileAvatar").textContent = initial;
  document.getElementById("profilePreviewAvatar").textContent = initial;
  document.getElementById("settingsProfileName").textContent = name;
  document.getElementById("profileName").value = name;
}

document.getElementById("openProfileButton").addEventListener("click", () => {
  renderProfile();
  document.getElementById("profileModal").classList.add("open");
});

document.getElementById("profileForm").addEventListener("submit", (event) => {
  event.preventDefault();

  const name = document.getElementById("profileName").value.trim();

  if (!name) return;

  profile.name = name;
  saveProfile();
  closeWindow("profileModal");
});

// CONFIGURACIÓN Y TEMA

function applyTheme() {
  document.body.classList.toggle("dark-theme", darkMode);
  document.getElementById("darkModeToggle").checked = darkMode;
  localStorage.setItem(THEME_KEY, darkMode ? "dark" : "light");
}

document.getElementById("openSettingsButton").addEventListener("click", () => {
  renderProfile();
  document.getElementById("settingsModal").classList.add("open");
});

document.getElementById("darkModeToggle").addEventListener("change", (event) => {
  darkMode = event.target.checked;
  applyTheme();
});

document.getElementById("settingsEditProfile").addEventListener("click", () => {
  closeWindow("settingsModal");
  renderProfile();
  document.getElementById("profileModal").classList.add("open");
});

document.getElementById("openAboutButton").addEventListener("click", () => {
  document.getElementById("aboutModal").classList.add("open");
});

// CIERRE DE VENTANAS

function closeWindow(id) {
  document.getElementById(id).classList.remove("open");
}

document.querySelectorAll("[data-close]").forEach((button) => {
  button.addEventListener("click", () => {
    closeWindow(button.dataset.close);
  });
});

document.querySelectorAll(".modal-overlay").forEach((overlay) => {
  overlay.addEventListener("click", (event) => {
    if (event.target === overlay) {
      overlay.classList.remove("open");
    }
  });
});

document.addEventListener("keydown", (event) => {
  if (event.key === "Escape") {
    document.querySelectorAll(".modal-overlay.open").forEach((modal) => {
      modal.classList.remove("open");
    });
  }
});

// TAREAS

function saveTasks() {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(tasks));
}

function openModal(task = null) {
  taskForm.reset();

  if (task) {
    editingTaskId = task.id;
    document.getElementById("modalTitle").textContent = "Editar tarea";
    document.getElementById("saveTaskButton").textContent = "Guardar cambios";

    titleInput.value = task.title;
    descriptionInput.value = task.description || "";
    dateInput.value = task.date;
    priorityInput.value = task.priority || "medium";
  } else {
    editingTaskId = null;
    document.getElementById("modalTitle").textContent = "Nueva tarea";
    document.getElementById("saveTaskButton").textContent = "Guardar tarea";
    dateInput.value = selectedDate;
    priorityInput.value = "medium";
  }

  taskModal.classList.add("open");
  titleInput.focus();
}

function closeModal() {
  taskModal.classList.remove("open");
  editingTaskId = null;
  taskForm.reset();
}

document.getElementById("openModalButton").addEventListener("click", () => {
  openModal();
});

document.getElementById("closeModalButton").addEventListener("click", closeModal);
document.getElementById("cancelModalButton").addEventListener("click", closeModal);

taskModal.addEventListener("click", (event) => {
  if (event.target === taskModal) closeModal();
});

taskForm.addEventListener("submit", (event) => {
  event.preventDefault();

  const title = titleInput.value.trim();
  if (!title) return;

  const taskData = {
    title,
    description: descriptionInput.value.trim(),
    date: dateInput.value,
    priority: priorityInput.value
  };

  if (editingTaskId !== null) {
    tasks = tasks.map((task) =>
      task.id === editingTaskId ? { ...task, ...taskData } : task
    );
  } else {
    tasks.push({
      id: Date.now(),
      ...taskData,
      completed: false
    });
  }

  saveTasks();
  closeModal();
  renderAll();
});

function editTask(id) {
  const task = tasks.find((item) => item.id === id);
  if (task) openModal(task);
}

function toggleTask(id) {
  tasks = tasks.map((task) =>
    task.id === id
      ? { ...task, completed: !task.completed }
      : task
  );

  saveTasks();
  renderAll();
}

function deleteTask(id) {
  if (!confirm("¿Seguro que deseas eliminar esta tarea?")) return;

  tasks = tasks.filter((task) => task.id !== id);
  saveTasks();
  renderAll();
}

// ESTADÍSTICAS

function updateStats() {
  const total = tasks.length;
  const completed = tasks.filter((task) => task.completed).length;
  const pending = total - completed;
  const progress = total === 0 ? 0 : Math.round((completed / total) * 100);

  document.getElementById("totalTasks").textContent = total;
  document.getElementById("pendingTasks").textContent = pending;
  document.getElementById("completedTasks").textContent = completed;
  document.getElementById("progressNumber").textContent = `${progress}%`;
  document.getElementById("progressBar").style.width = `${progress}%`;

  document.getElementById("today").textContent =
    new Date().toLocaleDateString("es-PE", {
      weekday: "long",
      day: "numeric",
      month: "long",
      year: "numeric"
    }).toUpperCase();
}

// NOTIFICACIONES

function renderNotifications() {
  const container = document.getElementById("notificationList");
  const counter = document.getElementById("notificationCounter");

  container.replaceChildren();

  const todayString = getTodayString();
  const tomorrowString = getTomorrowString();
  const pendingTasks = tasks.filter((task) => !task.completed);

  const overdueTasks = pendingTasks.filter(
    (task) => task.date && task.date < todayString
  );

  const todayTasks = pendingTasks.filter(
    (task) => task.date === todayString
  );

  const tomorrowTasks = pendingTasks.filter(
    (task) => task.date === tomorrowString
  );

  const notifications = [];

  overdueTasks.forEach((task) => {
    notifications.push({
      type: "overdue",
      icon: "!",
      title: task.title,
      message: `La fecha de entrega fue el ${formatDate(task.date)}.`,
      tag: "VENCIDA"
    });
  });

  todayTasks.forEach((task) => {
    notifications.push({
      type: "today",
      icon: "!",
      title: task.title,
      message: "Esta tarea tiene fecha de entrega hoy.",
      tag: "HOY"
    });
  });

  tomorrowTasks.forEach((task) => {
    notifications.push({
      type: "tomorrow",
      icon: "◷",
      title: task.title,
      message: "Esta tarea vence mañana. ¡Prepárate!",
      tag: "MAÑANA"
    });
  });

  counter.textContent = `${notifications.length} ${
    notifications.length === 1 ? "aviso" : "avisos"
  }`;

  if (notifications.length === 0) {
    const item = document.createElement("div");
    item.className = "notification-item success";

    const icon = document.createElement("span");
    icon.className = "notification-icon";
    icon.textContent = tasks.length > 0 && pendingTasks.length === 0 ? "✓" : "✦";

    const content = document.createElement("div");
    content.className = "notification-content";

    const title = document.createElement("strong");
    const message = document.createElement("p");

    if (tasks.length > 0 && pendingTasks.length === 0) {
      title.textContent = "¡Excelente trabajo!";
      message.textContent = "Has completado todas tus tareas. ¡Objetivo alcanzado!";
    } else {
      title.textContent = "Todo está en orden";
      message.textContent = "No tienes tareas vencidas ni entregas para hoy o mañana.";
    }

    content.append(title, message);

    const tag = document.createElement("span");
    tag.className = "notification-tag";
    tag.textContent = "AL DÍA";

    item.append(icon, content, tag);
    container.appendChild(item);
    return;
  }

  notifications.forEach((notification) => {
    const item = document.createElement("article");
    item.className = `notification-item ${notification.type}`;

    const icon = document.createElement("span");
    icon.className = "notification-icon";
    icon.textContent = notification.icon;

    const content = document.createElement("div");
    content.className = "notification-content";

    const title = document.createElement("strong");
    title.textContent = notification.title;

    const message = document.createElement("p");
    message.textContent = notification.message;

    content.append(title, message);

    const tag = document.createElement("span");
    tag.className = "notification-tag";
    tag.textContent = notification.tag;

    item.append(icon, content, tag);
    container.appendChild(item);
  });
}

// LISTA DE TAREAS

function renderTasks() {
  const searchTerm = document.getElementById("searchTasks").value.trim().toLowerCase();
  let filteredTasks = [...tasks];

  if (currentFilter === "pending") {
    filteredTasks = filteredTasks.filter((task) => !task.completed);
  }

  if (currentFilter === "completed") {
    filteredTasks = filteredTasks.filter((task) => task.completed);
  }

  if (searchTerm) {
    filteredTasks = filteredTasks.filter((task) =>
      task.title.toLowerCase().includes(searchTerm) ||
      (task.description || "").toLowerCase().includes(searchTerm)
    );
  }

  filteredTasks.sort((a, b) => {
    if (a.completed !== b.completed) {
      return Number(a.completed) - Number(b.completed);
    }
    return a.date.localeCompare(b.date);
  });

  taskList.replaceChildren();

  if (filteredTasks.length === 0) {
    const empty = document.createElement("p");
    empty.className = "empty-message";
    empty.textContent = searchTerm
      ? "No se encontraron tareas con esa búsqueda."
      : "Todavía no hay tareas en esta sección.";
    taskList.appendChild(empty);
    return;
  }

  filteredTasks.forEach((task) => {
    const item = document.createElement("article");
    item.className = `task-item ${task.completed ? "completed" : ""}`;

    const checkbox = document.createElement("input");
    checkbox.type = "checkbox";
    checkbox.className = "task-check";
    checkbox.checked = task.completed;
    checkbox.setAttribute("aria-label", "Marcar tarea como completada");
    checkbox.addEventListener("change", () => toggleTask(task.id));

    const info = document.createElement("div");
    info.className = "task-info";

    const title = document.createElement("h3");
    title.textContent = task.title;
    info.appendChild(title);

    if (task.description) {
      const description = document.createElement("p");
      description.textContent = task.description;
      info.appendChild(description);
    }

    const meta = document.createElement("div");
    meta.className = "task-meta";

    const date = document.createElement("span");
    date.className = "task-date";
    date.textContent = formatDate(task.date);

    const priority = document.createElement("span");
    priority.className = `priority ${task.priority || "medium"}`;
    priority.textContent = `Prioridad ${priorityNames[task.priority] || "Media"}`;

    meta.append(date, priority);
    info.appendChild(meta);

    const actions = document.createElement("div");
    actions.className = "task-actions";

    const editButton = document.createElement("button");
    editButton.className = "edit-button";
    editButton.type = "button";
    editButton.textContent = "✎";
    editButton.setAttribute("aria-label", "Editar tarea");
    editButton.addEventListener("click", () => editTask(task.id));

    const deleteButton = document.createElement("button");
    deleteButton.className = "delete-button";
    deleteButton.type = "button";
    deleteButton.textContent = "×";
    deleteButton.setAttribute("aria-label", "Eliminar tarea");
    deleteButton.addEventListener("click", () => deleteTask(task.id));

    actions.append(editButton, deleteButton);
    item.append(checkbox, info, actions);
    taskList.appendChild(item);
  });
}

// CALENDARIO

function renderCalendar() {
  calendarDays.replaceChildren();

  const year = displayedMonth.getFullYear();
  const month = displayedMonth.getMonth();

  document.getElementById("monthLabel").textContent =
    displayedMonth.toLocaleDateString("es-PE", {
      month: "long",
      year: "numeric"
    });

  const firstDay = new Date(year, month, 1);
  const startOffset = (firstDay.getDay() + 6) % 7;
  const calendarStart = new Date(year, month, 1 - startOffset);

  for (let index = 0; index < 42; index++) {
    const date = new Date(calendarStart);
    date.setDate(calendarStart.getDate() + index);

    const dateString = toDateString(date);
    const dayTasks = tasks.filter((task) => task.date === dateString);

    const button = document.createElement("button");
    button.type = "button";
    button.className = "calendar-day";
    button.textContent = date.getDate();

    if (date.getMonth() !== month) button.classList.add("outside");
    if (dateString === getTodayString()) button.classList.add("today");
    if (dateString === selectedDate) button.classList.add("selected");

    if (dayTasks.length > 0) {
      const dot = document.createElement("span");
      dot.className = "day-dot";
      button.appendChild(dot);
    }

    button.addEventListener("click", () => {
      selectedDate = dateString;

      if (date.getMonth() !== displayedMonth.getMonth()) {
        displayedMonth = new Date(date.getFullYear(), date.getMonth(), 1);
      }

      renderCalendar();
      renderSelectedDateTasks();
    });

    calendarDays.appendChild(button);
  }
}

function renderSelectedDateTasks() {
  const container = document.getElementById("selectedDateTasks");
  const label = document.getElementById("selectedDateLabel");
  const count = document.getElementById("selectedTaskCount");

  const selectedTasks = tasks.filter((task) => task.date === selectedDate);

  label.textContent = parseLocalDate(selectedDate).toLocaleDateString("es-PE", {
    weekday: "long",
    day: "numeric",
    month: "long",
    year: "numeric"
  });

  count.textContent = `${selectedTasks.length} ${
    selectedTasks.length === 1 ? "tarea" : "tareas"
  }`;

  container.replaceChildren();

  if (selectedTasks.length === 0) {
    const empty = document.createElement("p");
    empty.className = "empty-message";
    empty.textContent = "No tienes tareas programadas para este día.";
    container.appendChild(empty);
    return;
  }

  selectedTasks.forEach((task) => {
    const item = document.createElement("div");
    item.className = `agenda-item ${task.completed ? "completed" : ""}`;

    const info = document.createElement("div");
    const title = document.createElement("strong");
    title.textContent = task.title;

    const details = document.createElement("small");
    details.textContent = `Prioridad: ${priorityNames[task.priority] || "Media"}`;

    info.append(title, details);

    const status = document.createElement("small");
    status.textContent = task.completed ? "Completada ✓" : "Pendiente";

    item.append(info, status);
    container.appendChild(item);
  });
}

// ACTUALIZACIÓN GENERAL

function renderAll() {
  updateStats();
  renderNotifications();
  renderTasks();
  renderCalendar();
  renderSelectedDateTasks();
}

document.getElementById("prevMonth").addEventListener("click", () => {
  displayedMonth = new Date(
    displayedMonth.getFullYear(),
    displayedMonth.getMonth() - 1,
    1
  );
  renderCalendar();
});

document.getElementById("nextMonth").addEventListener("click", () => {
  displayedMonth = new Date(
    displayedMonth.getFullYear(),
    displayedMonth.getMonth() + 1,
    1
  );
  renderCalendar();
});

document.querySelectorAll(".filter-button").forEach((button) => {
  button.addEventListener("click", () => {
    currentFilter = button.dataset.filter;

    document.querySelectorAll(".filter-button").forEach((item) => {
      item.classList.remove("active");
    });

    button.classList.add("active");
    renderTasks();
  });
});

document.getElementById("searchTasks").addEventListener("input", renderTasks);

// INICIO

applyTheme();
renderProfile();
renderAll();