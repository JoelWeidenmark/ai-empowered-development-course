import { VibeKanbanWebCompanion } from 'vibe-kanban-web-companion';

// Todos array (Feature 1)
let todos = [];
let nextId = 1;

// Current filter (Feature 2)
let currentFilter = 'all';

document.addEventListener('DOMContentLoaded', () => {
    init();
    initVibeKanban();
});

function init() {
    // Wire up add button
    const addBtn = document.getElementById('addBtn');
    const todoInput = document.getElementById('todoInput');

    addBtn.addEventListener('click', addTodo);
    todoInput.addEventListener('keypress', (e) => {
        if (e.key === 'Enter') addTodo();
    });

    // Wire up filter buttons
    const filterButtons = document.querySelectorAll('.filter-btn');
    filterButtons.forEach(btn => {
        btn.addEventListener('click', () => setFilter(btn.dataset.filter));
    });

    // Wire up export button (Feature 3: Export/Import JSON)
    const exportBtn = document.getElementById('exportBtn');
    if (exportBtn) {
        exportBtn.addEventListener('click', exportTodos);
    }

    // Wire up import button (Feature 3: Export/Import JSON)
    const importBtn = document.getElementById('importBtn');
    if (importBtn) {
        importBtn.addEventListener('click', () => {
            document.getElementById('importInput').click();
        });
    }

    // Wire up file input (Feature 3: Export/Import JSON)
    const importInput = document.getElementById('importInput');
    if (importInput) {
        importInput.addEventListener('change', (e) => {
            if (e.target.files.length > 0) {
                handleImport(e.target.files[0]);
                e.target.value = '';
            }
        });
    }

    renderTodos();
}

function initVibeKanban() {
    const companion = new VibeKanbanWebCompanion();
    companion.render(document.body);
}

// Feature 1: Add, toggle, delete todos
function addTodo() {
    const input = document.getElementById('todoInput');
    const text = input.value.trim();

    if (text === '') return;

    todos.push({
        id: nextId++,
        text: text,
        completed: false
    });

    input.value = '';
    renderTodos();
}

function toggleTodo(id) {
    const todo = todos.find(t => t.id === id);
    if (todo) {
        todo.completed = !todo.completed;
        renderTodos();
    }
}

function deleteTodo(id) {
    todos = todos.filter(t => t.id !== id);
    renderTodos();
}

// Feature 1: Render todos
function renderTodos() {
    const todoList = document.getElementById('todoList');
    const filteredTodos = getFilteredTodos();

    todoList.innerHTML = '';

    filteredTodos.forEach(todo => {
        const li = document.createElement('li');
        li.className = 'todo-item';
        if (todo.completed) li.classList.add('completed');

        li.innerHTML = `
            <input type="checkbox" class="todo-checkbox" ${todo.completed ? 'checked' : ''}>
            <span class="todo-text">${escapeHtml(todo.text)}</span>
            <button class="todo-delete">Delete</button>
        `;

        li.querySelector('.todo-checkbox').addEventListener('change', () => toggleTodo(todo.id));
        li.querySelector('.todo-delete').addEventListener('click', () => deleteTodo(todo.id));

        todoList.appendChild(li);
    });
}

// Feature 2: Filter todos based on current filter
function getFilteredTodos() {
    if (currentFilter === 'active') {
        return todos.filter(t => !t.completed);
    } else if (currentFilter === 'completed') {
        return todos.filter(t => t.completed);
    }
    return todos; // 'all'
}

// Feature 2: Set filter and update UI
function setFilter(filter) {
    currentFilter = filter;

    // Update button styling
    const filterButtons = document.querySelectorAll('.filter-btn');
    filterButtons.forEach(btn => {
        btn.classList.remove('active');
        if (btn.dataset.filter === filter) {
            btn.classList.add('active');
        }
    });

    renderTodos();
}

// Utility function to escape HTML
function escapeHtml(text) {
    const div = document.createElement('div');
    div.textContent = text;
    return div.innerHTML;
}

// Feature 3: Export todos as JSON file
function exportTodos() {
    const dataStr = JSON.stringify(todos, null, 2);
    const dataBlob = new Blob([dataStr], { type: 'application/json' });
    const url = URL.createObjectURL(dataBlob);

    const now = new Date();
    const timestamp = now.getFullYear().toString() +
                      String(now.getMonth() + 1).padStart(2, '0') +
                      String(now.getDate()).padStart(2, '0') + '-' +
                      String(now.getHours()).padStart(2, '0') +
                      String(now.getMinutes()).padStart(2, '0') +
                      String(now.getSeconds()).padStart(2, '0');

    const link = document.createElement('a');
    link.href = url;
    link.download = `todos-${timestamp}.json`;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);

    showFeedback(`Exported ${todos.length} todo${todos.length !== 1 ? 's' : ''}`, 'success');
}

// Feature 3: Handle import from JSON file
function handleImport(file) {
    const reader = new FileReader();

    reader.onload = (e) => {
        try {
            const content = e.target.result;
            const importedData = JSON.parse(content);

            // Validate imported data
            if (!Array.isArray(importedData)) {
                showFeedback('Error: Imported data must be an array of todos', 'error');
                return;
            }

            // Validate each todo
            for (let todo of importedData) {
                if (typeof todo.text !== 'string' || todo.text.trim() === '') {
                    showFeedback('Error: Each todo must have a non-empty text field', 'error');
                    return;
                }
                if (typeof todo.completed !== 'boolean') {
                    showFeedback('Error: Each todo must have a completed field (true/false)', 'error');
                    return;
                }
            }

            // Append with new IDs
            importedData.forEach(todo => {
                todos.push({
                    id: nextId++,
                    text: todo.text,
                    completed: todo.completed
                });
            });

            renderTodos();
            showFeedback(`Successfully imported ${importedData.length} todo${importedData.length !== 1 ? 's' : ''}`, 'success');
        } catch (error) {
            showFeedback(`Error: Invalid JSON file (${error.message})`, 'error');
        }
    };

    reader.onerror = () => {
        showFeedback('Error: Failed to read file', 'error');
    };

    reader.readAsText(file);
}

// Feature 3: Show temporary feedback message
function showFeedback(message, type) {
    const feedbackDiv = document.getElementById('feedbackMessage');
    if (!feedbackDiv) return;

    feedbackDiv.textContent = message;
    feedbackDiv.className = `feedback ${type} show`;

    // Auto-remove after 3 seconds
    setTimeout(() => {
        feedbackDiv.classList.remove('show');
    }, 3000);
}
