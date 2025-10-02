document.addEventListener('DOMContentLoaded', () => {
    // DOM element references
    const taskInput = document.getElementById('task-input');
    const reminderInput = document.getElementById('reminder-input');
    const addTaskForm = document.getElementById('add-task-form');
    const pendingTasksList = document.getElementById('pending-tasks-list');
    const completedTasksList = document.getElementById('completed-tasks-list');
    const progressBar = document.getElementById('progress-bar');
    const progressText = document.getElementById('progress-text');
    const emptyPendingMessage = document.getElementById('empty-pending-message');
    const emptyCompletedMessage = document.getElementById('empty-completed-message');
    const notificationBanner = document.getElementById('notification-banner');
    const enableNotificationsBtn = document.getElementById('enable-notifications-btn');

    // Application state
    let tasks = JSON.parse(localStorage.getItem('tasks')) || [];

    // --- Core Functions ---

    const saveTasks = () => {
        localStorage.setItem('tasks', JSON.stringify(tasks));
    };

    const renderTasks = () => {
        pendingTasksList.innerHTML = '';
        completedTasksList.innerHTML = '';

        let completedCount = 0;
        let pendingExists = false;
        let completedExists = false;

        if (tasks.length > 0) {
            tasks.forEach(task => {
                const taskElement = createTaskElement(task);
                if (task.completed) {
                    completedTasksList.appendChild(taskElement);
                    completedCount++;
                    completedExists = true;
                } else {
                    pendingTasksList.appendChild(taskElement);
                    pendingExists = true;
                }
            });
        }
        
        emptyPendingMessage.style.display = pendingExists ? 'none' : 'block';
        emptyCompletedMessage.style.display = completedExists ? 'none' : 'block';
        updateProgress(completedCount, tasks.length);
    };

    const createTaskElement = (task) => {
        const li = document.createElement('li');
        li.className = `task-item ${task.completed ? 'completed' : ''}`;
        li.dataset.id = task.id;

        const reminderInfo = task.reminder
            ? `<div class="reminder-info">
                 <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" fill="currentColor" viewBox="0 0 16 16">
                    <path d="M8 3.5a.5.5 0 0 0-1 0V9a.5.5 0 0 0 .252.434l3.5 2a.5.5 0 0 0 .496-.868L8 8.71V3.5z"/>
                    <path d="M8 16A8 8 0 1 0 8 0a8 8 0 0 0 0 16zm7-8A7 7 0 1 1 1 8a7 7 0 0 1 14 0z"/>
                 </svg>
                 <span>${new Date(task.reminder).toLocaleString()}</span>
               </div>`
            : '';
        
        const textStyle = task.completed ? 'style="text-decoration: line-through;"' : '';

        li.innerHTML = `
            <button class="action-btn toggle-complete-btn">
                ${task.completed 
                    ? `<svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" fill="currentColor" style="color: var(--accent-color);" viewBox="0 0 16 16"><path d="M16 8A8 8 0 1 1 0 8a8 8 0 0 1 16 0zm-3.97-3.03a.75.75 0 0 0-1.08.022L7.477 9.417 5.384 7.323a.75.75 0 0 0-1.06 1.06L6.97 11.03a.75.75 0 0 0 1.079-.02l3.992-4.99a.75.75 0 0 0-.01-1.05z"/></svg>`
                    : `<svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" fill="currentColor" viewBox="0 0 16 16"><path d="M8 15A7 7 0 1 1 8 1a7 7 0 0 1 0 14zm0 1A8 8 0 1 0 8 0a8 8 0 0 0 0 16z"/></svg>`}
            </button>
            <div class="task-content">
                <span class="task-text-content" ${textStyle}>${task.text}</span>
                <div class="edit-container hidden">
                    <input type="text" class="edit-input" value="${task.text}">
                </div>
                ${reminderInfo}
            </div>
            <div class="task-actions">
                <button class="action-btn edit-btn">
                    <svg xmlns="http://www.w3.org/2000/svg" width="20" height="20" fill="currentColor" viewBox="0 0 16 16"><path d="M15.502 1.94a.5.5 0 0 1 0 .706L14.459 3.69l-2-2L13.502.646a.5.5 0 0 1 .707 0l1.293 1.293zm-1.75 2.456-2-2L4.939 9.21a.5.5 0 0 0-.121.196l-.805 2.414a.25.25 0 0 0 .316.316l2.414-.805a.5.5 0 0 0 .196-.12l6.813-6.814z"/><path fill-rule="evenodd" d="M1 13.5A1.5 1.5 0 0 0 2.5 15h11a1.5 1.5 0 0 0 1.5-1.5v-6a.5.5 0 0 0-1 0v6a.5.5 0 0 1-.5.5h-11a.5.5 0 0 1-.5-.5v-11a.5.5 0 0 1 .5-.5H9a.5.5 0 0 0 0-1H2.5A1.5 1.5 0 0 0 1 2.5v11z"/></svg>
                </button>
                <button class="action-btn save-btn hidden">
                    <svg xmlns="http://www.w3.org/2000/svg" width="20" height="20" fill="currentColor" viewBox="0 0 16 16"><path d="M12.736 3.97a.733.733 0 0 1 1.047 0c.286.289.29.756.01 1.05L7.88 12.01a.733.733 0 0 1-1.065.02L3.217 8.384a.757.757 0 0 1 0-1.06.733.733 0 0 1 1.047 0l3.052 3.093 5.4-6.425a.247.247 0 0 1 .02-.022z"/></svg>
                </button>
                <button class="action-btn delete-btn">
                    <svg xmlns="http://www.w3.org/2000/svg" width="20" height="20" fill="currentColor" viewBox="0 0 16 16"><path d="M5.5 5.5A.5.5 0 0 1 6 6v6a.5.5 0 0 1-1 0V6a.5.5 0 0 1 .5-.5zm2.5 0a.5.5 0 0 1 .5.5v6a.5.5 0 0 1-1 0V6a.5.5 0 0 1 .5-.5zm3 .5a.5.5 0 0 0-1 0v6a.5.5 0 0 0 1 0V6z"/><path fill-rule="evenodd" d="M14.5 3a1 1 0 0 1-1 1H13v9a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V4h-.5a1 1 0 0 1-1-1V2a1 1 0 0 1 1-1H6a1 1 0 0 1 1-1h2a1 1 0 0 1 1 1h3.5a1 1 0 0 1 1 1v1zM4.118 4 4 4.059V13a1 1 0 0 0 1 1h6a1 1 0 0 0 1-1V4.059L11.882 4H4.118zM2.5 3V2h11v1h-11z"/></svg>
                </button>
            </div>
        `;
        return li;
    };

    const updateProgress = (completed, total) => {
        const percentage = total > 0 ? (completed / total) * 100 : 0;
        progressBar.style.width = `${percentage}%`;
        progressText.textContent = `${completed}/${total} Tasks`;
    };

    // --- Event Handlers ---

    const handleAddTask = (e) => {
        e.preventDefault();
        const text = taskInput.value.trim();
        const reminderValue = reminderInput.value;
        if (text) {
            const newTask = {
                id: Date.now(),
                text: text,
                completed: false,
                reminder: reminderValue || null,
                notified: false,
            };
            tasks.unshift(newTask);
            saveTasks();
            renderTasks();
            taskInput.value = '';
            reminderInput.value = '';
            taskInput.focus();
        }
    };

    const handleTaskListClick = (e) => {
        const button = e.target.closest('.action-btn');
        if (!button) return;

        const li = button.closest('.task-item');
        const taskId = Number(li.dataset.id);

        if (button.classList.contains('toggle-complete-btn')) {
            toggleTaskComplete(taskId);
        } else if (button.classList.contains('delete-btn')) {
            deleteTask(taskId);
        } else if (button.classList.contains('edit-btn')) {
            enterEditMode(li);
        } else if (button.classList.contains('save-btn')) {
            saveTaskEdit(li, taskId);
        }
    };

    const toggleTaskComplete = (id) => {
        tasks = tasks.map(t => (t.id === id ? { ...t, completed: !t.completed } : t));
        saveTasks();
        renderTasks();
    };

    const deleteTask = (id) => {
        tasks = tasks.filter(t => t.id !== id);
        saveTasks();
        renderTasks();
    };

    const enterEditMode = (li) => {
        const textSpan = li.querySelector('.task-text-content');
        const editContainer = li.querySelector('.edit-container');
        const editBtn = li.querySelector('.edit-btn');
        const saveBtn = li.querySelector('.save-btn');
        const editInput = editContainer.querySelector('.edit-input');

        textSpan.classList.add('hidden');
        editBtn.classList.add('hidden');
        editContainer.classList.remove('hidden');
        saveBtn.classList.remove('hidden');
        editInput.focus();
        editInput.select();
    };

    const saveTaskEdit = (li, id) => {
        const editInput = li.querySelector('.edit-input');
        const newText = editInput.value.trim();
        if (newText) {
            tasks = tasks.map(t => (t.id === id ? { ...t, text: newText } : t));
            saveTasks();
            renderTasks();
        }
    };

    // --- Notification System ---

    const handleNotificationPermission = () => {
        if (!('Notification' in window)) {
            // A simple fallback for browsers that don't support notifications
            const modal = document.createElement('div');
            modal.style.cssText = 'position:fixed; top:20px; left:50%; transform:translateX(-50%); background: #f43f5e; color:white; padding:10px 20px; border-radius:8px; z-index:1000;';
            modal.textContent = 'This browser does not support desktop notifications.';
            document.body.appendChild(modal);
            setTimeout(() => modal.remove(), 3000);
            notificationBanner.classList.add('hidden');
            return;
        }
        
        Notification.requestPermission().then(permission => {
            if (permission === 'granted') {
                notificationBanner.classList.add('hidden');
                new Notification('Notifications Enabled!', {
                    body: 'You will now receive reminders for your tasks.',
                });
            }
        });
    };

    const checkReminders = () => {
        const now = new Date();
        let changed = false;
        tasks.forEach(task => {
            if (!task.completed && task.reminder && !task.notified) {
                const reminderDate = new Date(task.reminder);
                if (reminderDate <= now) {
                    new Notification('Task Reminder!', {
                        body: task.text,
                    });
                    task.notified = true;
                    changed = true;
                }
            }
        });
        if (changed) {
            saveTasks();
        }
    };

    // --- Initial Setup ---

    addTaskForm.addEventListener('submit', handleAddTask);
    pendingTasksList.addEventListener('click', handleTaskListClick);
    completedTasksList.addEventListener('click', handleTaskListClick);
    enableNotificationsBtn.addEventListener('click', handleNotificationPermission);

    if ('Notification' in window && Notification.permission !== 'granted') {
        notificationBanner.classList.remove('hidden');
    }

    renderTasks();
    setInterval(checkReminders, 30000); // Check for reminders every 30 seconds
});

