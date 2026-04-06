let todos = JSON.parse(localStorage.getItem('todos')) || [];
let currentFilter = 'all';
let currentTheme = localStorage.getItem('theme') || 'light';

document.addEventListener('DOMContentLoaded', () => {
  applyTheme(currentTheme);
  renderTodos();

  document.getElementById('addBtn').addEventListener('click', addTodo);
  document.getElementById('todoInput').addEventListener('keypress', (e) => {
    if (e.key === 'Enter') addTodo();
  });

  document.querySelectorAll('.filter-btn[data-filter]').forEach(btn => {
    btn.addEventListener('click', () => filterTodos(btn.dataset.filter));
  });

  document.getElementById('themeBtn').addEventListener('click', toggleTheme);

  document.getElementById('pinBtn').addEventListener('click', () => {
    window.electronAPI.toggleAlwaysOnTop();
  });

  document.getElementById('minimizeBtn').addEventListener('click', () => {
    window.electronAPI.hideMainWindow();
  });

  document.getElementById('closeBtn').addEventListener('click', () => {
    window.electronAPI.hideMainWindow();
  });

  window.electronAPI.onThemeChange((theme) => {
    currentTheme = theme;
    applyTheme(theme);
  });
});

function applyTheme(theme) {
  document.body.className = `theme-${theme}`;
}

function toggleTheme() {
  currentTheme = currentTheme === 'light' ? 'dark' : 'light';
  applyTheme(currentTheme);
  localStorage.setItem('theme', currentTheme);
}

function filterTodos(filter) {
  currentFilter = filter;
  document.querySelectorAll('.filter-btn[data-filter]').forEach(btn => {
    btn.classList.toggle('active', btn.dataset.filter === filter);
  });
  renderTodos();
}

function renderTodos() {
  const todoList = document.getElementById('todoList');
  const filtered = currentFilter === 'all'
    ? todos
    : todos.filter(t => t.priority === currentFilter);

  if (filtered.length === 0) {
    todoList.innerHTML = '<div class="empty-state">暂无待办事项</div>';
  } else {
    todoList.innerHTML = filtered.map((todo, idx) => {
      const origIdx = todos.indexOf(todo);
      const priorityText = todo.priority === 'high' ? '高' : todo.priority === 'medium' ? '中' : '低';
      return `
        <div class="todo-item ${todo.completed ? 'completed' : ''}">
          <div class="checkbox" onclick="toggleTodo(${origIdx})"></div>
          <div class="todo-text">
            <span class="priority-badge priority-${todo.priority}">${priorityText}</span>
            ${escapeHtml(todo.text)}
          </div>
          <button class="delete-btn" onclick="deleteTodo(${origIdx})">×</button>
        </div>
      `;
    }).join('');
  }

  updateStats();
  saveTodos();
}

function escapeHtml(text) {
  const div = document.createElement('div');
  div.textContent = text;
  return div.innerHTML;
}

function addTodo() {
  const input = document.getElementById('todoInput');
  const select = document.getElementById('prioritySelect');
  const text = input.value.trim();

  if (text) {
    todos.push({ text, completed: false, priority: select.value });
    input.value = '';
    renderTodos();
  }
}

function toggleTodo(index) {
  todos[index].completed = !todos[index].completed;
  renderTodos();
}

function deleteTodo(index) {
  todos.splice(index, 1);
  renderTodos();
}

function updateStats() {
  document.getElementById('totalCount').textContent = todos.length;
  document.getElementById('completedCount').textContent = todos.filter(t => t.completed).length;
}

function saveTodos() {
  localStorage.setItem('todos', JSON.stringify(todos));
}
