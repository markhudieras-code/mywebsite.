let tasks = [];
let currentFilter = 'all';

// Load theme preference
function loadTheme() {
    const savedTheme = localStorage.getItem('theme') || 'light';
    if (savedTheme === 'dark') {
        document.body.classList.add('dark-mode');
        updateThemeIcon();
    }
}

function toggleTheme() {
    document.body.classList.toggle('dark-mode');
    const isDark = document.body.classList.contains('dark-mode');
    localStorage.setItem('theme', isDark ? 'dark' : 'light');
    updateThemeIcon();
}

function updateThemeIcon() {
    const themeIcon = document.getElementById('themeIcon');
    const isDark = document.body.classList.contains('dark-mode');
    
    if (isDark) {
        // Sun icon for switching to light mode
        themeIcon.innerHTML = '<circle cx="12" cy="12" r="5"></circle><line x1="12" y1="1" x2="12" y2="3"></line><line x1="12" y1="21" x2="12" y2="23"></line><line x1="4.22" y1="4.22" x2="5.64" y2="5.64"></line><line x1="18.36" y1="18.36" x2="19.78" y2="19.78"></line><line x1="1" y1="12" x2="3" y2="12"></line><line x1="21" y1="12" x2="23" y2="12"></line><line x1="4.22" y1="19.78" x2="5.64" y2="18.36"></line><line x1="18.36" y1="5.64" x2="19.78" y2="4.22"></line>';
    } else {
        // Moon icon for switching to dark mode
        themeIcon.innerHTML = '<path d="M21 12.79A9 9 0 1 1 11.21 3 7 7 0 0 0 21 12.79z"></path>';
    }
}

// Load theme on page load
loadTheme();

function showRegister() {
    document.getElementById('loginPage').classList.add('hidden');
    document.getElementById('registerPage').classList.remove('hidden');
}

function showLogin() {
    document.getElementById('registerPage').classList.add('hidden');
    document.getElementById('loginPage').classList.remove('hidden');
}

function register() {
    const name = document.getElementById('registerName').value;
    const email = document.getElementById('registerEmail').value;
    const password = document.getElementById('registerPassword').value;

    if (name && email && password) {
        localStorage.setItem('userName', name);
        localStorage.setItem('userEmail', email);
        localStorage.setItem('userPassword', password);
        alert('Account created successfully! Please sign in.');
        showLogin();
    } else {
        alert('Please fill in all fields');
    }
}

function login() {
    const email = document.getElementById('loginEmail').value;
    const password = document.getElementById('loginPassword').value;

    if (email && password) {
        const savedEmail = localStorage.getItem('userEmail');
        const savedPassword = localStorage.getItem('userPassword');
        const savedName = localStorage.getItem('userName');

        if (savedEmail === email && savedPassword === password) {
            document.getElementById('loginPage').classList.add('hidden');
            document.getElementById('dashboard').classList.remove('hidden');
            document.getElementById('bottomNav').classList.remove('hidden');
            document.getElementById('userName').textContent = savedName || 'Student';
            loadTasks();
        } else if (savedEmail === email && savedPassword !== password) {
            alert('Incorrect password. Please try again.');
        } else {
            alert('Account not found. Please register first.');
        }
    } else {
        alert('Please enter your credentials');
    }
}

function logout() {
    document.getElementById('dashboard').classList.add('hidden');
    document.getElementById('bottomNav').classList.add('hidden');
    document.getElementById('loginPage').classList.remove('hidden');
    document.getElementById('loginEmail').value = '';
    document.getElementById('loginPassword').value = '';
}

function navigateTo(page) {
    // Hide all pages
    document.getElementById('tasksPage').classList.add('hidden');
    document.getElementById('calendarPage').classList.add('hidden');
    document.getElementById('statsPage').classList.add('hidden');
    document.getElementById('profilePage').classList.add('hidden');
    
    // Update active state in nav bar
    document.querySelectorAll('.nav-item').forEach(item => {
        item.classList.remove('active');
    });
    event.target.closest('.nav-item').classList.add('active');

    // Show selected page and update title
    const pageTitle = document.getElementById('pageTitle');
    
    if (page === 'tasks') {
        document.getElementById('tasksPage').classList.remove('hidden');
        pageTitle.textContent = 'My Tasks';
    } else if (page === 'calendar') {
        document.getElementById('calendarPage').classList.remove('hidden');
        pageTitle.textContent = 'Calendar';
        renderCalendarTasks();
    } else if (page === 'stats') {
        document.getElementById('statsPage').classList.remove('hidden');
        pageTitle.textContent = 'Statistics';
        updateStats();
    } else if (page === 'profile') {
        document.getElementById('profilePage').classList.remove('hidden');
        pageTitle.textContent = 'Profile';
        updateProfile();
    }
}

function renderCalendarTasks() {
    const calendarTasksList = document.getElementById('calendarTasks');
    
    // Filter tasks by due date and sort
    const sortedTasks = [...tasks]
        .filter(t => !t.completed)
        .sort((a, b) => new Date(a.dueDate) - new Date(b.dueDate));

    if (sortedTasks.length === 0) {
        calendarTasksList.innerHTML = `
            <div class="empty-state">
                <h3>No upcoming tasks</h3>
                <p>All caught up!</p>
            </div>
        `;
        return;
    }

    calendarTasksList.innerHTML = sortedTasks.map(task => {
        const dueDate = new Date(task.dueDate);
        const today = new Date();
        const daysUntil = Math.ceil((dueDate - today) / (1000 * 60 * 60 * 24));
        
        let dueDateText = '';
        if (daysUntil < 0) {
            dueDateText = `<span style="color: #dc2626; font-weight: 600;">Overdue by ${Math.abs(daysUntil)} days</span>`;
        } else if (daysUntil === 0) {
            dueDateText = `<span style="color: #f59e0b; font-weight: 600;">Due Today</span>`;
        } else if (daysUntil === 1) {
            dueDateText = `<span style="color: #3b82f6; font-weight: 600;">Due Tomorrow</span>`;
        } else {
            dueDateText = `Due in ${daysUntil} days`;
        }

        return `
            <div class="task-item" style="margin-bottom: 12px;">
                <div class="task-details">
                    <h4>${task.title}</h4>
                    <p>Subject: ${task.subject} • ${dueDateText}</p>
                    <div class="task-meta">
                        <span class="task-badge priority-${task.priority}">${task.priority.toUpperCase()}</span>
                    </div>
                </div>
            </div>
        `;
    }).join('');
}

function updateStats() {
    const total = tasks.length;
    const completed = tasks.filter(t => t.completed).length;
    const completionRate = total > 0 ? Math.round((completed / total) * 100) : 0;
    
    document.getElementById('statsTotal').textContent = total;
    document.getElementById('statsCompleted').textContent = completed;
    document.getElementById('statsCompletionRate').textContent = completionRate + '%';
    
    // Priority breakdown
    const highCount = tasks.filter(t => t.priority === 'high').length;
    const mediumCount = tasks.filter(t => t.priority === 'medium').length;
    const lowCount = tasks.filter(t => t.priority === 'low').length;
    
    document.getElementById('highPriorityCount').textContent = highCount;
    document.getElementById('mediumPriorityCount').textContent = mediumCount;
    document.getElementById('lowPriorityCount').textContent = lowCount;
}

function updateProfile() {
    const userName = localStorage.getItem('userName') || 'Student';
    const userEmail = localStorage.getItem('userEmail') || 'student@example.com';
    
    // Get initials
    const initials = userName.split(' ').map(n => n[0]).join('').toUpperCase().substring(0, 2);
    
    document.getElementById('userInitials').textContent = initials;
    document.getElementById('profileName').textContent = userName;
    document.getElementById('profileEmail').textContent = userEmail;
    document.getElementById('profileNameDetail').textContent = userName;
    document.getElementById('profileEmailDetail').textContent = userEmail;
    
    // Get member since date (when they first registered)
    const memberDate = new Date().toLocaleDateString('en-US', { 
        month: 'long', 
        year: 'numeric' 
    });
    document.getElementById('memberSince').textContent = memberDate;
}

function loadTasks() {
    const savedTasks = localStorage.getItem('studentTasks');
    if (savedTasks) {
        tasks = JSON.parse(savedTasks);
        renderTasks();
    }
}

function saveTasks() {
    localStorage.setItem('studentTasks', JSON.stringify(tasks));
}

function addTask() {
    const title = document.getElementById('taskTitle').value;
    const subject = document.getElementById('taskSubject').value;
    const dueDate = document.getElementById('taskDueDate').value;
    const priority = document.getElementById('taskPriority').value;

    if (title && subject && dueDate) {
        const task = {
            id: Date.now(),
            title: title,
            subject: subject,
            dueDate: dueDate,
            priority: priority,
            completed: false,
            createdAt: new Date().toISOString()
        };

        tasks.push(task);
        saveTasks();
        renderTasks();

        // Clear inputs
        document.getElementById('taskTitle').value = '';
        document.getElementById('taskSubject').value = '';
        document.getElementById('taskDueDate').value = '';
        document.getElementById('taskPriority').value = 'medium';
    } else {
        alert('Please fill in all task fields');
    }
}

function toggleComplete(id) {
    const task = tasks.find(t => t.id === id);
    if (task) {
        task.completed = !task.completed;
        saveTasks();
        renderTasks();
    }
}

function deleteTask(id) {
    if (confirm('Are you sure you want to delete this task?')) {
        tasks = tasks.filter(t => t.id !== id);
        saveTasks();
        renderTasks();
    }
}

function filterTasks(filter) {
    currentFilter = filter;
    
    // Update active button
    document.querySelectorAll('.filter-btn').forEach(btn => {
        btn.classList.remove('active');
    });
    event.target.classList.add('active');
    
    renderTasks();
}

function renderTasks() {
    const tasksList = document.getElementById('tasksList');
    
    let filteredTasks = tasks;
    if (currentFilter === 'completed') {
        filteredTasks = tasks.filter(t => t.completed);
    } else if (currentFilter === 'pending') {
        filteredTasks = tasks.filter(t => !t.completed);
    }

    // Update stats
    document.getElementById('totalTasks').textContent = tasks.length;
    document.getElementById('completedTasks').textContent = tasks.filter(t => t.completed).length;
    document.getElementById('pendingTasks').textContent = tasks.filter(t => !t.completed).length;

    if (filteredTasks.length === 0) {
        tasksList.innerHTML = `
            <div class="empty-state">
                <h3>No tasks found</h3>
                <p>Add a new task to get started!</p>
            </div>
        `;
        return;
    }

    tasksList.innerHTML = filteredTasks.map(task => {
        const dueDate = new Date(task.dueDate);
        const formattedDate = dueDate.toLocaleDateString('en-US', { 
            month: 'short', 
            day: 'numeric', 
            year: 'numeric' 
        });

        return `
            <div class="task-item ${task.completed ? 'completed' : ''}">
                <div class="task-details">
                    <h4>${task.title}</h4>
                    <p>Subject: ${task.subject}</p>
                    <div class="task-meta">
                        <span class="task-badge priority-${task.priority}">${task.priority.toUpperCase()}</span>
                        <span class="task-badge" style="background: #e3f2fd; color: #1976d2;">Due: ${formattedDate}</span>
                    </div>
                </div>
                <div class="task-actions">
                    ${!task.completed ? 
                        `<button class="complete-btn" onclick="toggleComplete(${task.id})">✓ Complete</button>` :
                        `<button class="secondary-btn" onclick="toggleComplete(${task.id})">↻ Undo</button>`
                    }
                    <button class="delete-btn" onclick="deleteTask(${task.id})">Delete</button>
                </div>
            </div>
        `;
    }).join('');
}