import { VibeKanbanWebCompanion } from 'vibe-kanban-web-companion';

// Todos array (Feature 1)
let todos = [];
let nextId = 1;

// Current filter (Feature 2)
let currentFilter = 'all';

// Search state (Feature 2)
let currentSearchText = '';

// Theme constants (Feature 1)
const THEME_STORAGE_KEY = 'theme-preference';
const LIGHT_THEME = 'light';
const DARK_THEME = 'dark';

document.addEventListener('DOMContentLoaded', () => {
    initTheme();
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

    // Wire up search input (Feature 2)
    const searchInput = document.getElementById('searchInput');
    searchInput.addEventListener('input', (e) => {
        handleSearch(e.target.value);
    });

    // Wire up theme toggle button (Feature 1)
    const themeToggle = document.getElementById('themeToggle');
    themeToggle.addEventListener('click', toggleTheme);

    // Wire up export button (Feature 3)
    const exportBtn = document.getElementById('exportBtn');
    exportBtn.addEventListener('click', exportTodos);

    // Wire up import button (Feature 3)
    const importBtn = document.getElementById('importBtn');
    importBtn.addEventListener('click', () => {
        document.getElementById('importInput').click();
    });

    // Wire up file input (Feature 3)
    const importInput = document.getElementById('importInput');
    importInput.addEventListener('change', (e) => {
        if (e.target.files.length > 0) {
            handleImport(e.target.files[0]);
            e.target.value = '';
        }
    });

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

// Feature 2: Filter todos based on current filter and search text
function getFilteredTodos() {
    let filtered = todos;

    // Apply status filter
    if (currentFilter === 'active') {
        filtered = filtered.filter(t => !t.completed);
    } else if (currentFilter === 'completed') {
        filtered = filtered.filter(t => t.completed);
    }

    // Apply search filter (case-insensitive substring match)
    if (currentSearchText.trim() !== '') {
        const searchLower = currentSearchText.toLowerCase();
        filtered = filtered.filter(t => t.text.toLowerCase().includes(searchLower));
    }

    return filtered;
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

// Feature 2: Handle search input
function handleSearch(text) {
    currentSearchText = text;
    updateResultCount();
    renderTodos();
}

// Feature 2: Update result count display
function updateResultCount() {
    const resultCount = document.getElementById('resultCount');
    const filteredTodos = getFilteredTodos();
    const count = filteredTodos.length;
    const total = todos.length;

    if (currentSearchText.trim() !== '') {
        resultCount.textContent = `${count} result${count !== 1 ? 's' : ''}`;
    } else {
        resultCount.textContent = '';
    }
}

// Utility function to escape HTML
function escapeHtml(text) {
    const div = document.createElement('div');
    div.textContent = text;
    return div.innerHTML;
}

// Feature 1: Initialize theme from localStorage
function initTheme() {
    const savedTheme = localStorage.getItem(THEME_STORAGE_KEY) || LIGHT_THEME;
    applyTheme(savedTheme);
}

// Feature 1: Apply theme by setting data-theme attribute
function applyTheme(theme) {
    if (theme === DARK_THEME) {
        document.documentElement.setAttribute('data-theme', DARK_THEME);
        updateThemeToggleEmoji(DARK_THEME);
    } else {
        document.documentElement.removeAttribute('data-theme');
        updateThemeToggleEmoji(LIGHT_THEME);
    }
    localStorage.setItem(THEME_STORAGE_KEY, theme);
}

// Feature 1: Toggle between light and dark themes
function toggleTheme() {
    const currentTheme = document.documentElement.getAttribute('data-theme') || LIGHT_THEME;
    const newTheme = currentTheme === DARK_THEME ? LIGHT_THEME : DARK_THEME;
    applyTheme(newTheme);
}

// Feature 1: Update theme toggle button emoji
function updateThemeToggleEmoji(theme) {
    const themeToggle = document.getElementById('themeToggle');
    themeToggle.textContent = theme === DARK_THEME ? '☀️' : '🌙';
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

            // Reset search and filter
            currentSearchText = '';
            currentFilter = 'all';
            document.getElementById('searchInput').value = '';

            // Update filter buttons
            const filterButtons = document.querySelectorAll('.filter-btn');
            filterButtons.forEach(btn => {
                btn.classList.remove('active');
                if (btn.dataset.filter === 'all') {
                    btn.classList.add('active');
                }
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
    feedbackDiv.textContent = message;
    feedbackDiv.className = `feedback ${type} show`;

    // Auto-remove after 3 seconds
    setTimeout(() => {
        feedbackDiv.classList.remove('show');
    }, 3000);
}
