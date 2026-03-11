const API_URL = getApiUrl('/api/tasks');

document.addEventListener('DOMContentLoaded', () => {
  const token = localStorage.getItem('token');
  const user = JSON.parse(localStorage.getItem('user'));

  if (!token) {
    window.location.href = 'index.html';
    return;
  }

  // Elements
  const logoutBtn = document.getElementById('logoutBtn');
  const taskList = document.getElementById('task-list');
  const emptyState = document.getElementById('empty-state');
  const addTaskForm = document.getElementById('add-task-form');
  const newTaskInput = document.getElementById('new-task-title');
  const newTaskDesc = document.getElementById('new-task-description');
  const newTaskPriority = document.getElementById('new-task-priority');
  const newTaskReminder = document.getElementById('new-task-reminder');
  const filterLinks = document.querySelectorAll('.nav-links a');
  
  // Analytics Elements
  const statTotal = document.getElementById('stat-total');
  const statCompleted = document.getElementById('stat-completed');
  const statPending = document.getElementById('stat-pending');
  
  // Date Navigation Elements
  const prevDateBtn = document.getElementById('prev-date');
  const nextDateBtn = document.getElementById('next-date');
  const listTitle = document.getElementById('list-title');
  const currentDateText = document.getElementById('current-date-text');
  const todayBtn = document.getElementById('today-btn');

  let currentFilter = 'all';
  let currentViewDate = new Date();
  currentViewDate.setHours(0, 0, 0, 0);

  // Logout
  logoutBtn.addEventListener('click', () => {
    localStorage.removeItem('token');
    localStorage.removeItem('user');
    window.location.href = 'index.html';
  });

  // Fetch Tasks
  const fetchTasks = async () => {
    try {
      const isCompletedView = currentFilter === 'completed';
      const dateStr = currentViewDate.toISOString().split('T')[0];
      const res = await fetch(`${API_URL}?date=${dateStr}&completed=${isCompletedView}`, {
        headers: { 'x-auth-token': token }
      });
      if (!res.ok) {
        if(res.status === 401) {
          localStorage.removeItem('token');
          window.location.href = 'index.html';
        }
        throw new Error('Failed to fetch tasks');
      }
      const tasks = await res.json();
      renderTasks(tasks);
      updateAnalytics(tasks);
      updateDateDisplay();
    } catch(err) {
      console.error('FETCH_TASKS_ERROR:', {
        message: err.message,
        stack: err.stack,
        url: `${API_URL}?date=${dateStr}&completed=${isCompletedView}`
      });
      alert(`Network Error: ${err.message}. Check browser console for details.`);
    }
  };

  const updateDateDisplay = () => {
    const today = new Date();
    today.setHours(0, 0, 0, 0);
    
    const isToday = currentViewDate.getTime() === today.getTime();
    const isYesterday = currentViewDate.getTime() === new Date(today.getTime() - 86400000).getTime();
    const isTomorrow = currentViewDate.getTime() === new Date(today.getTime() + 86400000).getTime();

    if (isToday) listTitle.textContent = 'Today';
    else if (isYesterday) listTitle.textContent = 'Yesterday';
    else if (isTomorrow) listTitle.textContent = 'Tomorrow';
    else listTitle.textContent = currentViewDate.toLocaleDateString('en-US', { month: 'long', day: 'numeric' });

    currentDateText.textContent = currentViewDate.toLocaleDateString('en-US', { weekday: 'long', month: 'long', day: 'numeric' });
  };

  // Render Tasks
  const renderTasks = (tasks) => {
    taskList.innerHTML = '';
    
    // Filter tasks
    let filteredTasks = tasks;
    if (currentFilter === 'all' || currentFilter === 'pending') {
      filteredTasks = tasks.filter(t => !t.completed);
    } else if (currentFilter === 'completed') {
      filteredTasks = tasks.filter(t => t.completed);
    }

    if (filteredTasks.length === 0) {
      emptyState.hidden = false;
    } else {
      emptyState.hidden = true;
      filteredTasks.forEach((task, index) => {
        const priority = task.priority || 1;
        const li = document.createElement('li');
        li.className = `task-item card ${task.completed ? 'completed' : ''}`;
        li.innerHTML = `
          <div class="task-content">
            <div class="task-main-row">
              <span class="task-number">${index + 1}.</span>
              <div class="priority-badge p-${priority}" aria-label="Priority ${priority}" title="Priority ${priority}">${priority}</div>
              <input type="checkbox" class="checkbox-custom" aria-label="Mark task ${task.title} as completed" ${task.completed ? 'checked' : ''} data-id="${task._id}">
              <span class="task-title" title="${task.title}">${task.title}</span>
              ${task.reminderTime && !task.completed ? `<span class="reminder-badge" title="Reminder set for ${new Date(task.reminderTime).toLocaleString()}">🔔</span>` : ''}
              <button class="icon-btn speak-task-btn" aria-label="Speak task details" title="Speak Details" 
                data-title="${task.title}" 
                data-desc="${task.description || ''}" 
                data-priority="${priority}"
                data-reminder="${task.reminderTime ? new Date(task.reminderTime).toLocaleTimeString([], {hour: '2-digit', minute:'2-digit'}) : ''}">
                🔊
              </button>
            </div>
            ${task.description ? `<p class="task-description">${task.description}</p>` : ''}
            ${task.completed && task.completedAt ? `<p class="completion-info">✔ Completed on: ${new Date(task.completedAt).toLocaleString()}</p>` : ''}
          </div>
          <div class="task-actions">
            <button class="icon-btn delete-btn" aria-label="Delete task ${task.title}" title="Delete" data-id="${task._id}">
              🗑️
            </button>
          </div>
        `;
        taskList.appendChild(li);
      });
    }

    attachTaskListeners();
  };

  const attachTaskListeners = () => {
    // Checkbox toggles
    document.querySelectorAll('.checkbox-custom').forEach(cb => {
      cb.addEventListener('change', async (e) => {
        const id = e.target.getAttribute('data-id');
        const completed = e.target.checked;
        if (completed) {
          triggerCelebration();
        }
        await updateTask(id, { completed });
      });
    });

    // Delete buttons
    document.querySelectorAll('.delete-btn').forEach(btn => {
      btn.addEventListener('click', async (e) => {
        const id = e.currentTarget.getAttribute('data-id');
        await deleteTask(id);
      });
    });
  };

  // Add Task
  addTaskForm.addEventListener('submit', async (e) => {
    e.preventDefault();
    const title = newTaskInput.value.trim();
    const description = newTaskDesc.value.trim();
    const priority = parseInt(newTaskPriority.value) || 1;
    const reminderTime = newTaskReminder.value || null;
    const date = currentViewDate.toISOString().split('T')[0];

    if (!title) return;

    try {
      const res = await fetch(API_URL, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'x-auth-token': token
        },
        body: JSON.stringify({ title, priority, description, reminderTime, date })
      });
      if (res.ok) {
        newTaskInput.value = '';
        newTaskDesc.value = '';
        newTaskPriority.value = '1';
        newTaskReminder.value = '';
        fetchTasks();
      }
    } catch(err) {
      console.error(err);
    }
  });

  // Date Navigation
  prevDateBtn.addEventListener('click', () => {
    currentViewDate.setDate(currentViewDate.getDate() - 1);
    fetchTasks();
  });

  nextDateBtn.addEventListener('click', () => {
    currentViewDate.setDate(currentViewDate.getDate() + 1);
    fetchTasks();
  });

  todayBtn.addEventListener('click', () => {
    currentViewDate = new Date();
    currentViewDate.setHours(0, 0, 0, 0);
    fetchTasks();
  });

  // Update Task
  const updateTask = async (id, updates) => {
    try {
      await fetch(`${API_URL}/${id}`, {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
          'x-auth-token': token
        },
        body: JSON.stringify(updates)
      });
      fetchTasks();
    } catch(err) {
      console.error(err);
    }
  };

  // Delete Task
  const deleteTask = async (id) => {
    try {
      await fetch(`${API_URL}/${id}`, {
        method: 'DELETE',
        headers: {
          'x-auth-token': token
        }
      });
      fetchTasks();
    } catch(err) {
      console.error(err);
    }
  };

  // Analytics
  const updateAnalytics = (tasks) => {
    if (!tasks) return;
    const total = tasks.length;
    const completed = tasks.filter(t => t.completed).length;
    const pending = total - completed;
    const progress = total > 0 ? Math.round((completed / total) * 100) : 0;

    statTotal.textContent = total;
    statCompleted.textContent = completed;
    statPending.textContent = pending;

    // Progress Bar
    const progressBar = document.getElementById('progress-bar');
    const progressText = document.getElementById('progress-text');
    if (progressBar && progressText) {
      progressBar.style.width = `${progress}%`;
      progressText.textContent = `${progress}% Complete`;
    }
  };

  const triggerCelebration = () => {
    const analyticsCard = document.querySelector('.analytics-card');
    analyticsCard.classList.remove('celebrate');
    void analyticsCard.offsetWidth; // Trigger reflow
    analyticsCard.classList.add('celebrate');
    window.dispatchEvent(new CustomEvent('taskCompleted'));
  };

  // Filters navigation
  filterLinks.forEach(link => {
    link.addEventListener('click', (e) => {
      e.preventDefault();
      // Update Active class
      filterLinks.forEach(l => {
        l.classList.remove('active');
        l.removeAttribute('aria-current');
      });
      e.target.classList.add('active');
      e.target.setAttribute('aria-current', 'page');
      
      currentFilter = e.target.getAttribute('data-filter');
      fetchTasks(); // Request again or refilter current dataset (requesting makes sync easier)
    });
  });

  // Initial Fetch
  fetchTasks();
});
