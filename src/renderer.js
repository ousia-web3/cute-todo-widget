const STORAGE_KEY = "mellow-todo.tasks.v1";

const defaultTasks = [
  { id: "task-1", day: "월", title: "이불 털기", done: true },
  { id: "task-2", day: "화", title: "하루 10분 정리", done: true },
  { id: "task-3", day: "수", title: "창문 닦기", done: true },
  { id: "task-4", day: "목", title: "화장대 정리", done: true },
  { id: "task-5", day: "금", title: "영수증 모으기", done: false },
  { id: "task-6", day: "토", title: "계절 옷 정리", done: false },
  { id: "task-7", day: "일", title: "냉장고 점검", done: false }
];

const body = document.body;
const list = document.querySelector(".todo-list");
const form = document.querySelector(".add-form");
const dayInput = document.querySelector(".day-input");
const taskInput = document.querySelector(".task-input");
const progressCopy = document.querySelector(".progress-copy");
const launcher = document.querySelector(".launcher");
const closePanel = document.querySelector(".close-panel");
const clearDone = document.querySelector(".clear-done");

let tasks = loadTasks();
let panelOpen = false;
let dragging = false;
let lastPoint = null;
let dragMoved = false;
let previewDock = { right: 8, bottom: 8 };

function loadTasks() {
  try {
    const saved = localStorage.getItem(STORAGE_KEY);
    return saved ? JSON.parse(saved) : defaultTasks;
  } catch {
    return defaultTasks;
  }
}

function saveTasks() {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(tasks));
}

function setPanelState(isOpen) {
  panelOpen = Boolean(isOpen);
  body.classList.toggle("is-collapsed", !panelOpen);
  launcher.setAttribute("aria-label", panelOpen ? "Mellow Todo 접기" : "Mellow Todo 열기");
}

function renderTasks() {
  list.innerHTML = "";

  for (const task of tasks) {
    const row = document.createElement("li");
    row.className = `task-row${task.done ? " is-done" : ""}`;
    row.dataset.id = task.id;

    const badge = document.createElement("span");
    badge.className = "day-badge";
    badge.textContent = task.day;

    const paper = document.createElement("label");
    paper.className = "task-paper";

    const title = document.createElement("input");
    title.className = "task-title";
    title.value = task.title;
    title.setAttribute("aria-label", `${task.day}요일 할 일 수정`);
    title.addEventListener("input", () => {
      task.title = title.value;
      saveTasks();
    });
    title.addEventListener("blur", () => {
      if (!task.title.trim()) {
        tasks = tasks.filter((item) => item.id !== task.id);
        saveTasks();
        renderTasks();
      }
    });

    paper.append(title);

    const toggle = document.createElement("button");
    toggle.className = "done-toggle";
    toggle.type = "button";
    toggle.title = task.done ? "미완료로 바꾸기" : "완료로 바꾸기";
    toggle.setAttribute("aria-pressed", String(task.done));
    toggle.setAttribute("aria-label", `${task.title} 완료 상태 바꾸기`);
    toggle.innerHTML = '<span class="mark"></span><span class="knob"></span>';
    toggle.addEventListener("click", () => {
      task.done = !task.done;
      saveTasks();
      renderTasks();
    });

    const remove = document.createElement("button");
    remove.className = "delete-task";
    remove.type = "button";
    remove.title = "삭제";
    remove.setAttribute("aria-label", `${task.title} 삭제`);
    remove.textContent = "×";
    remove.addEventListener("click", () => {
      tasks = tasks.filter((item) => item.id !== task.id);
      saveTasks();
      renderTasks();
    });

    row.append(badge, paper, toggle, remove);
    list.append(row);
  }

  const doneCount = tasks.filter((task) => task.done).length;
  progressCopy.textContent = tasks.length
    ? `${doneCount}/${tasks.length}개 완료`
    : "새 할 일을 적어주세요";
}

function addTask(title, day) {
  tasks.push({
    id: `task-${Date.now()}`,
    day,
    title,
    done: false
  });
  saveTasks();
  renderTasks();
}

async function togglePanel() {
  if (window.todoWidget) {
    const isOpen = await window.todoWidget.togglePanel();
    setPanelState(isOpen);
    return;
  }

  setPanelState(!panelOpen);
}

async function collapsePanel() {
  if (window.todoWidget) {
    const isOpen = await window.todoWidget.collapsePanel();
    setPanelState(isOpen);
    return;
  }

  setPanelState(false);
}

function movePreviewDock(dx, dy) {
  const rect = launcher.getBoundingClientRect();
  const nextLeft = Math.min(Math.max(rect.left + dx, 8), window.innerWidth - rect.width - 8);
  const nextTop = Math.min(Math.max(rect.top + dy, 8), window.innerHeight - rect.height - 8);

  previewDock = {
    right: Math.round(window.innerWidth - nextLeft - rect.width),
    bottom: Math.round(window.innerHeight - nextTop - rect.height)
  };

  body.style.setProperty("--dock-right", `${previewDock.right}px`);
  body.style.setProperty("--dock-bottom", `${previewDock.bottom}px`);
}

function onDragStart(event) {
  event.preventDefault();
  dragging = true;
  dragMoved = false;
  lastPoint = { x: event.screenX, y: event.screenY };
  launcher.classList.add("is-dragging");
  try {
    launcher.setPointerCapture(event.pointerId);
  } catch {
    // Some browser preview surfaces do not expose pointer capture for synthetic events.
  }
}

function onDragMove(event) {
  if (!dragging || !lastPoint) {
    return;
  }

  const dx = event.screenX - lastPoint.x;
  const dy = event.screenY - lastPoint.y;
  if (Math.abs(dx) + Math.abs(dy) > 0) {
    dragMoved = true;
    if (window.todoWidget) {
      window.todoWidget.moveBy(dx, dy);
    } else {
      movePreviewDock(dx, dy);
    }
    lastPoint = { x: event.screenX, y: event.screenY };
  }
}

function onDragEnd(event) {
  dragging = false;
  lastPoint = null;
  launcher.classList.remove("is-dragging");
  try {
    launcher.releasePointerCapture(event.pointerId);
  } catch {
    // Pointer capture may already be released when the app window loses focus.
  }
}

form.addEventListener("submit", (event) => {
  event.preventDefault();
  const title = taskInput.value.trim();
  if (!title) {
    taskInput.focus();
    return;
  }

  addTask(title, dayInput.value);
  taskInput.value = "";
  taskInput.focus();
});

launcher.addEventListener("click", () => {
  if (!dragMoved) {
    togglePanel();
  }
});

launcher.addEventListener("pointerdown", onDragStart);
launcher.addEventListener("pointermove", onDragMove);
launcher.addEventListener("pointerup", onDragEnd);
launcher.addEventListener("pointercancel", onDragEnd);
closePanel.addEventListener("click", collapsePanel);

clearDone.addEventListener("click", () => {
  tasks = tasks.filter((task) => !task.done);
  saveTasks();
  renderTasks();
});

if (window.todoWidget) {
  window.todoWidget.onPanelState(setPanelState);
} else {
  setPanelState(true);
}

renderTasks();
