/* ==========================================
   PUB MANAGER - CORE APPLICATION LOGIC
   ========================================== */

// Application State
const AppState = {
  currentUser: null,
  defects: [],
  changeRequests: [],
  resolvedItems: [],
  intakes: [],
  stories: [],
  epics: [],
  tasks: [],
  
  init() {
    this.loadUser();
    this.loadData();
    this.updateDashboard();
  },

  loadUser() {
    const userJson = sessionStorage.getItem('loggedInUser');
    if (userJson) {
      this.currentUser = JSON.parse(userJson);
    } else {
      window.location.href = 'login.html';
    }
  },

  loadData() {
    // Load defects
    const storedDefects = localStorage.getItem('pub_defects');
    this.defects = storedDefects ? JSON.parse(storedDefects) : [];

    // Load change requests
    const storedCRs = localStorage.getItem('pub_changeRequests');
    this.changeRequests = storedCRs ? JSON.parse(storedCRs) : [];

    // Load resolved items
    const storedResolved = localStorage.getItem('pub_resolved');
    this.resolvedItems = storedResolved ? JSON.parse(storedResolved) : [];

    // Load intakes
    const storedIntakes = localStorage.getItem('pub_intakes');
    this.intakes = storedIntakes ? JSON.parse(storedIntakes) : [];

    // Load stories
    const storedStories = localStorage.getItem('pub_stories');
    this.stories = storedStories ? JSON.parse(storedStories) : [];

    // Load epics
    const storedEpics = localStorage.getItem('pub_epics');
    this.epics = storedEpics ? JSON.parse(storedEpics) : [];

    // Load tasks
    const storedTasks = localStorage.getItem('pub_tasks');
    this.tasks = storedTasks ? JSON.parse(storedTasks) : [];
  },

  saveData() {
    localStorage.setItem('pub_defects', JSON.stringify(this.defects));
    localStorage.setItem('pub_changeRequests', JSON.stringify(this.changeRequests));
    localStorage.setItem('pub_resolved', JSON.stringify(this.resolvedItems));
    localStorage.setItem('pub_intakes', JSON.stringify(this.intakes));
    localStorage.setItem('pub_stories', JSON.stringify(this.stories));
    localStorage.setItem('pub_epics', JSON.stringify(this.epics));
    localStorage.setItem('pub_tasks', JSON.stringify(this.tasks));
  },

  addDefect(defect) {
    const id = this.generateId();
    defect.id = id;
    defect.creationDate = new Date().toISOString().split('T')[0];
    defect.createdBy = this.currentUser.name;
    defect.status = 'Open';
    this.defects.push(defect);
    this.saveData();
    this.logActivity(`Added defect ${defect.jiraId}`, '🐛');
    return defect;
  },

  addChangeRequest(cr) {
    const id = this.generateId();
    cr.id = id;
    cr.creationDate = new Date().toISOString().split('T')[0];
    cr.createdBy = this.currentUser.name;
    cr.status = 'Open';
    this.changeRequests.push(cr);
    this.saveData();
    this.logActivity(`Added change request ${cr.jiraId}`, '📝');
    return cr;
  },

  resolveDefect(defectId) {
    const defect = this.defects.find(d => d.id === defectId);
    if (defect) {
      defect.status = 'Resolved';
      defect.resolvedDate = new Date().toISOString().split('T')[0];
      defect.resolvedBy = this.currentUser.name;
      this.resolvedItems.push({ ...defect, type: 'defect' });
      this.defects = this.defects.filter(d => d.id !== defectId);
      this.saveData();
      this.logActivity(`Resolved defect ${defect.jiraId}`, '✅');
    }
  },

  resolveCR(crId) {
    const cr = this.changeRequests.find(c => c.id === crId);
    if (cr) {
      cr.status = 'Resolved';
      cr.resolvedDate = new Date().toISOString().split('T')[0];
      cr.resolvedBy = this.currentUser.name;
      this.resolvedItems.push({ ...cr, type: 'cr' });
      this.changeRequests = this.changeRequests.filter(c => c.id !== crId);
      this.saveData();
      this.logActivity(`Resolved change request ${cr.jiraId}`, '✅');
    }
  },

  deleteDefect(defectId) {
    this.defects = this.defects.filter(d => d.id !== defectId);
    this.saveData();
  },

  deleteCR(crId) {
    this.changeRequests = this.changeRequests.filter(c => c.id !== crId);
    this.saveData();
  },

  addIntake(intake) {
    const id = this.generateId();
    intake.id = id;
    intake.creationDate = new Date().toISOString().split('T')[0];
    intake.createdBy = this.currentUser.name;
    intake.status = 'Not Started';
    this.intakes.push(intake);
    this.saveData();
    this.logActivity(`Added intake ${intake.jiraId}`, '📥');
    return intake;
  },

  addStory(story) {
    const id = this.generateId();
    story.id = id;
    story.creationDate = new Date().toISOString().split('T')[0];
    story.createdBy = this.currentUser.name;
    story.status = 'Not Started';
    this.stories.push(story);
    this.saveData();
    this.logActivity(`Added story ${story.jiraId}`, '📖');
    return story;
  },

  addEpic(epic) {
    const id = this.generateId();
    epic.id = id;
    epic.creationDate = new Date().toISOString().split('T')[0];
    epic.createdBy = this.currentUser.name;
    epic.status = 'Planning';
    this.epics.push(epic);
    this.saveData();
    this.logActivity(`Added epic ${epic.jiraId}`, '🎯');
    return epic;
  },

  addTask(task) {
    const id = this.generateId();
    task.id = id;
    task.creationDate = new Date().toISOString().split('T')[0];
    task.createdBy = this.currentUser.name;
    task.status = 'To Do';
    this.tasks.push(task);
    this.saveData();
    this.logActivity(`Added task ${task.jiraId}`, '✓');
    return task;
  },

  deleteIntake(intakeId) {
    this.intakes = this.intakes.filter(i => i.id !== intakeId);
    this.saveData();
  },

  deleteStory(storyId) {
    this.stories = this.stories.filter(s => s.id !== storyId);
    this.saveData();
  },

  deleteEpic(epicId) {
    this.epics = this.epics.filter(e => e.id !== epicId);
    this.saveData();
  },

  deleteTask(taskId) {
    this.tasks = this.tasks.filter(t => t.id !== taskId);
    this.saveData();
  },

  generateId() {
    return Math.random().toString(36).substr(2, 8).toUpperCase();
  },

  logActivity(message, icon) {
    const activities = JSON.parse(localStorage.getItem('pub_activities') || '[]');
    activities.unshift({
      message,
      icon,
      timestamp: new Date().toISOString(),
      user: this.currentUser.name
    });
    // Keep only last 20 activities
    if (activities.length > 20) {
      activities.pop();
    }
    localStorage.setItem('pub_activities', JSON.stringify(activities));
  },

  updateDashboard() {
    document.getElementById('openDefectsCount').textContent = this.defects.length;
    document.getElementById('openCRCount').textContent = this.changeRequests.length;
    document.getElementById('resolvedCount').textContent = this.resolvedItems.length;
    
    const highPriority = [
      ...this.defects.filter(d => d.priority === 'Critical' || d.priority === 'High'),
      ...this.changeRequests.filter(c => c.priority === 'Critical' || c.priority === 'High')
    ].length;
    
    document.getElementById('highPriorityCount').textContent = highPriority;
    document.getElementById('defectBadge').textContent = this.defects.length;
    document.getElementById('crBadge').textContent = this.changeRequests.length;
    document.getElementById('resolvedBadge').textContent = this.resolvedItems.length;
    document.getElementById('intakeBadge').textContent = this.intakes.length;
    document.getElementById('storyBadge').textContent = this.stories.length;
    document.getElementById('epicBadge').textContent = this.epics.length;
    document.getElementById('taskBadge').textContent = this.tasks.length;
  }
};

// User Interface Management
const UIManager = {
  init() {
    this.setupEventListeners();
    this.updateUserProfile();
  },

  setupEventListeners() {
    // Search and filter listeners
    document.getElementById('defectSearchId')?.addEventListener('input', () => this.filterDefects());
    document.getElementById('defectSearchJira')?.addEventListener('input', () => this.filterDefects());
    document.getElementById('defectStatusFilter')?.addEventListener('change', () => this.filterDefects());
    document.getElementById('defectSortJira')?.addEventListener('change', () => this.filterDefects());
    
    document.getElementById('crSearchId')?.addEventListener('input', () => this.filterCRs());
    document.getElementById('crSearchJira')?.addEventListener('input', () => this.filterCRs());
    document.getElementById('crStatusFilter')?.addEventListener('change', () => this.filterCRs());
    document.getElementById('crSortJira')?.addEventListener('change', () => this.filterCRs());

    document.getElementById('intakeSearchId')?.addEventListener('input', () => this.filterIntakes());
    document.getElementById('intakeSearchJira')?.addEventListener('input', () => this.filterIntakes());
    document.getElementById('intakeStatusFilter')?.addEventListener('change', () => this.filterIntakes());

    document.getElementById('storySearchId')?.addEventListener('input', () => this.filterStories());
    document.getElementById('storySearchJira')?.addEventListener('input', () => this.filterStories());
    document.getElementById('storyStatusFilter')?.addEventListener('change', () => this.filterStories());

    document.getElementById('epicSearchId')?.addEventListener('input', () => this.filterEpics());
    document.getElementById('epicSearchJira')?.addEventListener('input', () => this.filterEpics());
    document.getElementById('epicStatusFilter')?.addEventListener('change', () => this.filterEpics());

    document.getElementById('taskSearchId')?.addEventListener('input', () => this.filterTasks());
    document.getElementById('taskSearchJira')?.addEventListener('input', () => this.filterTasks());
    document.getElementById('taskStatusFilter')?.addEventListener('change', () => this.filterTasks());

    // Close menus on escape
    document.addEventListener('keydown', (e) => {
      if (e.key === 'Escape') {
        this.closeUserMenu();
      }
    });
  },

  updateUserProfile() {
    const user = AppState.currentUser;
    if (user) {
      const avatar = user.name.charAt(0).toUpperCase();
      document.getElementById('userAvatar').textContent = avatar;
      document.getElementById('userName').textContent = user.name;
      document.getElementById('userMenuAvatar').textContent = avatar;
      document.getElementById('userMenuEmail').textContent = user.email || 'No email';
      document.getElementById('userMenuManager').textContent = `Manager: ${user.manager || 'Not Assigned'}`;
    }
  },

  closeUserMenu() {
    closeUserMenu();
  },

  filterDefects() {
    const idSearch = document.getElementById('defectSearchId')?.value.toLowerCase() || '';
    const jiraSearch = document.getElementById('defectSearchJira')?.value.toLowerCase() || '';
    const statusFilter = document.getElementById('defectStatusFilter')?.value || '';
    const sortOrder = document.getElementById('defectSortJira')?.value || '';

    let filtered = AppState.defects.filter(d => {
      const matchesId = d.id.toLowerCase().includes(idSearch);
      const matchesJira = d.jiraId.toLowerCase().includes(jiraSearch);
      const matchesStatus = !statusFilter || d.status === statusFilter;
      return matchesId && matchesJira && matchesStatus;
    });

    // Sort by JIRA ticket number if sort order is selected
    if (sortOrder) {
      filtered.sort((a, b) => {
        const numA = this.extractJiraNumber(a.jiraId);
        const numB = this.extractJiraNumber(b.jiraId);
        return sortOrder === 'descending' ? numB - numA : numA - numB;
      });
    }

    this.renderDefects(filtered);
  },

  filterCRs() {
    const idSearch = document.getElementById('crSearchId')?.value.toLowerCase() || '';
    const jiraSearch = document.getElementById('crSearchJira')?.value.toLowerCase() || '';
    const statusFilter = document.getElementById('crStatusFilter')?.value || '';
    const sortOrder = document.getElementById('crSortJira')?.value || '';

    let filtered = AppState.changeRequests.filter(c => {
      const matchesId = c.id.toLowerCase().includes(idSearch);
      const matchesJira = c.jiraId.toLowerCase().includes(jiraSearch);
      const matchesStatus = !statusFilter || c.status === statusFilter;
      return matchesId && matchesJira && matchesStatus;
    });

    // Sort by JIRA ticket number if sort order is selected
    if (sortOrder) {
      filtered.sort((a, b) => {
        const numA = this.extractJiraNumber(a.jiraId);
        const numB = this.extractJiraNumber(b.jiraId);
        return sortOrder === 'descending' ? numB - numA : numA - numB;
      });
    }

    this.renderCRs(filtered);
  },

  filterIntakes() {
    const idSearch = document.getElementById('intakeSearchId')?.value.toLowerCase() || '';
    const jiraSearch = document.getElementById('intakeSearchJira')?.value.toLowerCase() || '';
    const statusFilter = document.getElementById('intakeStatusFilter')?.value || '';

    let filtered = AppState.intakes.filter(i => {
      const matchesId = i.id.toLowerCase().includes(idSearch);
      const matchesJira = i.jiraId.toLowerCase().includes(jiraSearch);
      const matchesStatus = !statusFilter || i.status === statusFilter;
      return matchesId && matchesJira && matchesStatus;
    });

    this.renderIntakes(filtered);
  },

  filterStories() {
    const idSearch = document.getElementById('storySearchId')?.value.toLowerCase() || '';
    const jiraSearch = document.getElementById('storySearchJira')?.value.toLowerCase() || '';
    const statusFilter = document.getElementById('storyStatusFilter')?.value || '';

    let filtered = AppState.stories.filter(s => {
      const matchesId = s.id.toLowerCase().includes(idSearch);
      const matchesJira = s.jiraId.toLowerCase().includes(jiraSearch);
      const matchesStatus = !statusFilter || s.status === statusFilter;
      return matchesId && matchesJira && matchesStatus;
    });

    this.renderStories(filtered);
  },

  filterEpics() {
    const idSearch = document.getElementById('epicSearchId')?.value.toLowerCase() || '';
    const jiraSearch = document.getElementById('epicSearchJira')?.value.toLowerCase() || '';
    const statusFilter = document.getElementById('epicStatusFilter')?.value || '';

    let filtered = AppState.epics.filter(e => {
      const matchesId = e.id.toLowerCase().includes(idSearch);
      const matchesJira = e.jiraId.toLowerCase().includes(jiraSearch);
      const matchesStatus = !statusFilter || e.status === statusFilter;
      return matchesId && matchesJira && matchesStatus;
    });

    this.renderEpics(filtered);
  },

  filterTasks() {
    const idSearch = document.getElementById('taskSearchId')?.value.toLowerCase() || '';
    const jiraSearch = document.getElementById('taskSearchJira')?.value.toLowerCase() || '';
    const statusFilter = document.getElementById('taskStatusFilter')?.value || '';

    let filtered = AppState.tasks.filter(t => {
      const matchesId = t.id.toLowerCase().includes(idSearch);
      const matchesJira = t.jiraId.toLowerCase().includes(jiraSearch);
      const matchesStatus = !statusFilter || t.status === statusFilter;
      return matchesId && matchesJira && matchesStatus;
    });

    this.renderTasks(filtered);
  },

  extractJiraNumber(jiraId) {
    // Extract numeric part from JIRA ID (e.g., "PROJ-123" -> 123)
    const match = jiraId.match(/\d+/);
    return match ? parseInt(match[0], 10) : 0;
  },

  renderDefects(defects) {
    const container = document.getElementById('defectsList');
    
    if (defects.length === 0) {
      container.innerHTML = '<p class="empty-state">No defects match your search. Create your first defect to get started.</p>';
      return;
    }

    container.innerHTML = defects.map(defect => this.createDefectCard(defect)).join('');
  },

  renderCRs(crs) {
    const container = document.getElementById('crsList');
    
    if (crs.length === 0) {
      container.innerHTML = '<p class="empty-state">No change requests match your search. Create your first CR to get started.</p>';
      return;
    }

    container.innerHTML = crs.map(cr => this.createCRCard(cr)).join('');
  },

  renderIntakes(intakes) {
    const container = document.getElementById('intakesList');
    
    if (intakes.length === 0) {
      container.innerHTML = '<p class="empty-state">No intakes match your search. Create your first intake to get started.</p>';
      return;
    }

    container.innerHTML = intakes.map(intake => this.createItemCard(intake, 'intake')).join('');
  },

  renderStories(stories) {
    const container = document.getElementById('storiesList');
    
    if (stories.length === 0) {
      container.innerHTML = '<p class="empty-state">No stories match your search. Create your first story to get started.</p>';
      return;
    }

    container.innerHTML = stories.map(story => this.createItemCard(story, 'story')).join('');
  },

  renderEpics(epics) {
    const container = document.getElementById('epicsList');
    
    if (epics.length === 0) {
      container.innerHTML = '<p class="empty-state">No epics match your search. Create your first epic to get started.</p>';
      return;
    }

    container.innerHTML = epics.map(epic => this.createItemCard(epic, 'epic')).join('');
  },

  renderTasks(tasks) {
    const container = document.getElementById('tasksList');
    
    if (tasks.length === 0) {
      container.innerHTML = '<p class="empty-state">No tasks match your search. Create your first task to get started.</p>';
      return;
    }

    container.innerHTML = tasks.map(task => this.createItemCard(task, 'task')).join('');
  },

  createItemCard(item, type) {
    const icons = { intake: '📥', story: '📖', epic: '🎯', task: '✓' };
    const deleteHandlers = {
      intake: `deleteIntake('${item.id}')`,
      story: `deleteStory('${item.id}')`,
      epic: `deleteEpic('${item.id}')`,
      task: `deleteTask('${item.id}')`
    };

    return `
      <div class="item-card">
        <div class="item-card-header">
          <div>
            <h3 class="item-card-title">${item.jiraId}</h3>
            <p class="item-card-subtitle">${item.title}</p>
          </div>
          <span class="item-card-id">${item.id}</span>
        </div>
        ${item.jiraLink ? `<div style="padding: 0 var(--spacing-lg) var(--spacing-md); border-bottom: 1px solid var(--border);"><a href="${item.jiraLink}" target="_blank" rel="noopener noreferrer" class="jira-link">🔗 View in JIRA</a></div>` : ''}
        <div class="item-card-meta">
          <div class="meta-item">
            <span class="meta-label">Assignee</span>
            <span class="meta-value">${item.assignee || 'Unassigned'}</span>
          </div>
          <div class="meta-item">
            <span class="meta-label">Status</span>
            <span class="status-badge ${item.status.toLowerCase().replace(/[\s\/]/g, '-')}">${item.status}</span>
          </div>
          <div class="meta-item">
            <span class="meta-label">Priority</span>
            <span class="priority-badge ${item.priority ? item.priority.toLowerCase() : 'medium'}">${item.priority || 'Medium'}</span>
          </div>
          <div class="meta-item">
            <span class="meta-label">Created By</span>
            <span class="meta-value">${item.createdBy}</span>
          </div>
          <div class="meta-item">
            <span class="meta-label">Created</span>
            <span class="meta-value">${item.creationDate}</span>
          </div>
          ${item.dueDate ? `<div class="meta-item">
            <span class="meta-label">Due Date</span>
            <span class="meta-value">${item.dueDate}</span>
          </div>` : ''}
        </div>
        <div class="item-card-actions">
          <button class="item-card-action-btn" onclick="viewTicket('${item.id}', '${type}')">👁️ View</button>
          <button class="item-card-action-btn" onclick="${deleteHandlers[type]}">🗑️ Delete</button>
        </div>
      </div>
    `;
  },

  createDefectCard(defect) {
    return `
      <div class="item-card">
        <div class="item-card-header">
          <div>
            <h3 class="item-card-title">${defect.jiraId}</h3>
            <p class="item-card-subtitle">${defect.title}</p>
          </div>
          <span class="item-card-id">${defect.id}</span>
        </div>
        ${defect.jiraLink ? `<div style="padding: 0 var(--spacing-lg) var(--spacing-md); border-bottom: 1px solid var(--border);"><a href="${defect.jiraLink}" target="_blank" rel="noopener noreferrer" class="jira-link">🔗 View in JIRA</a></div>` : ''}
        <div class="item-card-meta">
          <div class="meta-item">
            <span class="meta-label">Assignee</span>
            <span class="meta-value">${defect.assignee || 'Unassigned'}</span>
          </div>
          <div class="meta-item">
            <span class="meta-label">Status</span>
            <span class="status-badge ${defect.status.toLowerCase().replace(/[\s\/]/g, '-')}">${defect.status}</span>
          </div>
          <div class="meta-item">
            <span class="meta-label">Priority</span>
            <span class="priority-badge ${defect.priority.toLowerCase()}">${defect.priority}</span>
          </div>
          <div class="meta-item">
            <span class="meta-label">Created By</span>
            <span class="meta-value">${defect.createdBy}</span>
          </div>
          <div class="meta-item">
            <span class="meta-label">Created</span>
            <span class="meta-value">${defect.creationDate}</span>
          </div>
          <div class="meta-item">
            <span class="meta-label">Due Date</span>
            <span class="meta-value">${defect.dueDate || 'N/A'}</span>
          </div>
        </div>
        <div class="item-card-actions">
          <button class="item-card-action-btn" onclick="viewTicket('${defect.id}', 'defect')">👁️ View</button>
          <button class="item-card-action-btn resolve-btn" onclick="resolveDefect('${defect.id}')">✅ Resolve</button>
          <button class="item-card-action-btn" onclick="editDefect('${defect.id}')">✏️ Edit</button>
          <button class="item-card-action-btn delete-btn" onclick="deleteDefect('${defect.id}')">🗑️ Delete</button>
        </div>
      </div>
    `;
  },

  createCRCard(cr) {
    return `
      <div class="item-card">
        <div class="item-card-header">
          <div>
            <h3 class="item-card-title">${cr.jiraId}</h3>
            <p class="item-card-subtitle">${cr.title}</p>
          </div>
          <span class="item-card-id">${cr.id}</span>
        </div>
        ${cr.jiraLink ? `<div style="padding: 0 var(--spacing-lg) var(--spacing-md); border-bottom: 1px solid var(--border);"><a href="${cr.jiraLink}" target="_blank" rel="noopener noreferrer" class="jira-link">🔗 View in JIRA</a></div>` : ''}
        <div class="item-card-meta">
          <div class="meta-item">
            <span class="meta-label">Assignee</span>
            <span class="meta-value">${cr.assignee || 'Unassigned'}</span>
          </div>
          <div class="meta-item">
            <span class="meta-label">Status</span>
            <span class="status-badge ${cr.status.toLowerCase().replace(/[\s\/]/g, '-')}">${cr.status}</span>
          </div>
          <div class="meta-item">
            <span class="meta-label">Priority</span>
            <span class="priority-badge ${cr.priority.toLowerCase()}">${cr.priority}</span>
          </div>
          <div class="meta-item">
            <span class="meta-label">Created By</span>
            <span class="meta-value">${cr.createdBy}</span>
          </div>
          <div class="meta-item">
            <span class="meta-label">Created</span>
            <span class="meta-value">${cr.creationDate}</span>
          </div>
          <div class="meta-item">
            <span class="meta-label">Due Date</span>
            <span class="meta-value">${cr.dueDate || 'N/A'}</span>
          </div>
        </div>
        <div class="item-card-actions">
          <button class="item-card-action-btn" onclick="viewTicket('${cr.id}', 'cr')">👁️ View</button>
          <button class="item-card-action-btn resolve-btn" onclick="resolveCR('${cr.id}')">✅ Resolve</button>
          <button class="item-card-action-btn" onclick="editCR('${cr.id}')">✏️ Edit</button>
          <button class="item-card-action-btn delete-btn" onclick="deleteCR('${cr.id}')">🗑️ Delete</button>
        </div>
      </div>
    `;
  },

  renderResolvedItems() {
    const container = document.getElementById('resolvedList');
    
    if (AppState.resolvedItems.length === 0) {
      container.innerHTML = '<p class="empty-state">No resolved items yet.</p>';
      return;
    }

    container.innerHTML = AppState.resolvedItems.map(item => this.createResolvedItemCard(item)).join('');
  },

  createResolvedItemCard(item) {
    const icon = item.type === 'defect' ? '🐛' : '📝';
    const typeLabel = item.type === 'defect' ? 'Defect' : 'Change Request';
    
    return `
      <div class="item-card">
        <div class="item-card-header">
          <h3 class="item-card-title">${icon} ${item.jiraId}</h3>
          <span class="item-card-id">${item.id}</span>
        </div>
        <div class="item-card-meta">
          <div class="meta-item">
            <span class="meta-label">Type</span>
            <span class="meta-value">${typeLabel}</span>
          </div>
          <div class="meta-item">
            <span class="meta-label">Assignee</span>
            <span class="meta-value">${item.assignee || 'Unassigned'}</span>
          </div>
          <div class="meta-item">
            <span class="meta-label">Priority</span>
            <span class="priority-badge ${item.priority.toLowerCase()}">${item.priority}</span>
          </div>
          <div class="meta-item">
            <span class="meta-label">Resolved By</span>
            <span class="meta-value">${item.resolvedBy}</span>
          </div>
          <div class="meta-item">
            <span class="meta-label">Resolved Date</span>
            <span class="meta-value">${item.resolvedDate}</span>
          </div>
          <div class="meta-item">
            <span class="meta-label">Created</span>
            <span class="meta-value">${item.creationDate}</span>
          </div>
        </div>
        <div class="item-card-actions">
          <button class="item-card-action-btn" onclick="viewResolvedTicket('${item.id}')">👁️ View</button>
          <button class="item-card-action-btn" onclick="deleteResolved('${item.id}')">🗑️ Delete</button>
        </div>
      </div>
    `;
  },

  renderActivityFeed() {
    const allActivities = JSON.parse(localStorage.getItem('pub_activities') || '[]');
    const container = document.getElementById('activityList');
    
    if (allActivities.length === 0) {
      container.innerHTML = '<p class="empty-state">No recent activity yet</p>';
      return;
    }

    // Limit to last 10 activities
    const activities = allActivities.slice(-10);

    container.innerHTML = activities.map(activity => {
      const date = new Date(activity.timestamp);
      const timeString = date.toLocaleTimeString();
      return `
        <div class="activity-item">
          <div class="activity-icon">${activity.icon}</div>
          <div class="activity-content">
            <div class="activity-title">${activity.message}</div>
            <div class="activity-time">${timeString}</div>
          </div>
        </div>
      `;
    }).join('');
  }
};

// Global Functions
function showSection(sectionName, event) {
  if (event) {
    event.preventDefault();
  }

  // Hide all sections
  document.querySelectorAll('.section').forEach(section => {
    section.classList.remove('active');
  });

  // Remove active class from nav items
  document.querySelectorAll('.nav-item').forEach(item => {
    item.classList.remove('active');
  });

  // Show selected section
  const sectionId = `${sectionName}-section`;
  const section = document.getElementById(sectionId);
  if (section) {
    section.classList.add('active');
  }

  // Add active class to nav item
  event.target.closest('.nav-item')?.classList.add('active');

  // Render specific content
  if (sectionName === 'defects') {
    UIManager.filterDefects();
  } else if (sectionName === 'changeRequests') {
    UIManager.filterCRs();
  } else if (sectionName === 'intakes') {
    UIManager.filterIntakes();
  } else if (sectionName === 'stories') {
    UIManager.filterStories();
  } else if (sectionName === 'epics') {
    UIManager.filterEpics();
  } else if (sectionName === 'tasks') {
    UIManager.filterTasks();
  } else if (sectionName === 'resolved') {
    UIManager.renderResolvedItems();
  } else if (sectionName === 'dashboard') {
    UIManager.renderActivityFeed();
    AppState.updateDashboard();
  } else if (sectionName === 'myProfile') {
    loadMyProfile();
  } else if (sectionName === 'editProfile') {
    loadEditProfile();
  } else if (sectionName === 'myRoles') {
    loadMyRoles();
  }
}

function navigateToPage(page) {
  window.location.href = page;
}

function loadMyProfile() {
  const user = AppState.currentUser;
  if (!user) {
    document.getElementById('displayProfileManager').textContent = '-';
    document.getElementById('displayProfileName').textContent = '-';
    document.getElementById('displayProfileEmail').textContent = '-';
    document.getElementById('displayProfileDepartment').textContent = '-';
    document.getElementById('displayProfileMemberSince').textContent = '-';
    document.getElementById('displayProfileRoles').textContent = '-';
    return;
  }
  
  document.getElementById('displayProfileManager').textContent = user.manager || '-';
  document.getElementById('displayProfileName').textContent = user.name || '-';
  document.getElementById('displayProfileEmail').textContent = user.email || '-';
  document.getElementById('displayProfileDepartment').textContent = user.department || '-';
  document.getElementById('displayProfileMemberSince').textContent = user.createdAt || '-';
  document.getElementById('displayProfileRoles').textContent = (user.roles && user.roles.length > 0) ? user.roles.join(', ') : 'None Assigned';
}

function loadEditProfile() {
  const user = AppState.currentUser;
  if (!user) {
    alert('No user data available');
    return;
  }
  
  document.getElementById('editProfileManager').value = user.manager || '';
  document.getElementById('editProfileName').value = user.name || '';
  document.getElementById('editProfileEmail').value = user.email || '';
  document.getElementById('editProfileDepartment').value = user.department || '';
}

function saveProfileChanges() {
  const user = AppState.currentUser;
  const newManager = document.getElementById('editProfileManager').value.trim();
  const newName = document.getElementById('editProfileName').value.trim();
  const newEmail = document.getElementById('editProfileEmail').value.trim();
  const newDepartment = document.getElementById('editProfileDepartment').value.trim();
  
  if (!newName || !newEmail) {
    alert('Name and Email are required');
    return;
  }
  
  user.manager = newManager;
  user.name = newName;
  user.email = newEmail;
  user.department = newDepartment;
  
  sessionStorage.setItem('loggedInUser', JSON.stringify(user));
  
  // Update header display
  document.getElementById('userAvatar').textContent = user.name.charAt(0).toUpperCase();
  document.getElementById('userName').textContent = user.name;
  document.getElementById('userMenuAvatar').textContent = user.name.charAt(0).toUpperCase();
  document.getElementById('userMenuEmail').textContent = user.email;
  document.getElementById('userMenuManager').textContent = `Manager: ${user.manager || 'Not Assigned'}`;
  
  alert('Profile updated successfully!');
}

function resetProfileForm() {
  loadEditProfile();
}

function loadMyRoles() {
  const user = AppState.currentUser;
  const roles = (user && user.roles) ? user.roles : [];
  
  const rolesList = document.getElementById('displayRolesList');
  
  if (roles.length === 0) {
    rolesList.innerHTML = '<p class="empty-state">No roles assigned</p>';
  } else {
    rolesList.innerHTML = roles.map(role => `<div class="role-badge">${role}</div>`).join('');
  }
}

function toggleUserMenu() {
  const menu = document.getElementById('userMenu');
  const overlay = document.getElementById('userMenuOverlay');
  
  menu.classList.toggle('active');
  overlay.classList.toggle('active');
}

function closeUserMenu() {
  const menu = document.getElementById('userMenu');
  const overlay = document.getElementById('userMenuOverlay');
  
  menu.classList.remove('active');
  overlay.classList.remove('active');
}

function logout() {
  sessionStorage.removeItem('loggedInUser');
  window.location.href = 'login.html';
}

function viewProfile() {
  const user = AppState.currentUser;
  if (!user) {
    alert('No user data available');
    return;
  }
  
  document.getElementById('profileName').textContent = user.name || '-';
  document.getElementById('profileEmail').textContent = user.email || '-';
  document.getElementById('profileRoles').textContent = (user.roles && user.roles.length > 0) ? user.roles.join(', ') : 'None Assigned';
  document.getElementById('profileDepartment').textContent = user.department || '-';
  document.getElementById('profileMemberSince').textContent = user.createdAt || '-';
  
  openModal('profileModal');
  closeUserMenu();
}

function editProfile() {
  const user = AppState.currentUser;
  if (!user) {
    alert('No user data available');
    return;
  }
  
  document.getElementById('editName').value = user.name || '';
  document.getElementById('editEmail').value = user.email || '';
  document.getElementById('editDepartment').value = user.department || '';
  
  openModal('editProfileModal');
  closeUserMenu();
}

function saveProfile() {
  const user = AppState.currentUser;
  user.name = document.getElementById('editName').value.trim();
  user.email = document.getElementById('editEmail').value.trim();
  user.department = document.getElementById('editDepartment').value.trim();
  
  sessionStorage.setItem('loggedInUser', JSON.stringify(user));
  
  // Update header display
  document.getElementById('userName').textContent = user.name;
  document.getElementById('userMenuName').textContent = user.name;
  document.getElementById('userMenuEmail').textContent = user.email;
  
  alert('Profile updated successfully!');
  closeModal('editProfileModal');
}

function viewRoles() {
  const user = AppState.currentUser;
  const roles = (user && user.roles) ? user.roles : [];
  
  const rolesList = document.getElementById('rolesList');
  
  if (roles.length === 0) {
    rolesList.innerHTML = '<p>No roles assigned</p>';
  } else {
    rolesList.innerHTML = roles.map(role => `<div class="role-badge">${role}</div>`).join('');
  }
  
  openModal('rolesModal');
  closeUserMenu();
}

function openModal(modalId) {
  const modal = document.getElementById(modalId);
  if (modal) {
    modal.classList.add('active');
  }
}

function closeModal(modalId) {
  const modal = document.getElementById(modalId);
  if (modal) {
    modal.classList.remove('active');
  }
}

function resolveDefect(defectId) {
  if (confirm('Are you sure you want to resolve this defect?')) {
    AppState.resolveDefect(defectId);
    UIManager.filterDefects();
    AppState.updateDashboard();
    alert('Defect resolved successfully!');
  }
}

function resolveCR(crId) {
  if (confirm('Are you sure you want to resolve this change request?')) {
    AppState.resolveCR(crId);
    UIManager.filterCRs();
    AppState.updateDashboard();
    alert('Change request resolved successfully!');
  }
}

function deleteDefect(defectId) {
  if (confirm('Are you sure you want to delete this defect?')) {
    AppState.deleteDefect(defectId);
    UIManager.filterDefects();
    AppState.updateDashboard();
  }
}

function deleteCR(crId) {
  if (confirm('Are you sure you want to delete this change request?')) {
    AppState.deleteCR(crId);
    UIManager.filterCRs();
    AppState.updateDashboard();
  }
}

function deleteIntake(intakeId) {
  if (confirm('Are you sure you want to delete this intake?')) {
    AppState.deleteIntake(intakeId);
    UIManager.filterIntakes();
    AppState.updateDashboard();
  }
}

function deleteStory(storyId) {
  if (confirm('Are you sure you want to delete this story?')) {
    AppState.deleteStory(storyId);
    UIManager.filterStories();
    AppState.updateDashboard();
  }
}

function deleteEpic(epicId) {
  if (confirm('Are you sure you want to delete this epic?')) {
    AppState.deleteEpic(epicId);
    UIManager.filterEpics();
    AppState.updateDashboard();
  }
}

function deleteTask(taskId) {
  if (confirm('Are you sure you want to delete this task?')) {
    AppState.deleteTask(taskId);
    UIManager.filterTasks();
    AppState.updateDashboard();
  }
}

function editDefect(defectId) {
  const defect = AppState.defects.find(d => d.id === defectId);
  
  if (!defect) {
    alert('Defect not found');
    return;
  }
  
  // Populate form fields
  document.getElementById('editDefectId').value = defect.id;
  document.getElementById('editDefectJiraId').value = defect.jiraId;
  document.getElementById('editDefectTitle').value = defect.title;
  document.getElementById('editDefectDescription').value = defect.description || '';
  document.getElementById('editDefectPriority').value = defect.priority;
  document.getElementById('editDefectStatus').value = defect.status || '';
  document.getElementById('editDefectAssignee').value = defect.assignee;
  document.getElementById('editDefectDueDate').value = defect.dueDate || '';
  document.getElementById('editDefectComponent').value = defect.component || '';
  document.getElementById('editDefectSeverity').value = defect.severity || '';
  document.getElementById('editDefectEnvironment').value = defect.environment || '';
  document.getElementById('editDefectJiraLink').value = defect.jiraLink || '';
  
  closeUserMenu();
  openModal('editDefectModal');
}

function saveDefect() {
  const defectId = document.getElementById('editDefectId').value;
  const defect = AppState.defects.find(d => d.id === defectId);
  
  if (!defect) {
    alert('Defect not found');
    return;
  }
  
  // Update defect properties
  defect.title = document.getElementById('editDefectTitle').value.trim();
  defect.description = document.getElementById('editDefectDescription').value.trim();
  defect.priority = document.getElementById('editDefectPriority').value;
  defect.status = document.getElementById('editDefectStatus').value;
  defect.assignee = document.getElementById('editDefectAssignee').value.trim();
  defect.dueDate = document.getElementById('editDefectDueDate').value;
  defect.component = document.getElementById('editDefectComponent').value.trim();
  defect.severity = document.getElementById('editDefectSeverity').value;
  defect.environment = document.getElementById('editDefectEnvironment').value;
  defect.jiraLink = document.getElementById('editDefectJiraLink').value.trim();
  
  // Save to localStorage
  AppState.saveData();
  
  // Refresh UI
  UIManager.filterDefects();
  AppState.updateDashboard();
  
  closeModal('editDefectModal');
  alert('Defect updated successfully!');
}

function editCR(crId) {
  const cr = AppState.changeRequests.find(c => c.id === crId);
  
  if (!cr) {
    alert('Change Request not found');
    return;
  }
  
  // Populate form fields
  document.getElementById('editCRId').value = cr.id;
  document.getElementById('editCRJiraId').value = cr.jiraId;
  document.getElementById('editCRTitle').value = cr.title;
  document.getElementById('editCRDescription').value = cr.description || '';
  document.getElementById('editCRPriority').value = cr.priority;
  document.getElementById('editCRStatus').value = cr.status || '';
  document.getElementById('editCRChangeType').value = cr.changeType || '';
  document.getElementById('editCRImpactLevel').value = cr.impactLevel || '';
  document.getElementById('editCRAssignee').value = cr.assignee;
  document.getElementById('editCRaffectedSystems').value = cr.affectedSystems || '';
  document.getElementById('editCRDueDate').value = cr.dueDate || '';
  document.getElementById('editCRRiskLevel').value = cr.riskLevel || '';
  document.getElementById('editCRJiraLink').value = cr.jiraLink || '';
  
  closeUserMenu();
  openModal('editCRModal');
}

function saveCR() {
  const crId = document.getElementById('editCRId').value;
  const cr = AppState.changeRequests.find(c => c.id === crId);
  
  if (!cr) {
    alert('Change Request not found');
    return;
  }
  
  // Update CR properties
  cr.title = document.getElementById('editCRTitle').value.trim();
  cr.description = document.getElementById('editCRDescription').value.trim();
  cr.priority = document.getElementById('editCRPriority').value;
  cr.status = document.getElementById('editCRStatus').value;
  cr.changeType = document.getElementById('editCRChangeType').value;
  cr.impactLevel = document.getElementById('editCRImpactLevel').value;
  cr.assignee = document.getElementById('editCRAssignee').value.trim();
  cr.affectedSystems = document.getElementById('editCRaffectedSystems').value.trim();
  cr.dueDate = document.getElementById('editCRDueDate').value;
  cr.riskLevel = document.getElementById('editCRRiskLevel').value;
  cr.jiraLink = document.getElementById('editCRJiraLink').value.trim();
  
  // Save to localStorage
  AppState.saveData();
  
  // Refresh UI
  UIManager.filterCRs();
  AppState.updateDashboard();
  
  closeModal('editCRModal');
  alert('Change Request updated successfully!');
}

function deleteResolved(itemId) {
  if (confirm('Are you sure you want to delete this resolved item?')) {
    AppState.resolvedItems = AppState.resolvedItems.filter(item => item.id !== itemId);
    AppState.saveData();
    UIManager.renderResolvedItems();
    AppState.updateDashboard();
  }
}

function toggleSidebar() {
  const sidebar = document.getElementById('sidebar');
  sidebar.classList.toggle('collapsed');
  localStorage.setItem('sidebarCollapsed', sidebar.classList.contains('collapsed'));
}

function toggleNavSection(button) {
  const section = button.nextElementSibling;
  if (section && section.classList.contains('nav-collapsible')) {
    section.classList.toggle('nav-collapsed');
    button.classList.toggle('nav-section-collapsed');
    const toggle = button.querySelector('.section-toggle');
    if (toggle) {
      toggle.style.transform = button.classList.contains('nav-section-collapsed') ? 'rotate(-90deg)' : 'rotate(0deg)';
    }
  }
}

// CSV Export Functions
function exportToCSV(data, filename) {
  if (!data || data.length === 0) {
    alert('No data to export');
    return;
  }

  // Get all unique keys from all objects
  const allKeys = [...new Set(data.flatMap(obj => Object.keys(obj)))];
  
  // Create CSV header
  const header = allKeys.join(',');
  
  // Create CSV rows
  const rows = data.map(item => {
    return allKeys.map(key => {
      const value = item[key] || '';
      // Escape quotes and wrap in quotes if contains comma
      const escaped = String(value).replace(/"/g, '""');
      return escaped.includes(',') || escaped.includes('"') || escaped.includes('\n') ? `"${escaped}"` : escaped;
    }).join(',');
  });
  
  // Combine header and rows
  const csv = [header, ...rows].join('\n');
  
  // Create blob and download
  const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
  const link = document.createElement('a');
  const url = URL.createObjectURL(blob);
  
  link.setAttribute('href', url);
  link.setAttribute('download', filename);
  link.style.visibility = 'hidden';
  
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
}

function exportDefects() {
  exportToCSV(AppState.defects, `defects_${new Date().toISOString().split('T')[0]}.csv`);
}

function exportChangeRequests() {
  exportToCSV(AppState.changeRequests, `changeRequests_${new Date().toISOString().split('T')[0]}.csv`);
}

function exportIntakes() {
  exportToCSV(AppState.intakes, `intakes_${new Date().toISOString().split('T')[0]}.csv`);
}

function exportStories() {
  exportToCSV(AppState.stories, `stories_${new Date().toISOString().split('T')[0]}.csv`);
}

function exportEpics() {
  exportToCSV(AppState.epics, `epics_${new Date().toISOString().split('T')[0]}.csv`);
}

function exportTasks() {
  exportToCSV(AppState.tasks, `tasks_${new Date().toISOString().split('T')[0]}.csv`);
}

function exportResolvedItems() {
  exportToCSV(AppState.resolvedItems, `resolvedItems_${new Date().toISOString().split('T')[0]}.csv`);
}

// View Ticket Functions
function viewTicket(id, type) {
  let item = null;
  
  switch(type) {
    case 'defect':
      item = AppState.defects.find(d => d.id === id);
      break;
    case 'cr':
      item = AppState.changeRequests.find(c => c.id === id);
      break;
    case 'intake':
      item = AppState.intakes.find(i => i.id === id);
      break;
    case 'story':
      item = AppState.stories.find(s => s.id === id);
      break;
    case 'epic':
      item = AppState.epics.find(e => e.id === id);
      break;
    case 'task':
      item = AppState.tasks.find(t => t.id === id);
      break;
  }
  
  if (!item) {
    alert('Item not found');
    return;
  }
  
  // Store the item and type in sessionStorage for the view page
  sessionStorage.setItem('viewTicket', JSON.stringify({ item, type }));
  window.location.href = 'view.html';
}

function viewResolvedTicket(id) {
  const item = AppState.resolvedItems.find(i => i.id === id);
  
  if (!item) {
    alert('Item not found');
    return;
  }
  
  sessionStorage.setItem('viewTicket', JSON.stringify({ item, type: 'resolved' }));
  window.location.href = 'view.html';
}

// Initialize Application
document.addEventListener('DOMContentLoaded', () => {
  AppState.init();
  UIManager.init();

  // Restore sidebar state
  if (localStorage.getItem('sidebarCollapsed') === 'true') {
    document.getElementById('sidebar').classList.add('collapsed');
  }
  
  // Initial render
  if (document.getElementById('defectsList')) {
    UIManager.filterDefects();
  }
  if (document.getElementById('crsList')) {
    UIManager.filterCRs();
  }
  if (document.getElementById('intakesList')) {
    UIManager.filterIntakes();
  }
  if (document.getElementById('storiesList')) {
    UIManager.filterStories();
  }
  if (document.getElementById('epicsList')) {
    UIManager.filterEpics();
  }
  if (document.getElementById('tasksList')) {
    UIManager.filterTasks();
  }
  if (document.getElementById('activityList')) {
    UIManager.renderActivityFeed();
  }
});
