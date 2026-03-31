/* ==========================================
   PUB MANAGER - CORE APPLICATION LOGIC (FIRESTORE VERSION)
   Now using REST API with Firestore backend
   ========================================== */

const PUB_ROLES = [
  'CC_PJF_PROJECT_INTEGRATION_SPECIALIST_JOBCOMCAST_CUSTOM',
  'CMST_PRJ_REPORTING_CORP_JOB',
  'CMST_PRJ_PROJECT_BUSINESS_SETUP_JOB',
  'CMST_IT_APPLICATION_ADMINISTRATOR_JOB',
  'CMST_IT_SECURITY_MANAGER_JOB',
  'CMST_PRJ_ADMINISTRATOR_JOB',
  'CMST_PUB_PROJECT_MANAGER_JOB',
  'CMST_IT_LOAD_INTERFACE_FILE_FOR_IMPORT_JOB',
  'CMST_IT_FINANCIAL_APPLICATION_ADMINISTRATOR_JOB',
  'CMST_HUB2U_TECH_USER_JOB',
  'CMST_ESS_EMPLOYEE_ABSTRACT',
  'CMST_PRJ_PROJECT_RESOURCE_JOB',
  'CMST_GM_GRANTS_MANAGER_JOB',
  'CMST_PRJ_PROJECT_BILLING_SPECIALIST_JOB',
  'CMST_PUB_PROJECT_PARTICIPANT_JOB',
  'CMST_GM_REPORTING_JOB',
  'CMST_ABILITY_EXT_BILLING_CUSTOM_OBJECT_JOB',
  'CMST_PRJ_PROGRAM_MANAGER_JOB',
  'CMST_CAPEX_INCORTA_REPORTING_JOB'
];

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
  isLoading: false,
  userId: null,
  
  async init() {
    await this.loadUser();
    await this.loadData();
    this.updateDashboard();
  },

  async loadUser() {
    const userJson = sessionStorage.getItem('loggedInUser');
    if (userJson) {
      this.currentUser = JSON.parse(userJson);
      this.currentUser.roles = this.normalizeRoles(this.currentUser.roles);
      this.userId = this.currentUser.id;
      // Load fresh user data from Firestore
      await this.loadUserFromFirestore();
    } else {
      window.location.href = 'login.html';
    }
  },

  normalizeRoles(roles) {
    if (!roles) return [];
    if (Array.isArray(roles)) return roles;
    if (typeof roles === 'string') {
      return roles.split(',').map(role => role.trim()).filter(Boolean);
    }
    return [];
  },

  async loadUserFromFirestore() {
    try {
      if (this.userId) {
        const userData = await api.getUser(this.userId);
        // Update current user with fresh data from Firestore
        this.currentUser = {
          ...this.currentUser,
          name: userData.name,
          email: userData.email,
          manager: userData.manager,
          roles: this.normalizeRoles(userData.roles),
          department: userData.department || 'N/A'
        };
        // Update sessionStorage with fresh data
        sessionStorage.setItem('loggedInUser', JSON.stringify(this.currentUser));
        // Update UI
        UIManager.updateUserProfile();
        loadProfileDisplay();
        loadRolesDisplay();
      }
    } catch (error) {
      console.error('Error loading user from Firestore:', error);
    }
  },

  async loadData() {
    this.isLoading = true;
    try {
      // Load defects from Firestore
      this.defects = await api.getDefects();
      
      // Load change requests from Firestore
      this.changeRequests = await api.getChangeRequests();
      
      // Load resolved items from Firestore
      this.resolvedItems = await api.getResolved();
      
      // Load intakes from Firestore
      this.intakes = await api.getIntakes();
      
      // Load stories from Firestore
      this.stories = await api.getStories();
      
      // Load epics from Firestore
      this.epics = await api.getEpics();
      
      // Load tasks from Firestore
      this.tasks = await api.getTasks();
      
      console.log('✓ Data loaded from Firestore');
    } catch (error) {
      console.error('Error loading data:', error);
      alert('Failed to load data. Please refresh the page.');
    } finally {
      this.isLoading = false;
    }
  },

  async addDefect(defect) {
    try {
      defect.createdBy = this.currentUser.name;
      defect.priority = defect.priority || 'Medium';
      const newDefect = await api.addDefect(defect);
      this.defects.push(newDefect);
      await this.logActivity(`Added defect ${defect.jiraId}`, '🐛');
      this.updateDashboard();
      return newDefect;
    } catch (error) {
      console.error('Error adding defect:', error);
      throw error;
    }
  },

  async addChangeRequest(cr) {
    try {
      cr.createdBy = this.currentUser.name;
      cr.priority = cr.priority || 'Medium';
      const newCR = await api.addChangeRequest(cr);
      this.changeRequests.push(newCR);
      await this.logActivity(`Added change request ${cr.jiraId}`, '📝');
      this.updateDashboard();
      return newCR;
    } catch (error) {
      console.error('Error adding change request:', error);
      throw error;
    }
  },

  async resolveDefect(defectId) {
    try {
      const defect = this.defects.find(d => d.id === defectId);
      if (defect) {
        defect.status = 'Resolved';
        defect.resolvedDate = new Date().toISOString().split('T')[0];
        defect.resolvedBy = this.currentUser.name;
        
        // Update in Firestore
        await api.updateDefect(defectId, defect);
        
        // Add to resolved collection
        await api.addResolved({ ...defect, type: 'defect' });
        
        // Remove from defects
        this.defects = this.defects.filter(d => d.id !== defectId);
        this.resolvedItems.push({ ...defect, type: 'defect' });
        
        await this.logActivity(`Resolved defect ${defect.jiraId}`, '✅');
        this.updateDashboard();
      }
    } catch (error) {
      console.error('Error resolving defect:', error);
      throw error;
    }
  },

  async resolveCR(crId) {
    try {
      const cr = this.changeRequests.find(c => c.id === crId);
      if (cr) {
        cr.status = 'Resolved';
        cr.resolvedDate = new Date().toISOString().split('T')[0];
        cr.resolvedBy = this.currentUser.name;
        
        // Update in Firestore
        await api.updateChangeRequest(crId, cr);
        
        // Add to resolved collection
        await api.addResolved({ ...cr, type: 'cr' });
        
        // Remove from changeRequests
        this.changeRequests = this.changeRequests.filter(c => c.id !== crId);
        this.resolvedItems.push({ ...cr, type: 'cr' });
        
        await this.logActivity(`Resolved change request ${cr.jiraId}`, '✅');
        this.updateDashboard();
      }
    } catch (error) {
      console.error('Error resolving change request:', error);
      throw error;
    }
  },

  async deleteDefect(defectId) {
    try {
      await api.deleteDefect(defectId);
      this.defects = this.defects.filter(d => d.id !== defectId);
      this.updateDashboard();
    } catch (error) {
      console.error('Error deleting defect:', error);
      throw error;
    }
  },

  async deleteCR(crId) {
    try {
      await api.deleteChangeRequest(crId);
      this.changeRequests = this.changeRequests.filter(c => c.id !== crId);
      this.updateDashboard();
    } catch (error) {
      console.error('Error deleting change request:', error);
      throw error;
    }
  },

  async addIntake(intake) {
    try {
      intake.createdBy = this.currentUser.name;
      const newIntake = await api.addIntake(intake);
      this.intakes.push(newIntake);
      await this.logActivity(`Added intake ${intake.jiraId}`, '📥');
      this.updateDashboard();
      return newIntake;
    } catch (error) {
      console.error('Error adding intake:', error);
      throw error;
    }
  },

  async addStory(story) {
    try {
      story.createdBy = this.currentUser.name;
      const newStory = await api.addStory(story);
      this.stories.push(newStory);
      await this.logActivity(`Added story ${story.jiraId}`, '📖');
      this.updateDashboard();
      return newStory;
    } catch (error) {
      console.error('Error adding story:', error);
      throw error;
    }
  },

  async addEpic(epic) {
    try {
      epic.createdBy = this.currentUser.name;
      const newEpic = await api.addEpic(epic);
      this.epics.push(newEpic);
      await this.logActivity(`Added epic ${epic.jiraId}`, '🎯');
      this.updateDashboard();
      return newEpic;
    } catch (error) {
      console.error('Error adding epic:', error);
      throw error;
    }
  },

  async addTask(task) {
    try {
      task.createdBy = this.currentUser.name;
      const newTask = await api.addTask(task);
      this.tasks.push(newTask);
      await this.logActivity(`Added task ${task.jiraId}`, '✓');
      this.updateDashboard();
      return newTask;
    } catch (error) {
      console.error('Error adding task:', error);
      throw error;
    }
  },

  async deleteIntake(intakeId) {
    try {
      await api.deleteIntake(intakeId);
      this.intakes = this.intakes.filter(i => i.id !== intakeId);
      this.updateDashboard();
    } catch (error) {
      console.error('Error deleting intake:', error);
      throw error;
    }
  },

  async deleteStory(storyId) {
    try {
      await api.deleteStory(storyId);
      this.stories = this.stories.filter(s => s.id !== storyId);
      this.updateDashboard();
    } catch (error) {
      console.error('Error deleting story:', error);
      throw error;
    }
  },

  async deleteEpic(epicId) {
    try {
      await api.deleteEpic(epicId);
      this.epics = this.epics.filter(e => e.id !== epicId);
      this.updateDashboard();
    } catch (error) {
      console.error('Error deleting epic:', error);
      throw error;
    }
  },

  async deleteTask(taskId) {
    try {
      await api.deleteTask(taskId);
      this.tasks = this.tasks.filter(t => t.id !== taskId);
      this.updateDashboard();
    } catch (error) {
      console.error('Error deleting task:', error);
      throw error;
    }
  },

  generateId() {
    return Math.random().toString(36).substr(2, 8).toUpperCase();
  },

  async logActivity(message, icon) {
    try {
      await api.logActivity(message, icon, this.currentUser.name);
    } catch (error) {
      console.error('Error logging activity:', error);
    }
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
      document.getElementById('userMenuName').textContent = user.name || 'User Name';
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
    const sortOrder = document.getElementById('defectSortJira')?.value || 'asc';

    let filtered = AppState.defects.filter(d => {
      const idMatch = d.id.toLowerCase().includes(idSearch);
      const jiraMatch = d.jiraId.toLowerCase().includes(jiraSearch);
      const statusMatch = !statusFilter || d.status === statusFilter;
      return idMatch && jiraMatch && statusMatch;
    });

    if (sortOrder === 'desc') {
      filtered.sort((a, b) => b.jiraId.localeCompare(a.jiraId));
    } else {
      filtered.sort((a, b) => a.jiraId.localeCompare(b.jiraId));
    }

    this.displayDefects(filtered);
  },

  filterCRs() {
    const idSearch = document.getElementById('crSearchId')?.value.toLowerCase() || '';
    const jiraSearch = document.getElementById('crSearchJira')?.value.toLowerCase() || '';
    const statusFilter = document.getElementById('crStatusFilter')?.value || '';
    const sortOrder = document.getElementById('crSortJira')?.value || 'asc';

    let filtered = AppState.changeRequests.filter(c => {
      const idMatch = c.id.toLowerCase().includes(idSearch);
      const jiraMatch = c.jiraId.toLowerCase().includes(jiraSearch);
      const statusMatch = !statusFilter || c.status === statusFilter;
      return idMatch && jiraMatch && statusMatch;
    });

    if (sortOrder === 'desc') {
      filtered.sort((a, b) => b.jiraId.localeCompare(a.jiraId));
    } else {
      filtered.sort((a, b) => a.jiraId.localeCompare(b.jiraId));
    }

    this.displayCRs(filtered);
  },

  filterIntakes() {
    const idSearch = document.getElementById('intakeSearchId')?.value.toLowerCase() || '';
    const jiraSearch = document.getElementById('intakeSearchJira')?.value.toLowerCase() || '';
    const statusFilter = document.getElementById('intakeStatusFilter')?.value || '';

    let filtered = AppState.intakes.filter(i => {
      const idMatch = i.id.toLowerCase().includes(idSearch);
      const jiraMatch = i.jiraId.toLowerCase().includes(jiraSearch);
      const statusMatch = !statusFilter || i.status === statusFilter;
      return idMatch && jiraMatch && statusMatch;
    });

    this.displayIntakes(filtered);
  },

  filterStories() {
    const idSearch = document.getElementById('storySearchId')?.value.toLowerCase() || '';
    const jiraSearch = document.getElementById('storySearchJira')?.value.toLowerCase() || '';
    const statusFilter = document.getElementById('storyStatusFilter')?.value || '';

    let filtered = AppState.stories.filter(s => {
      const idMatch = s.id.toLowerCase().includes(idSearch);
      const jiraMatch = s.jiraId.toLowerCase().includes(jiraSearch);
      const statusMatch = !statusFilter || s.status === statusFilter;
      return idMatch && jiraMatch && statusMatch;
    });

    this.displayStories(filtered);
  },

  filterEpics() {
    const idSearch = document.getElementById('epicSearchId')?.value.toLowerCase() || '';
    const jiraSearch = document.getElementById('epicSearchJira')?.value.toLowerCase() || '';
    const statusFilter = document.getElementById('epicStatusFilter')?.value || '';

    let filtered = AppState.epics.filter(e => {
      const idMatch = e.id.toLowerCase().includes(idSearch);
      const jiraMatch = e.jiraId.toLowerCase().includes(jiraSearch);
      const statusMatch = !statusFilter || e.status === statusFilter;
      return idMatch && jiraMatch && statusMatch;
    });

    this.displayEpics(filtered);
  },

  filterTasks() {
    const idSearch = document.getElementById('taskSearchId')?.value.toLowerCase() || '';
    const jiraSearch = document.getElementById('taskSearchJira')?.value.toLowerCase() || '';
    const statusFilter = document.getElementById('taskStatusFilter')?.value || '';

    let filtered = AppState.tasks.filter(t => {
      const idMatch = t.id.toLowerCase().includes(idSearch);
      const jiraMatch = t.jiraId.toLowerCase().includes(jiraSearch);
      const statusMatch = !statusFilter || t.status === statusFilter;
      return idMatch && jiraMatch && statusMatch;
    });

    this.displayTasks(filtered);
  },

  displayDefects(defects = AppState.defects) {
    const container = document.getElementById('defectsList');
    if (!container) return;

    container.innerHTML = defects.map(d => `
      <div class="item-card" data-id="${d.id}">
        <div class="item-card-header">
          <div>
            <div class="item-card-title">${d.jiraId || 'No JIRA ID'}</div>
            <p class="item-card-subtitle">${d.title || 'No title provided'}</p>
          </div>
          <span class="item-card-id">${d.id}</span>
        </div>
        <div class="item-card-meta">
          <div class="meta-item"><span class="meta-label">Status</span><span class="meta-value">${d.status || 'N/A'}</span></div>
          <div class="meta-item"><span class="meta-label">Assignee</span><span class="meta-value">${d.assignee || 'Unassigned'}</span></div>
          <div class="meta-item"><span class="meta-label">Due Date</span><span class="meta-value">${d.dueDate || 'N/A'}</span></div>
          <div class="meta-item"><span class="meta-label">Created</span><span class="meta-value">${d.creationDate || 'N/A'}</span></div>
        </div>
        <div class="item-actions">
          <button onclick="viewItem('defect', '${d.id}')">View</button>
          <button onclick="resolveItem('defect', '${d.id}')">Resolve</button>
          <button onclick="deleteItem('defect', '${d.id}')">Delete</button>
        </div>
      </div>
    `).join('');
  },

  displayCRs(crs = AppState.changeRequests) {
    const container = document.getElementById('crsList');
    if (!container) return;

    container.innerHTML = crs.map(c => `
      <div class="item-card" data-id="${c.id}">
        <div class="item-card-header">
          <div>
            <div class="item-card-title">${c.jiraId || 'No JIRA ID'}</div>
            <p class="item-card-subtitle">${c.title || 'No title provided'}</p>
          </div>
          <span class="item-card-id">${c.id}</span>
        </div>
        <div class="item-card-meta">
          <div class="meta-item"><span class="meta-label">Status</span><span class="meta-value">${c.status || 'N/A'}</span></div>
          <div class="meta-item"><span class="meta-label">Assignee</span><span class="meta-value">${c.assignee || 'Unassigned'}</span></div>
          <div class="meta-item"><span class="meta-label">Due Date</span><span class="meta-value">${c.dueDate || 'N/A'}</span></div>
          <div class="meta-item"><span class="meta-label">Created</span><span class="meta-value">${c.creationDate || 'N/A'}</span></div>
        </div>
        <div class="item-actions">
          <button onclick="viewItem('cr', '${c.id}')">View</button>
          <button onclick="resolveItem('cr', '${c.id}')">Resolve</button>
          <button onclick="deleteItem('cr', '${c.id}')">Delete</button>
        </div>
      </div>
    `).join('');
  },

  displayIntakes(intakes = AppState.intakes) {
    const container = document.getElementById('intakesList');
    if (!container) return;

    container.innerHTML = intakes.map(i => `
      <div class="item-card" data-id="${i.id}">
        <div class="item-card-header">
          <div>
            <div class="item-card-title">${i.jiraId || 'No JIRA ID'}</div>
            <p class="item-card-subtitle">${i.title || 'No title provided'}</p>
          </div>
          <span class="item-card-id">${i.id}</span>
        </div>
        <div class="item-card-meta">
          <div class="meta-item"><span class="meta-label">Status</span><span class="meta-value">${i.status || 'N/A'}</span></div>
          <div class="meta-item"><span class="meta-label">Assignee</span><span class="meta-value">${i.assignee || 'Unassigned'}</span></div>
          <div class="meta-item"><span class="meta-label">Due Date</span><span class="meta-value">${i.dueDate || 'N/A'}</span></div>
          <div class="meta-item"><span class="meta-label">Created</span><span class="meta-value">${i.creationDate || 'N/A'}</span></div>
        </div>
        <div class="item-actions">
          <button onclick="viewItem('intake', '${i.id}')">View</button>
          <button onclick="resolveItem('intake', '${i.id}')">Resolve</button>
          <button onclick="deleteItem('intake', '${i.id}')">Delete</button>
        </div>
      </div>
    `).join('');
  },

  displayStories(stories = AppState.stories) {
    const container = document.getElementById('storiesList');
    if (!container) return;

    container.innerHTML = stories.map(s => `
      <div class="item-card" data-id="${s.id}">
        <div class="item-card-header">
          <div>
            <div class="item-card-title">${s.jiraId || 'No JIRA ID'}</div>
            <p class="item-card-subtitle">${s.title || 'No title provided'}</p>
          </div>
          <span class="item-card-id">${s.id}</span>
        </div>
        <div class="item-card-meta">
          <div class="meta-item"><span class="meta-label">Status</span><span class="meta-value">${s.status || 'N/A'}</span></div>
          <div class="meta-item"><span class="meta-label">Assignee</span><span class="meta-value">${s.assignee || 'Unassigned'}</span></div>
          <div class="meta-item"><span class="meta-label">Due Date</span><span class="meta-value">${s.dueDate || 'N/A'}</span></div>
          <div class="meta-item"><span class="meta-label">Created</span><span class="meta-value">${s.creationDate || 'N/A'}</span></div>
        </div>
        <div class="item-actions">
          <button onclick="viewItem('story', '${s.id}')">View</button>
          <button onclick="resolveItem('story', '${s.id}')">Resolve</button>
          <button onclick="deleteItem('story', '${s.id}')">Delete</button>
        </div>
      </div>
    `).join('');
  },

  displayEpics(epics = AppState.epics) {
    const container = document.getElementById('epicsList');
    if (!container) return;

    container.innerHTML = epics.map(e => `
      <div class="item-card" data-id="${e.id}">
        <div class="item-card-header">
          <div>
            <div class="item-card-title">${e.jiraId || 'No JIRA ID'}</div>
            <p class="item-card-subtitle">${e.title || 'No title provided'}</p>
          </div>
          <span class="item-card-id">${e.id}</span>
        </div>
        <div class="item-card-meta">
          <div class="meta-item"><span class="meta-label">Status</span><span class="meta-value">${e.status || 'N/A'}</span></div>
          <div class="meta-item"><span class="meta-label">Assignee</span><span class="meta-value">${e.assignee || 'Unassigned'}</span></div>
          <div class="meta-item"><span class="meta-label">Due Date</span><span class="meta-value">${e.dueDate || 'N/A'}</span></div>
          <div class="meta-item"><span class="meta-label">Created</span><span class="meta-value">${e.creationDate || 'N/A'}</span></div>
        </div>
        <div class="item-actions">
          <button onclick="viewItem('epic', '${e.id}')">View</button>
          <button onclick="resolveItem('epic', '${e.id}')">Resolve</button>
          <button onclick="deleteItem('epic', '${e.id}')">Delete</button>
        </div>
      </div>
    `).join('');
  },

  displayTasks(tasks = AppState.tasks) {
    const container = document.getElementById('tasksList');
    if (!container) return;

    container.innerHTML = tasks.map(t => `
      <div class="item-card" data-id="${t.id}">
        <div class="item-card-header">
          <div>
            <div class="item-card-title">${t.jiraId || 'No JIRA ID'}</div>
            <p class="item-card-subtitle">${t.title || 'No title provided'}</p>
          </div>
          <span class="item-card-id">${t.id}</span>
        </div>
        <div class="item-card-meta">
          <div class="meta-item"><span class="meta-label">Status</span><span class="meta-value">${t.status || 'N/A'}</span></div>
          <div class="meta-item"><span class="meta-label">Assignee</span><span class="meta-value">${t.assignee || 'Unassigned'}</span></div>
          <div class="meta-item"><span class="meta-label">Due Date</span><span class="meta-value">${t.dueDate || 'N/A'}</span></div>
          <div class="meta-item"><span class="meta-label">Created</span><span class="meta-value">${t.creationDate || 'N/A'}</span></div>
        </div>
        <div class="item-actions">
          <button onclick="viewItem('task', '${t.id}')">View</button>
          <button onclick="resolveItem('task', '${t.id}')">Resolve</button>
          <button onclick="deleteItem('task', '${t.id}')">Delete</button>
        </div>
      </div>
    `).join('');
  }
};

// Global helper functions
async function resolveItem(type, id) {
  try {
    if (type === 'defect') {
      await AppState.resolveDefect(id);
    } else if (type === 'cr') {
      await AppState.resolveCR(id);
    }
    AppState.updateDashboard();
  } catch (error) {
    alert('Error resolving item: ' + error.message);
  }
}

async function deleteItem(type, id) {
  if (!confirm('Are you sure you want to delete this item?')) return;
  
  try {
    if (type === 'defect') {
      await AppState.deleteDefect(id);
    } else if (type === 'cr') {
      await AppState.deleteCR(id);
    } else if (type === 'intake') {
      await AppState.deleteIntake(id);
    } else if (type === 'story') {
      await AppState.deleteStory(id);
    } else if (type === 'epic') {
      await AppState.deleteEpic(id);
    } else if (type === 'task') {
      await AppState.deleteTask(id);
    }
    AppState.updateDashboard();
  } catch (error) {
    alert('Error deleting item: ' + error.message);
  }
}

function viewItem(type, id) {
  let item;
  if (type === 'defect') item = AppState.defects.find(i => i.id === id);
  else if (type === 'cr') item = AppState.changeRequests.find(i => i.id === id);
  else if (type === 'intake') item = AppState.intakes.find(i => i.id === id);
  else if (type === 'story') item = AppState.stories.find(i => i.id === id);
  else if (type === 'epic') item = AppState.epics.find(i => i.id === id);
  else if (type === 'task') item = AppState.tasks.find(i => i.id === id);

  if (!item) {
    alert('Item not found');
    return;
  }

  sessionStorage.setItem('viewTicket', JSON.stringify({ item, type }));
  window.location.href = 'view.html';
}

// Initialize app when DOM is ready
document.addEventListener('DOMContentLoaded', async () => {
  await AppState.init();
  UIManager.init();
});

// Close user menu when clicking outside
document.addEventListener('click', () => {
  const menu = document.getElementById('userMenu');
  if (menu?.classList.contains('active')) {
    closeUserMenu();
  }
});

// Show/Hide Sections
function showSection(sectionName, event) {
  if (event) {
    event.preventDefault();
  }

  // Hide all sections by removing active class
  document.querySelectorAll('section').forEach(section => {
    section.classList.remove('active');
  });

  // Remove active class from all nav items
  document.querySelectorAll('.nav-item').forEach(item => {
    item.classList.remove('active');
  });

  // Show selected section by adding active class
  const section = document.getElementById(sectionName + '-section');
  if (section) {
    section.classList.add('active');
  }

  // Mark nav item as active
  if (event && event.target) {
    event.target.classList.add('active');
  }

  // Load profile data if switching to profile sections
  if (sectionName === 'myProfile') {
    loadProfileDisplay();
  } else if (sectionName === 'editProfile') {
    loadProfileEdit();
  } else if (sectionName === 'myRoles') {
    loadRolesDisplay();
  }

  // Render list views for section navigation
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
  }
}

function navigateToPage(page) {
  window.location.href = page;
}

// Load and display profile information
function loadProfileDisplay() {
  const user = AppState.currentUser;
  if (user) {
    const roles = AppState.normalizeRoles(user.roles);
    document.getElementById('displayProfileName').textContent = user.name || '-';
    document.getElementById('displayProfileEmail').textContent = user.email || '-';
    document.getElementById('displayProfileManager').textContent = user.manager || 'Not Assigned';
    document.getElementById('displayProfileDepartment').textContent = user.department || '-';
    document.getElementById('displayProfileMemberSince').textContent = user.createdAt
      ? new Date(user.createdAt).toLocaleDateString()
      : new Date().toLocaleDateString();
    document.getElementById('displayProfileRoles').textContent = roles.length > 0
      ? roles.join(', ')
      : 'No roles assigned';
  }
}

// Load and populate profile edit form
function loadProfileEdit() {
  const user = AppState.currentUser;
  if (user) {
    const roles = AppState.normalizeRoles(user.roles);
    document.getElementById('editProfileName').value = user.name || '';
    document.getElementById('editProfileEmail').value = user.email || '';
    document.getElementById('editProfileManager').value = user.manager || '';
    document.getElementById('editProfileDepartment').value = user.department || '';
    populateEditRoles(roles);
  }
}

function populateEditRoles(selectedRoles = []) {
  const rolesGrid = document.getElementById('editRolesGrid');
  if (!rolesGrid) return;

  const normalizedSelected = AppState.normalizeRoles(selectedRoles);
  rolesGrid.innerHTML = PUB_ROLES.map((role, index) => {
    const shortRole = role.split('_').slice(-3).join('_');
    const checked = normalizedSelected.includes(role) ? 'checked' : '';
    return `
      <div class="role-checkbox">
        <input type="checkbox" id="editRole_${index}" name="editRoles" value="${role}" ${checked}>
        <label for="editRole_${index}" title="${role}">${shortRole}</label>
      </div>
    `;
  }).join('');
}

// Load and display user roles
function loadRolesDisplay() {
  const user = AppState.currentUser;
  const rolesList = document.getElementById('displayRolesList');
  if (!rolesList) return;
  const roles = AppState.normalizeRoles(user?.roles);
  
  if (roles.length > 0) {
    rolesList.innerHTML = roles.map(role => {
      const shortRole = role.split('_').slice(-3).join('_');
      return `<div class="role-item" title="${role}">${shortRole}</div>`;
    }).join('');
  } else {
    rolesList.innerHTML = '<p>No roles assigned</p>';
  }
}

// Save profile changes
async function saveProfileChanges() {
  const name = document.getElementById('editProfileName').value.trim();
  const email = document.getElementById('editProfileEmail').value.trim();
  const manager = document.getElementById('editProfileManager').value.trim();
  const department = document.getElementById('editProfileDepartment').value.trim();
  const selectedRoles = Array.from(document.querySelectorAll('#editRolesGrid input[name="editRoles"]:checked')).map(cb => cb.value);
  const roles = AppState.normalizeRoles(selectedRoles);

  if (!name) {
    alert('Name is required');
    return;
  }

  try {
    // Save to Firestore via API
    const updatedUser = await api.updateUser(AppState.userId, {
      name,
      email,
      manager,
      department,
      roles
    });

    // Update current user in memory
    const updatedRoles = AppState.normalizeRoles(updatedUser.roles || AppState.currentUser.roles || []);
    AppState.currentUser = {
      ...AppState.currentUser,
      name: updatedUser.name,
      email: updatedUser.email,
      manager: updatedUser.manager,
      department: updatedUser.department,
      roles: updatedRoles
    };

    // Save to sessionStorage
    sessionStorage.setItem('loggedInUser', JSON.stringify(AppState.currentUser));

    // Update UI
    UIManager.updateUserProfile();
    loadProfileDisplay();
    loadRolesDisplay();

    alert('Profile updated successfully!');
  } catch (error) {
    alert('Error saving profile: ' + error.message);
  }
}

// Reset profile form
function resetProfileForm() {
  loadProfileEdit();
}

function toggleUserMenu(event) {
  event.stopPropagation();
  const menu = document.getElementById('userMenu');
  const overlay = document.getElementById('userMenuOverlay');
  menu?.classList.toggle('active');
  overlay?.classList.toggle('active');
}

function closeUserMenu() {
  const menu = document.getElementById('userMenu');
  const overlay = document.getElementById('userMenuOverlay');
  menu?.classList.remove('active');
  overlay?.classList.remove('active');
}

// Logout function
function logout() {
  sessionStorage.removeItem('loggedInUser');
  window.location.href = 'login.html';
}
