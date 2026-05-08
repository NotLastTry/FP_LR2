// --- Чистые функции для работы с задачами ---
const generateId = () => Date.now() + Math.random().toString(36).substr(2, 5);

const filterButtons = document.querySelectorAll('.todo-filters button');
const filtersContainer = document.querySelector('.todo-filters');

const formatDate = (date) => {
    return new Date(date).toLocaleString('ru-RU', {
        day: '2-digit', month: '2-digit', year: 'numeric',
        hour: '2-digit', minute: '2-digit'
    });
};

const addTask = (tasks, title, description) => {
    const trimmedTitle = title.trim();
    if (!trimmedTitle) return tasks;
    const newTask = {
        id: generateId(),
        title: trimmedTitle,
        description: description.trim() || '',
        completed: false,
        createdAt: new Date().toISOString()
    };
    return [...tasks, newTask];
};

const toggleTask = (tasks, id) =>
    tasks.map(task => task.id === id ? { ...task, completed: !task.completed } : task);

const deleteTask = (tasks, id) => tasks.filter(task => task.id !== id);

const filterTasks = (tasks, filter) => {
    switch (filter) {
        case 'active': return tasks.filter(t => !t.completed);
        case 'completed': return tasks.filter(t => t.completed);
        default: return tasks;
    }
};

const escapeHtml = (str) => {
    if (!str) return '';
    return str.replace(/[&<>]/g, (m) => {
        if (m === '&') return '&amp;';
        if (m === '<') return '&lt;';
        if (m === '>') return '&gt;';
        return m;
    });
};

const renderTasks = (tasks, currentFilter) => {
    const taskList = document.getElementById('taskList');
    if (!taskList) return;
    const filtered = filterTasks(tasks, currentFilter);
    taskList.innerHTML = filtered.map(task => {
        const descHtml = task.description ? `<div class="task-desc">${escapeHtml(task.description)}</div>` : '';
        return `
            <li class="task-item ${task.completed ? 'completed' : ''}" data-id="${task.id}">
                <input type="checkbox" ${task.completed ? 'checked' : ''} class="task-checkbox">
                <div class="task-content">
                    <div class="task-title">${escapeHtml(task.title)}</div>
                    ${descHtml}
                    <div class="task-date">📅 ${formatDate(task.createdAt)}</div>
                </div>
                <button class="delete-btn">Удалить</button>
            </li>
        `;
    }).join('');
};

// --- Инициализация ---
document.addEventListener('DOMContentLoaded', () => {
    // ---------- Переключатель темы (исправлен для круглого переключателя) ----------
    const toggle = document.getElementById('themeToggle');
    const setTheme = (theme) => {
        document.documentElement.setAttribute('data-theme', theme);
        localStorage.setItem('nierTheme', theme);
        if (toggle) toggle.checked = (theme === 'dark'); // тёмная = checked
    };
    const savedTheme = localStorage.getItem('nierTheme') || 'dark';
    setTheme(savedTheme);
    if (toggle) {
        toggle.addEventListener('change', () => {
            const newTheme = toggle.checked ? 'dark' : 'light';
            setTheme(newTheme);
        });
    } else {
        console.error('Переключатель #themeToggle не найден');
    }

    // ---------- Логика задач ----------
    let tasks = [];
    let currentFilter = 'all';

    const taskTitle = document.getElementById('taskTitle');
    const taskDesc = document.getElementById('taskDesc');
    const addButton = document.getElementById('addButton');
    const filterButtons = document.querySelectorAll('.todo-filters button');
    const taskListElement = document.getElementById('taskList');

    const updateUI = () => {
    renderTasks(tasks, currentFilter);
    
    // Показываем или скрываем блок фильтров
    if (tasks.length === 0) {
        filtersContainer.classList.add('hidden-filters');
    } else {
        filtersContainer.classList.remove('hidden-filters');
    }
    
    // Обновляем активный класс у кнопок фильтров (только если они видны, но можно и всегда обновлять — класс .hidden-filters их скроет)
    filterButtons.forEach(btn => {
        const filter = btn.getAttribute('data-filter');
        btn.classList.toggle('active', filter === currentFilter);
    });
};

    if (addButton && taskTitle) {
        addButton.addEventListener('click', () => {
            const title = taskTitle.value;
            const description = taskDesc.value;
            tasks = addTask(tasks, title, description);
            taskTitle.value = '';
            taskDesc.value = '';
            updateUI();
        });
        taskTitle.addEventListener('keypress', (e) => {
            if (e.key === 'Enter') addButton.click();
        });
    } else {
        console.error('Не найдены #taskTitle или #addButton');
    }

    filterButtons.forEach(btn => {
        btn.addEventListener('click', () => {
            currentFilter = btn.getAttribute('data-filter');
            updateUI();
        });
    });

    if (taskListElement) {
        taskListElement.addEventListener('click', (e) => {
            const taskItem = e.target.closest('.task-item');
            if (!taskItem) return;
            const taskId = taskItem.getAttribute('data-id');
            if (e.target.classList.contains('task-checkbox')) {
                tasks = toggleTask(tasks, taskId);
                updateUI();
            } else if (e.target.classList.contains('delete-btn')) {
                tasks = deleteTask(tasks, taskId);
                updateUI();
            }
        });
    } else {
        console.error('Не найден #taskList');
    }

    updateUI();
});