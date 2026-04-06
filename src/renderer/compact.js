let todos = JSON.parse(localStorage.getItem('todos')) || [];

document.addEventListener('DOMContentLoaded', () => {
  renderTodos();

  setInterval(() => {
    todos = JSON.parse(localStorage.getItem('todos')) || [];
    renderTodos();
  }, 1000);
});

function renderTodos() {
  const list = document.getElementById('todoList');
  const active = todos.filter(t => !t.completed).slice(0, 3);

  if (active.length === 0) {
    list.innerHTML = '<div style="text-align:center;padding:20px;opacity:0.7;">暂无待办</div>';
  } else {
    list.innerHTML = active.map((todo, idx) => {
      const origIdx = todos.indexOf(todo);
      return `
        <div class="item" onclick="toggleTodo(${origIdx})">
          <div class="checkbox"></div>
          <span class="text">${escapeHtml(todo.text.substring(0, 15))}${todo.text.length > 15 ? '...' : ''}</span>
        </div>
      `;
    }).join('');
  }

  const activeCount = todos.filter(t => !t.completed).length;
  document.getElementById('stats').textContent = `${activeCount} 条待办`;
}

function escapeHtml(text) {
  const div = document.createElement('div');
  div.textContent = text;
  return div.innerHTML;
}

function toggleTodo(index) {
  todos[index].completed = !todos[index].completed;
  localStorage.setItem('todos', JSON.stringify(todos));
  renderTodos();
}