// src/services/api.js - Create unified API service
const API_BASE = 'http://localhost:8000';

export const logoAPI = {
  // Text search
  async searchByText(query, numResults = 12) {
    try {
      const response = await fetch(`${API_BASE}/search_by_text`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          query: query,
          num_results: numResults
        }),
      });
      
      if (!response.ok) throw new Error('API request failed');
      return await response.json();
    } catch (error) {
      console.error('Search error:', error);
      throw error;
    }
  },

  // Health check
  async healthCheck() {
    try {
      const response = await fetch(`${API_BASE}/health`);
      return await response.json();
    } catch (error) {
      throw new Error('Backend service not running');
    }
  }
};

// Error-handling middleware
export const withErrorHandling = (fn, errorMsg = 'Operation failed') => {
  return async (...args) => {
    try {
      return await fn(...args);
    } catch (error) {
      console.error(errorMsg, error);
      throw new Error(`${errorMsg}: ${error.message}`);
    }
  };
};
