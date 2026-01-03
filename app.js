// DOM要素の取得
const todoInput = document.getElementById('todoInput');
const addBtn = document.getElementById('addBtn');
const todoList = document.getElementById('todoList');
const filterBtns = document.querySelectorAll('.filter-btn');
const clearCompletedBtn = document.getElementById('clearCompleted');
const stats = document.getElementById('stats');

// 状態管理
let todos = [];
let currentFilter = 'all';
let editingId = null;

// LocalStorageからデータを読み込む
function loadTodos() {
    const savedTodos = localStorage.getItem('todos');
    if (savedTodos) {
        todos = JSON.parse(savedTodos);
        renderTodos();
    }
}

// LocalStorageにデータを保存
function saveTodos() {
    localStorage.setItem('todos', JSON.stringify(todos));
}

// TODOを追加
function addTodo() {
    const text = todoInput.value.trim();
    if (text === '') return;

    const todo = {
        id: Date.now(),
        text: text,
        completed: false,
        createdAt: new Date().toISOString()
    };

    todos.unshift(todo);
    todoInput.value = '';
    saveTodos();
    renderTodos();
}

// TODOを削除
function deleteTodo(id) {
    todos = todos.filter(todo => todo.id !== id);
    saveTodos();
    renderTodos();
}

// TODOの完了状態を切り替え
function toggleTodo(id) {
    const todo = todos.find(todo => todo.id === id);
    if (todo) {
        todo.completed = !todo.completed;
        saveTodos();
        renderTodos();
    }
}

// TODOを編集
function editTodo(id) {
    editingId = id;
    renderTodos();

    const input = document.querySelector(`#edit-${id}`);
    if (input) {
        input.focus();
        input.select();
    }
}

// TODOの編集を保存
function saveEdit(id, newText) {
    const text = newText.trim();
    if (text === '') {
        deleteTodo(id);
        return;
    }

    const todo = todos.find(todo => todo.id === id);
    if (todo) {
        todo.text = text;
        saveTodos();
    }

    editingId = null;
    renderTodos();
}

// 編集をキャンセル
function cancelEdit() {
    editingId = null;
    renderTodos();
}

// 完了済みのTODOを削除
function clearCompleted() {
    todos = todos.filter(todo => !todo.completed);
    saveTodos();
    renderTodos();
}

// フィルター処理
function getFilteredTodos() {
    switch (currentFilter) {
        case 'active':
            return todos.filter(todo => !todo.completed);
        case 'completed':
            return todos.filter(todo => todo.completed);
        default:
            return todos;
    }
}

// 統計情報を更新
function updateStats() {
    const total = todos.length;
    const active = todos.filter(todo => !todo.completed).length;
    const completed = todos.filter(todo => todo.completed).length;

    if (total === 0) {
        stats.textContent = '0個のタスク';
    } else {
        stats.textContent = `${total}個のタスク (未完了: ${active}, 完了: ${completed})`;
    }
}

// TODOリストをレンダリング
function renderTodos() {
    const filteredTodos = getFilteredTodos();

    if (filteredTodos.length === 0) {
        todoList.innerHTML = '<li class="empty-state">タスクがありません</li>';
    } else {
        todoList.innerHTML = filteredTodos.map(todo => `
            <li class="todo-item ${todo.completed ? 'completed' : ''}" data-id="${todo.id}">
                <input
                    type="checkbox"
                    class="todo-checkbox"
                    ${todo.completed ? 'checked' : ''}
                    onchange="toggleTodo(${todo.id})"
                >
                <span class="todo-text ${editingId === todo.id ? 'editing' : ''}">${escapeHtml(todo.text)}</span>
                <input
                    type="text"
                    id="edit-${todo.id}"
                    class="todo-edit-input ${editingId === todo.id ? 'active' : ''}"
                    value="${escapeHtml(todo.text)}"
                    onkeydown="handleEditKeydown(event, ${todo.id})"
                    onblur="saveEdit(${todo.id}, this.value)"
                >
                <div class="todo-actions">
                    <button class="edit-btn" onclick="editTodo(${todo.id})">編集</button>
                    <button class="delete-btn" onclick="deleteTodo(${todo.id})">削除</button>
                </div>
            </li>
        `).join('');
    }

    updateStats();
}

// HTMLエスケープ
function escapeHtml(text) {
    const div = document.createElement('div');
    div.textContent = text;
    return div.innerHTML;
}

// 編集時のキーボード操作
function handleEditKeydown(event, id) {
    if (event.key === 'Enter') {
        event.target.blur();
    } else if (event.key === 'Escape') {
        cancelEdit();
    }
}

// イベントリスナー
addBtn.addEventListener('click', addTodo);

todoInput.addEventListener('keydown', (e) => {
    if (e.key === 'Enter') {
        addTodo();
    }
});

filterBtns.forEach(btn => {
    btn.addEventListener('click', () => {
        filterBtns.forEach(b => b.classList.remove('active'));
        btn.classList.add('active');
        currentFilter = btn.dataset.filter;
        renderTodos();
    });
});

clearCompletedBtn.addEventListener('click', () => {
    if (todos.some(todo => todo.completed)) {
        if (confirm('完了済みのタスクを全て削除しますか？')) {
            clearCompleted();
        }
    }
});

// 初期化
loadTodos();
todoInput.focus();
