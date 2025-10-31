/**
 * API Service for AI Research Copilot
 * Handles all backend communication
 */

const API_BASE_URL = process.env.REACT_APP_API_URL || 'http://localhost:8000/api';

class ApiService {
  /**
   * Helper method to handle fetch requests
   */
  async request(endpoint, options = {}) {
    const url = `${API_BASE_URL}${endpoint}`;
    const config = {
      headers: {
        'Content-Type': 'application/json',
        ...options.headers,
      },
      ...options,
    };

    try {
      const response = await fetch(url, config);
      
      if (!response.ok) {
        const error = await response.json();
        throw new Error(error.detail || 'API request failed');
      }
      
      return await response.json();
    } catch (error) {
      console.error(`API Error (${endpoint}):`, error);
      throw error;
    }
  }

  // ========== Papers API ==========

  async searchPapers(query, topic = '', maxResults = 10) {
    const params = new URLSearchParams({ query });
    if (topic) params.append('topic', topic);
    params.append('max_results', maxResults);
    
    return this.request(`/papers/search?${params}`);
  }

  async getAllPapers(limit = 50) {
    return this.request(`/papers?limit=${limit}`);
  }

  async getPaper(paperId) {
    return this.request(`/papers/${paperId}`);
  }

  async savePaper(paper, notes = '') {
    return this.request('/papers/save', {
      method: 'POST',
      body: JSON.stringify({ paper, notes }),
    });
  }

  async deletePaper(paperId) {
    return this.request(`/papers/${paperId}`, {
      method: 'DELETE',
    });
  }

  async conductResearch(query) {
    return this.request('/papers/research', {
      method: 'POST',
      body: JSON.stringify({ query, max_results: 10 }),
    });
  }

  // ========== Chat API ==========

  async sendChatMessage(message, context = [], sessionId = null, paperId = null, paperContext = null) {
    return this.request('/chat/message', {
      method: 'POST',
      body: JSON.stringify({
        message,
        context,
        session_id: sessionId,
        paper_id: paperId,
        paper_context: paperContext,
      }),
    });
  }

  async getChatHistory(sessionId = 'default', limit = 50) {
    return this.request(`/chat/history?session_id=${sessionId}&limit=${limit}`);
  }

  async getChatSessions() {
    return this.request('/chat/sessions');
  }

  async clearChatHistory(sessionId = 'default') {
    return this.request(`/chat/history?session_id=${sessionId}`, {
      method: 'DELETE',
    });
  }

  async quickQuestion(message, context = []) {
    return this.request('/chat/quick-question', {
      method: 'POST',
      body: JSON.stringify({ message, context }),
    });
  }

  // ========== Memory API ==========

  async getSavedPapers(limit = 50) {
    return this.request(`/memory/papers?limit=${limit}`);
  }

  async savePaperToMemory(paper) {
    return this.request('/memory/papers', {
      method: 'POST',
      body: JSON.stringify(paper),
    });
  }

  async removePaperFromMemory(paperId) {
    return this.request(`/memory/papers/${paperId}`, {
      method: 'DELETE',
    });
  }

  async getMemoryStats() {
    return this.request('/memory/stats');
  }

  async searchMemory(query, limit = 20) {
    return this.request(`/memory/search?query=${encodeURIComponent(query)}&limit=${limit}`);
  }

  // ========== Settings API ==========

  async getSettings(userId = 'default_user') {
    return this.request(`/settings?user_id=${userId}`);
  }

  async updateSettings(settings, userId = 'default_user') {
    return this.request(`/settings?user_id=${userId}`, {
      method: 'PUT',
      body: JSON.stringify(settings),
    });
  }

  async testConnection(service, apiKey, endpoint = null) {
    return this.request('/settings/test-connection', {
      method: 'POST',
      body: JSON.stringify({
        service,
        api_key: apiKey,
        endpoint,
      }),
    });
  }

  async getServiceStatus() {
    return this.request('/settings/status');
  }

  // ========== Categories & Trending ==========

  async getCategories() {
    return this.request('/papers/categories');
  }

  async getTrendingPapers(category = '', maxResults = 20) {
    const params = new URLSearchParams({ max_results: maxResults });
    if (category) params.append('category', category);
    return this.request(`/papers/trending?${params}`);
  }

  // ========== Health Check ==========

  async healthCheck() {
    try {
      const response = await fetch(`http://localhost:8000/health`);
      return await response.json();
    } catch (error) {
      console.error('Health check failed:', error);
      return { status: 'offline' };
    }
  }
}

// Export singleton instance
const apiService = new ApiService();
export default apiService;
