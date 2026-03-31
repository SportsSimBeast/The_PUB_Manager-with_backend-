/* ==========================================
   API SERVICE FOR FIRESTORE REST INTEGRATION
   ========================================== */

class FirestoreAPI {
  constructor(baseURL) {
    const defaultURL = window.location.protocol.startsWith('http')
      ? `${window.location.protocol}//${window.location.hostname}:3000`
      : 'http://localhost:3000';
    const resolvedURL = baseURL || window.API_BASE_URL || defaultURL;
    this.baseURL = resolvedURL;
    this.token = null;
  }

  // Set API base URL (useful for switching between dev/prod)
  setBaseURL(url) {
    this.baseURL = url;
  }

  // Set authentication token (if using JWT in future)
  setToken(token) {
    this.token = token;
  }

  // Helper method for API calls
  async request(endpoint, method = 'GET', body = null) {
    const headers = {
      'Content-Type': 'application/json'
    };

    if (this.token) {
      headers['Authorization'] = `Bearer ${this.token}`;
    }

    const options = {
      method,
      headers
    };

    if (body) {
      options.body = JSON.stringify(body);
    }

    try {
      const response = await fetch(`${this.baseURL}/api${endpoint}`, options);
      
      if (!response.ok) {
        const error = await response.json();
        throw new Error(error.error || 'API Error');
      }

      return await response.json();
    } catch (error) {
      console.error(`API Error [${method} ${endpoint}]:`, error);
      throw error;
    }
  }

  // ==========================================
  // AUTHENTICATION
  // ==========================================

  async login(email, password) {
    return this.request('/auth/login', 'POST', { email, password });
  }

  async register(name, email, password, manager = null, roles = []) {
    return this.request('/auth/register', 'POST', { name, email, password, manager, roles });
  }

  // ==========================================
  // USERS
  // ==========================================

  async getUser(userId) {
    return this.request(`/users/${userId}`);
  }

  async updateUser(userId, userData) {
    return this.request(`/users/${userId}`, 'PUT', userData);
  }

  // ==========================================
  // DEFECTS
  // ==========================================

  async getDefects() {
    return this.request('/defects');
  }

  async addDefect(defect) {
    return this.request('/defects', 'POST', defect);
  }

  async updateDefect(id, defect) {
    return this.request(`/defects/${id}`, 'PUT', defect);
  }

  async deleteDefect(id) {
    return this.request(`/defects/${id}`, 'DELETE');
  }

  // ==========================================
  // CHANGE REQUESTS
  // ==========================================

  async getChangeRequests() {
    return this.request('/change-requests');
  }

  async addChangeRequest(cr) {
    return this.request('/change-requests', 'POST', cr);
  }

  async updateChangeRequest(id, cr) {
    return this.request(`/change-requests/${id}`, 'PUT', cr);
  }

  async deleteChangeRequest(id) {
    return this.request(`/change-requests/${id}`, 'DELETE');
  }

  // ==========================================
  // INTAKES
  // ==========================================

  async getIntakes() {
    return this.request('/intakes');
  }

  async addIntake(intake) {
    return this.request('/intakes', 'POST', intake);
  }

  async updateIntake(id, intake) {
    return this.request(`/intakes/${id}`, 'PUT', intake);
  }

  async deleteIntake(id) {
    return this.request(`/intakes/${id}`, 'DELETE');
  }

  // ==========================================
  // STORIES
  // ==========================================

  async getStories() {
    return this.request('/stories');
  }

  async addStory(story) {
    return this.request('/stories', 'POST', story);
  }

  async updateStory(id, story) {
    return this.request(`/stories/${id}`, 'PUT', story);
  }

  async deleteStory(id) {
    return this.request(`/stories/${id}`, 'DELETE');
  }

  // ==========================================
  // EPICS
  // ==========================================

  async getEpics() {
    return this.request('/epics');
  }

  async addEpic(epic) {
    return this.request('/epics', 'POST', epic);
  }

  async updateEpic(id, epic) {
    return this.request(`/epics/${id}`, 'PUT', epic);
  }

  async deleteEpic(id) {
    return this.request(`/epics/${id}`, 'DELETE');
  }

  // ==========================================
  // TASKS
  // ==========================================

  async getTasks() {
    return this.request('/tasks');
  }

  async addTask(task) {
    return this.request('/tasks', 'POST', task);
  }

  async updateTask(id, task) {
    return this.request(`/tasks/${id}`, 'PUT', task);
  }

  async deleteTask(id) {
    return this.request(`/tasks/${id}`, 'DELETE');
  }

  // ==========================================
  // RESOLVED ITEMS
  // ==========================================

  async getResolved() {
    return this.request('/resolved');
  }

  async addResolved(item) {
    return this.request('/resolved', 'POST', item);
  }

  // ==========================================
  // ACTIVITIES
  // ==========================================

  async getActivities() {
    return this.request('/activities');
  }

  async logActivity(message, icon, user) {
    return this.request('/activities', 'POST', { message, icon, user });
  }

  // ==========================================
  // HEALTH CHECK
  // ==========================================

  async health() {
    return this.request('/health');
  }
}

// Ensure the base URL uses the current host if the page is served over HTTP.
// If the frontend is loaded via file://, this falls back to localhost.
window.API_BASE_URL = window.API_BASE_URL || (window.location.protocol.startsWith('http')
  ? `${window.location.protocol}//${window.location.hostname}:3000`
  : 'http://localhost:3000');

// Create global instance
const api = new FirestoreAPI(window.API_BASE_URL);
