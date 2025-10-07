// API Configuration for Backend Integration
export const API_CONFIG = {
  // Backend base URL - Update this when backend is ready
  BASE_URL: import.meta.env.VITE_API_URL || 'http://localhost:8000',
  
  // API Endpoints
  ENDPOINTS: {
    UPLOAD: '/api/upload',
    PROCESS_LLM: '/api/process-llm',
    PROCESS_RAG: '/api/process-rag',
    PROCESS_NER: '/process-pdf',
    GET_RESULTS: '/api/results',
    DELETE_FILE: '/api/delete',
    WEBHOOK: '/webhook'
  },
  
  // Request configuration
  TIMEOUT: 30000, // 30 seconds for file processing
  
  // File upload configuration
  UPLOAD_CONFIG: {
    MAX_FILE_SIZE: 10 * 1024 * 1024, // 10MB
    ALLOWED_TYPES: ['application/pdf'],
    CHUNK_SIZE: 1024 * 1024 // 1MB chunks for large files
  }
};

// Environment check (using Vite's import.meta.env)
export const isDevelopment = import.meta.env.MODE === 'development';
export const isProduction = import.meta.env.MODE === 'production';
