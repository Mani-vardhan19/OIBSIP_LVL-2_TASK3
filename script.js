document.addEventListener('DOMContentLoaded', () => {
    const todoForm = document.getElementById('todo-form');
    const taskInput = document.getElementById('task-input');
    const pendingList = document.getElementById('pending-list');
    const completedList = document.getElementById('completed-list');
    
    const pendingCount = document.getElementById('pending-count');
    const completedCount = document.getElementById('completed-count');
    
    const pendingEmpty = document.getElementById('pending-empty');
    const completedEmpty = document.getElementById('completed-empty');

    // State Array
    let tasks = [];

    // Initialize application
    init();

    function init() {
        loadTasks();
        render();

        // Listen for form submissions
        todoForm.addEventListener('submit', (e) => {
            e.preventDefault();
            const text = taskInput.value.trim();
            if (text) {
                addTask(text);
                taskInput.value = '';
            }
        });

        // Set up event delegation on lists
        setupListDelegation(pendingList);
        setupListDelegation(completedList);
    }

    // Load tasks from LocalStorage
    function loadTasks() {
        const storedTasks = localStorage.getItem('oasis_todo_tasks');
        if (storedTasks) {
            try {
                tasks = JSON.parse(storedTasks);
            } catch (error) {
                console.error("Failed to parse stored tasks:", error);
                tasks = [];
            }
        }
    }

    // Save tasks to LocalStorage
    function saveTasks() {
        localStorage.setItem('oasis_todo_tasks', JSON.stringify(tasks));
    }

    // Add a new task object to the state
    function addTask(text) {
        const now = new Date();
        const timestamp = now.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
        
        const newTask = {
            id: 'task_' + Date.now() + '_' + Math.random().toString(36).substr(2, 5),
            text: text,
            completed: false,
            createdAt: timestamp,
            completedAt: null
        };

        tasks.push(newTask);
        saveTasks();
        render();
    }

    // Toggle completed state
    function toggleTask(id) {
        const task = tasks.find(t => t.id === id);
        if (task) {
            task.completed = !task.completed;
            if (task.completed) {
                const now = new Date();
                task.completedAt = now.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
            } else {
                task.completedAt = null;
            }
            saveTasks();
            render();
        }
    }

    // Delete task permanently
    function deleteTask(id) {
        tasks = tasks.filter(t => t.id !== id);
        saveTasks();
        render();
    }

    // Update task text
    function updateTaskText(id, newText) {
        const task = tasks.find(t => t.id === id);
        if (task && newText.trim()) {
            task.text = newText.trim();
            saveTasks();
            render();
        }
    }

    // Core render loop creating elements dynamically (preventing XSS)
    function render() {
        // Clear current elements
        pendingList.innerHTML = '';
        completedList.innerHTML = '';

        let pendingSize = 0;
        let completedSize = 0;

        tasks.forEach(task => {
            const li = createTaskElement(task);
            
            if (task.completed) {
                completedList.appendChild(li);
                completedSize++;
            } else {
                pendingList.appendChild(li);
                pendingSize++;
            }
        });

        // Update indicators
        pendingCount.textContent = `${pendingSize} pending`;
        completedCount.textContent = `${completedSize} completed`;

        // Handle Empty States
        if (pendingSize === 0) {
            pendingEmpty.classList.remove('hidden');
        } else {
            pendingEmpty.classList.add('hidden');
        }

        if (completedSize === 0) {
            completedEmpty.classList.remove('hidden');
        } else {
            completedEmpty.classList.add('hidden');
        }
    }

    // Create a DOM element for a task
    function createTaskElement(task) {
        const li = document.createElement('li');
        li.className = `task-item ${task.completed ? 'completed' : ''}`;
        li.setAttribute('data-id', task.id);

        // Top main content row
        const taskMain = document.createElement('div');
        taskMain.className = 'task-main';

        // Checkbox toggle
        const toggle = document.createElement('input');
        toggle.type = 'checkbox';
        toggle.className = 'task-toggle';
        toggle.checked = task.completed;
        taskMain.appendChild(toggle);

        // Text element
        const textSpan = document.createElement('span');
        textSpan.className = 'task-text';
        textSpan.textContent = task.text;
        taskMain.appendChild(textSpan);

        // Actions wrapper
        const actionsDiv = document.createElement('div');
        actionsDiv.className = 'task-actions';

        // Edit button (only show edit button if task is not completed)
        if (!task.completed) {
            const editBtn = document.createElement('button');
            editBtn.className = 'btn-icon btn-edit';
            editBtn.title = 'Edit Task';
            // SVG Icon for Pencil/Edit
            editBtn.innerHTML = `<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M11 4H4a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2v-7"></path><path d="M18.5 2.5a2.121 2.121 0 1 1 3 3L12 15l-4 1 1-4 9.5-9.5z"></path></svg>`;
            actionsDiv.appendChild(editBtn);
        }

        // Delete button
        const deleteBtn = document.createElement('button');
        deleteBtn.className = 'btn-icon btn-delete';
        deleteBtn.title = 'Delete Task';
        // SVG Icon for Trash/Delete
        deleteBtn.innerHTML = `<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><polyline points="3 6 5 6 21 6"></polyline><path d="M19 6v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6m3 0V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2"></path><line x1="10" y1="11" x2="10" y2="17"></line><line x1="14" y1="11" x2="14" y2="17"></line></svg>`;
        actionsDiv.appendChild(deleteBtn);

        taskMain.appendChild(actionsDiv);
        li.appendChild(taskMain);

        // Bottom metadata row (Timestamps)
        const metaDiv = document.createElement('div');
        metaDiv.className = 'task-meta';

        // Created time
        const createdMeta = document.createElement('span');
        createdMeta.className = 'meta-time';
        createdMeta.innerHTML = `Created: <strong>${task.createdAt}</strong>`;
        metaDiv.appendChild(createdMeta);

        // Completed time
        if (task.completed && task.completedAt) {
            const completedMeta = document.createElement('span');
            completedMeta.className = 'meta-time';
            completedMeta.innerHTML = `Completed: <strong>${task.completedAt}</strong>`;
            metaDiv.appendChild(completedMeta);
        }

        li.appendChild(metaDiv);
        return li;
    }

    // Set up event delegation handlers
    function setupListDelegation(listElement) {
        listElement.addEventListener('click', (e) => {
            const target = e.target;
            const taskItem = target.closest('.task-item');
            if (!taskItem) return;
            const taskId = taskItem.getAttribute('data-id');

            // 1. Check if checkbox toggle is clicked
            if (target.classList.contains('task-toggle')) {
                toggleTask(taskId);
                return;
            }

            // 2. Check if delete button is clicked
            if (target.closest('.btn-delete')) {
                deleteTask(taskId);
                return;
            }

            // 3. Check if edit button is clicked
            if (target.closest('.btn-edit')) {
                enterEditMode(taskItem, taskId);
                return;
            }
        });
    }

    // Enter inline editing mode
    function enterEditMode(taskItem, taskId) {
        const textSpan = taskItem.querySelector('.task-text');
        const actionsDiv = taskItem.querySelector('.task-actions');
        
        if (!textSpan || taskItem.classList.contains('editing')) return;
        
        taskItem.classList.add('editing');
        const originalText = textSpan.textContent;

        // Hide action buttons during editing
        actionsDiv.classList.add('hidden');

        // Replace text element with inline input
        const editInput = document.createElement('input');
        editInput.type = 'text';
        editInput.className = 'edit-input';
        editInput.value = originalText;
        textSpan.replaceWith(editInput);
        editInput.focus();

        // Save changes on blur or pressing Enter
        const finishEdit = () => {
            const value = editInput.value.trim();
            if (value && value !== originalText) {
                updateTaskText(taskId, value);
            } else {
                // If cancelled or empty, restore original state
                editInput.replaceWith(textSpan);
                actionsDiv.classList.remove('hidden');
                taskItem.classList.remove('editing');
            }
        };

        editInput.addEventListener('blur', finishEdit);

        editInput.addEventListener('keydown', (event) => {
            if (event.key === 'Enter') {
                event.preventDefault();
                finishEdit();
            } else if (event.key === 'Escape') {
                editInput.value = originalText; // Cancel
                finishEdit();
            }
        });
    }
});
