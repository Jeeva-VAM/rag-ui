# 🚀 RAG Demo - Backend Integration Guide

## 📋 Frontend Status: **BACKEND-READY** ✅

The frontend is fully prepared for backend integration with a complete API service layer, configuration management, and seamless toggle between mock and real data.

## 🏗️ Architecture Overview

```
Frontend (React + Vite)
├── 🔧 API Configuration (/src/config/apiConfig.js)
├── 🌐 HTTP Service Layer (/src/services/apiService.js)
├── 🎭 Mock Data Generator (existing)
└── 🚀 Backend Toggle (UI component)
```

## 🛠️ What's Ready for Backend

### ✅ **1. HTTP Client Setup**
- **Axios** installed and configured
- **Request/Response interceptors** for debugging
- **Error handling** and logging
- **Upload progress tracking**

### ✅ **2. API Service Layer**
```javascript
// File operations
fileService.uploadFiles(files, folderId)
fileService.deleteFile(fileId, fileName)

// Processing operations  
processingService.processWithLLM(fileId, fileName)
processingService.processWithRAG(fileId, fileName)
processingService.processWithNER(fileId, fileName)
processingService.getResults(fileId, method)
```

### ✅ **3. Configuration Management**
- **Environment variables** setup (.env)
- **API endpoints** configuration
- **Timeout and file size** limits
- **Development/Production** modes

### ✅ **4. Backend Toggle UI**
- **Real-time switching** between mock/backend
- **Visual indicator** of current mode
- **API status display**

## 🔌 Backend Integration Points

### **Required Backend Endpoints:**

#### 📤 **File Upload**
```http
POST /api/upload
Content-Type: multipart/form-data

Request:
- files: PDF files
- folderId: string

Response:
{
  "success": true,
  "files": [
    {
      "fileId": "unique_id",
      "fileName": "document.pdf",
      "size": 1024000,
      "uploadedAt": "2025-10-07T10:30:00Z"
    }
  ]
}
```

#### 🧠 **LLM Processing**
```http
POST /api/process-llm
Content-Type: application/json

Request:
{
  "fileId": "unique_id",
  "fileName": "document.pdf",
  "method": "llm"
}

Response:
{
  "success": true,
  "extraction_method": "LLM Processing",
  "fields_extracted": "6/8",
  "fields": {
    "policy_number": {
      "value": "POL-2024-001",
      "confidence": 0.95
    },
    "effective_date": {
      "value": "2024-01-01",
      "confidence": 0.88
    }
    // ... other fields
  },
  "document": {
    "length": 5000,
    "preview": "Document preview text..."
  },
  "processedAt": "2025-10-07T10:31:00Z"
}
```

#### 📚 **RAG Processing**
```http
POST /api/process-rag
Content-Type: application/json

Request/Response: Same structure as LLM, different processing method
```

#### 🏷️ **NER Processing**
```http
POST /api/process-ner
Content-Type: application/json

Request/Response: Same structure as LLM, different processing method
```

#### 📊 **Get Results**
```http
GET /api/results/{fileId}?method=llm

Response:
{
  "fileId": "unique_id",
  "fileName": "document.pdf",
  "results": {
    "llm": { /* LLM results */ },
    "rag": { /* RAG results */ },
    "ner": { /* NER results */ }
  }
}
```

#### 🗑️ **Delete File**
```http
DELETE /api/delete/{fileId}
Content-Type: application/json

Request:
{
  "fileName": "document.pdf"
}

Response:
{
  "success": true,
  "message": "File deleted successfully"
}
```

## 🚀 Activation Steps

### **1. Start Your FastAPI Backend**
```bash
# Your Python backend should run on:
http://localhost:8000
```

### **2. Enable Backend Mode**
- Toggle the **🚀 Backend Mode** switch in the UI
- Or set environment variable: `VITE_API_URL=http://localhost:8000`

### **3. Test Integration**
1. Upload a PDF file
2. Click any processing button (LLM/RAG/NER)
3. Check browser console for API calls
4. Verify results display

## 🛠️ Development Features

### **Console Logging**
```javascript
🚀 API Request: POST /api/process-llm
✅ API Response: 200 /api/process-llm
🔄 Processing document.pdf with LLM via backend...
✅ Backend processing completed for document.pdf
```

### **Error Handling**
- **Network errors** gracefully handled
- **Timeout management** (30s default)
- **User-friendly error messages**
- **Automatic retry** capabilities (can be added)

### **Mock/Backend Comparison**
- Side-by-side testing capability
- Data source tracking (mock vs backend)
- Easy debugging and validation

## 📝 Next Steps for Backend Developer

1. **Implement the 6 API endpoints** listed above
2. **Handle file uploads** with multipart/form-data
3. **Return JSON responses** in the specified format
4. **Add CORS headers** for frontend communication
5. **Test with frontend** using the toggle

## 🎯 Expected Backend Response Format

The frontend expects responses matching the existing mock data structure:

```javascript
{
  success: boolean,
  extraction_method: string,
  fields_extracted: string, // "6/8" format
  fields: {
    [fieldName]: {
      value: string | string[],
      confidence: number // 0.0 to 1.0
    }
  },
  document: {
    length: number,
    preview: string
  },
  error?: string // Only if success: false
}
```

## 🔥 **STATUS: READY FOR BACKEND INTEGRATION** 🔥

Frontend is production-ready with complete API integration layer. Just flip the toggle when your backend is live! 🚀
