import axios from 'axios';
import { API_CONFIG, isDevelopment } from '../config/apiConfig.js';

// Create axios instance with default configuration
const apiClient = axios.create({
  baseURL: API_CONFIG.BASE_URL,
  timeout: API_CONFIG.TIMEOUT,
  headers: {
    'Content-Type': 'application/json',
  },
});

// Request interceptor for debugging in development
apiClient.interceptors.request.use(
  (config) => {
    if (isDevelopment) {
      console.log('🚀 API Request:', config.method.toUpperCase(), config.url);
    }
    return config;
  },
  (error) => {
    console.error('❌ Request Error:', error);
    return Promise.reject(error);
  }
);

// Response interceptor for error handling
apiClient.interceptors.response.use(
  (response) => {
    if (isDevelopment) {
      console.log('✅ API Response:', response.status, response.config.url);
    }
    return response;
  },
  (error) => {
    console.error('❌ API Error:', error.response?.status, error.response?.data);
    
    // Handle common error cases
    if (error.response?.status === 401) {
      console.error('Authentication required');
    } else if (error.response?.status === 500) {
      console.error('Server error - please try again later');
    }
    
    return Promise.reject(error);
  }
);

// File upload service
export const fileService = {
  // Upload PDF files to backend
  uploadFiles: async (files, folderId) => {
    const formData = new FormData();
    
    files.forEach((file, index) => {
      formData.append(`files`, file);
    });
    
    formData.append('folderId', folderId);
    
    try {
      const response = await apiClient.post(API_CONFIG.ENDPOINTS.UPLOAD, formData, {
        headers: {
          'Content-Type': 'multipart/form-data',
        },
        onUploadProgress: (progressEvent) => {
          const percentCompleted = Math.round(
            (progressEvent.loaded * 100) / progressEvent.total
          );
          if (isDevelopment) {
            console.log(`Upload Progress: ${percentCompleted}%`);
          }
        },
      });
      
      return response.data;
    } catch (error) {
      console.error('File upload failed:', error);
      throw new Error(`Upload failed: ${error.response?.data?.message || error.message}`);
    }
  },

  // Delete file from backend
  deleteFile: async (fileId, fileName) => {
    try {
      const response = await apiClient.delete(`${API_CONFIG.ENDPOINTS.DELETE_FILE}/${fileId}`, {
        data: { fileName }
      });
      return response.data;
    } catch (error) {
      console.error('File deletion failed:', error);
      throw new Error(`Delete failed: ${error.response?.data?.message || error.message}`);
    }
  }
};

// Processing service
export const processingService = {
  // Process file with LLM
  processWithLLM: async (fileId, fileName) => {
    try {
      const response = await apiClient.post(API_CONFIG.ENDPOINTS.PROCESS_LLM, {
        fileId,
        fileName,
        method: 'llm'
      });
      return response.data;
    } catch (error) {
      console.error('LLM processing failed:', error);
      throw new Error(`LLM processing failed: ${error.response?.data?.message || error.message}`);
    }
  },

  // Process file with RAG
  processWithRAG: async (fileId, fileName) => {
    try {
      const response = await apiClient.post(API_CONFIG.ENDPOINTS.PROCESS_RAG, {
        fileId,
        fileName,
        method: 'rag'
      });
      return response.data;
    } catch (error) {
      console.error('RAG processing failed:', error);
      throw new Error(`RAG processing failed: ${error.response?.data?.message || error.message}`);
    }
  },

  // Process file with NER
  processWithNER: async (fileId, fileName) => {
    try {
      const response = await apiClient.post(API_CONFIG.ENDPOINTS.PROCESS_NER, {
        fileId,
        fileName,
        method: 'ner'
      });
      return response.data;
    } catch (error) {
      console.error('NER processing failed:', error);
      throw new Error(`NER processing failed: ${error.response?.data?.message || error.message}`);
    }
  },

  // Get processing results
  getResults: async (fileId, method = null) => {
    try {
      const params = method ? { method } : {};
      const response = await apiClient.get(`${API_CONFIG.ENDPOINTS.GET_RESULTS}/${fileId}`, {
        params
      });
      return response.data;
    } catch (error) {
      console.error('Failed to get results:', error);
      throw new Error(`Get results failed: ${error.response?.data?.message || error.message}`);
    }
  }
};

// Export the configured axios instance for custom requests
export default apiClient;
