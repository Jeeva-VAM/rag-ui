import axios from 'axios';
import { openDB } from 'idb';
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

// Processing service with webhook support
export const processingService = {
  // Process file with LLM - initiates async processing
  processWithLLM: async (fileId, fileName, webhookUrl) => {
    try {
      const response = await apiClient.post(API_CONFIG.ENDPOINTS.PROCESS_LLM, {
        fileId,
        fileName,
        method: 'llm',
        webhook_url: webhookUrl
      });
      return response.data; // Should return job_id
    } catch (error) {
      console.error('LLM processing initiation failed:', error);
      throw new Error(`LLM processing failed: ${error.response?.data?.message || error.message}`);
    }
  },

  // Process file with RAG - initiates async processing
  processWithRAG: async (fileId, fileName, webhookUrl) => {
    try {
      const response = await apiClient.post(API_CONFIG.ENDPOINTS.PROCESS_RAG, {
        fileId,
        fileName,
        method: 'rag',
        webhook_url: webhookUrl
      });
      return response.data; // Should return job_id
    } catch (error) {
      console.error('RAG processing initiation failed:', error);
      throw new Error(`RAG processing failed: ${error.response?.data?.message || error.message}`);
    }
  },

  // Process file with NER - initiates async processing
  processWithNER: async (fileId, fileName, fileContent, webhookUrl) => {
    try {
      // Convert base64 data URL to Blob
      const response = await fetch(fileContent);
      const blob = await response.blob();

      // Create FormData with the PDF file
      const formData = new FormData();
      formData.append('file', blob, fileName);
      formData.append('webhook_url', webhookUrl);

      // Send to backend API to initiate processing
      const apiResponse = await apiClient.post('/process-pdf', formData, {
        headers: {
          'Content-Type': 'multipart/form-data',
        },
        timeout: 30000, // 30 seconds for initiation
      });

      return apiResponse.data; // Should return job_id
    } catch (error) {
      console.error('NER processing initiation failed:', error);
      throw new Error(`NER processing failed: ${error.response?.data?.message || error.message}`);
    }
  },

  // Check for webhook response from backend
  checkWebhookResponse: async (jobId) => {
    try {
      const response = await apiClient.get(`${API_CONFIG.ENDPOINTS.WEBHOOK}/${jobId}`);
      return response.data;
    } catch (error) {
      // Return null if not found (not an error)
      if (error.response?.status === 404) {
        return null;
      }
      throw error;
    }
  },

  // Webhook handler for processing results
  handleWebhookResponse: async (webhookData) => {
    try {
      // webhookData should contain: job_id, status, result, error, etc.
      console.log('Received webhook response:', webhookData);

      // Store the webhook response in IndexedDB
      const db = await openDB('RAGDemoDB', 1, {
        upgrade(db) {
          if (!db.objectStoreNames.contains('webhookResponses')) {
            db.createObjectStore('webhookResponses');
          }
        },
      });

      await db.put('webhookResponses', webhookData, webhookData.job_id);
      db.close();

      console.log('Webhook response stored in IndexedDB');
      return webhookData;
    } catch (error) {
      console.error('Failed to handle webhook response:', error);
      throw error;
    }
  },

  // Get stored webhook response
  getWebhookResponse: async (jobId) => {
    try {
      const db = await openDB('RAGDemoDB', 1);
      const response = await db.get('webhookResponses', jobId);
      db.close();
      return response;
    } catch (error) {
      console.error('Failed to get webhook response:', error);
      return null;
    }
  }
};

// Export the configured axios instance for custom requests
export default apiClient;
