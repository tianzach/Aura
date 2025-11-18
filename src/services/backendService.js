import axios from 'axios';

const BACKEND_URL = process.env.REACT_APP_BACKEND_URL || 'http://localhost:8000';

class BackendService {
  constructor() {
    this.client = axios.create({
      baseURL: BACKEND_URL,
      timeout: 15000,
      headers: {
        'Content-Type': 'application/json',
      },
    });
    this.maxRetries = 2;
  }

  async processText(text, retryCount = 0) {
    try {
      const response = await this.client.post('/process_text', { text });
      return response.data;
    } catch (error) {
      console.error('Backend API call failed:', error);
      
      if (error.code === 'ECONNABORTED' && error.message.includes('timeout')) {
        if (retryCount < this.maxRetries) {
          await this._delay(1000);
          return this.processText(text, retryCount + 1);
        } else {
          const timeoutError = new Error('AI analysis timeout. The service is taking too long to respond. Please try again.');
          timeoutError.code = 'TIMEOUT';
          throw timeoutError;
        }
      } else if (error.response) {
        if (error.response.status === 500) {
          throw new Error(`AI analysis failed: ${error.response.data.detail || 'Internal server error'}`);
        } else if (error.response.status === 401) {
          throw new Error('AI API authentication failed. Please check your API key configuration.');
        } else {
          throw new Error(`Server error: ${error.response.status} - ${error.response.data.detail || 'Unknown error'}`);
        }
      } else if (error.request) {
        throw new Error('Cannot connect to backend service. Please ensure the backend is running at ' + BACKEND_URL);
      } else {
        throw new Error(`Request error: ${error.message}`);
      }
    }
  }

  _delay(ms) {
    return new Promise(resolve => setTimeout(resolve, ms));
  }

  async healthCheck() {
    try {
      const response = await this.client.get('/health');
      return response.data.status === 'healthy';
    } catch (error) {
      console.error('Health check failed:', error);
      return false;
    }
  }
}

export default new BackendService();
