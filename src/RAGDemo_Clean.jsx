import React, { useState } from 'react';
import Sidebar from './Sidebar';
import ContentArea from './ContentArea';
import './RAGDemo.css';

const RAGDemo = () => {
  const [folders, setFolders] = useState([]);
  const [nextFolderId, setNextFolderId] = useState(1);
  const [selectedFolder, setSelectedFolder] = useState(null);
  const [expandedFolders, setExpandedFolders] = useState(new Set());
  const [selectedFile, setSelectedFile] = useState(null); // { folderId, fileIndex }
  const [displayMode, setDisplayMode] = useState('empty'); // 'empty', 'processing', 'results'
  const [currentResults, setCurrentResults] = useState(null);
  
  // Backend integration toggle - set to true when backend is ready
  const [useBackend, setUseBackend] = useState(false);

  // Mock JSON response generator for demo purposes
  const generateMockResponse = (method, fileName) => {
    const mockResponses = {
      llm: {
        summary: `LLM analysis of ${fileName}: This document contains important information about various topics. The content has been analyzed for key insights and patterns.`,
        keyPoints: [
          "Document structure is well-organized",
          "Contains technical information",
          "Relevant for further processing"
        ],
        confidence: 0.92,
        processingTime: "2.3s"
      },
      rag: {
        retrievedContext: [
          "Context 1: Related document found in knowledge base",
          "Context 2: Similar patterns identified",
          "Context 3: Historical data matches"
        ],
        answer: `RAG response for ${fileName}: Based on the retrieved context, this document aligns with existing knowledge patterns and provides valuable insights.`,
        sources: ["doc1.pdf", "doc2.pdf", "knowledge_base.txt"],
        confidence: 0.87,
        processingTime: "3.1s"
      },
      ner: {
        entities: [
          { text: "John Smith", label: "PERSON", confidence: 0.95 },
          { text: "New York", label: "LOCATION", confidence: 0.89 },
          { text: "Microsoft", label: "ORGANIZATION", confidence: 0.92 },
          { text: "2024-01-15", label: "DATE", confidence: 0.98 }
        ],
        summary: `Named entities extracted from ${fileName}`,
        totalEntities: 4,
        processingTime: "1.8s"
      }
    };
    return mockResponses[method] || {};
  };

  // Add new folder
  const addFolder = () => {
    const newFolder = {
      id: nextFolderId,
      name: `Folder ${nextFolderId}`,
      files: [],
      results: []
    };
    setFolders([...folders, newFolder]);
    setNextFolderId(nextFolderId + 1);
  };

  // Remove folder
  const removeFolder = (folderId) => {
    setFolders(folders.filter(folder => folder.id !== folderId));
    if (selectedFolder && selectedFolder.id === folderId) {
      setSelectedFolder(null);
      setSelectedFile(null);
      setDisplayMode('empty');
    }
  };

  // Update folder name
  const updateFolderName = (folderId, newName) => {
    setFolders(folders.map(folder => 
      folder.id === folderId ? { ...folder, name: newName } : folder
    ));
  };

  // Select folder
  const selectFolder = (folder) => {
    setSelectedFolder(folder);
    setSelectedFile(null);
    setDisplayMode('empty');
  };

  // Toggle folder expansion
  const toggleFolderExpansion = (folderId) => {
    const newExpanded = new Set(expandedFolders);
    if (newExpanded.has(folderId)) {
      newExpanded.delete(folderId);
    } else {
      newExpanded.add(folderId);
    }
    setExpandedFolders(newExpanded);
  };

  // Handle file upload
  const handleFileUpload = (folderId, files) => {
    const fileArray = Array.from(files);
    setFolders(folders.map(folder => {
      if (folder.id === folderId) {
        const newFiles = fileArray.map(file => ({
          name: file.name,
          content: `Content of ${file.name}`, // Mock content
          type: file.type,
          size: file.size
        }));
        return { ...folder, files: [...folder.files, ...newFiles] };
      }
      return folder;
    }));
  };

  // Select file
  const selectFile = (folderId, fileIndex) => {
    const folder = folders.find(f => f.id === folderId);
    if (folder && folder.files[fileIndex]) {
      setSelectedFile({ folderId, fileIndex });
      setSelectedFolder(folder);
      
      // Check if this file has any processing results
      const existingResults = folder.results?.filter(r => r.fileName === folder.files[fileIndex].name) || [];
      if (existingResults.length > 0) {
        setCurrentResults(existingResults);
        setDisplayMode('results');
      } else {
        setCurrentResults(null);
        setDisplayMode('text');
      }
    }
  };

  // Delete file
  const deleteFile = (folderId, fileIndex) => {
    setFolders(folders.map(folder => {
      if (folder.id === folderId) {
        const updatedFiles = folder.files.filter((_, index) => index !== fileIndex);
        const fileName = folder.files[fileIndex].name;
        const updatedResults = folder.results?.filter(r => r.fileName !== fileName) || [];
        return { ...folder, files: updatedFiles, results: updatedResults };
      }
      return folder;
    }));
    
    // Clear selection if the deleted file was selected
    if (selectedFile && selectedFile.folderId === folderId && selectedFile.fileIndex === fileIndex) {
      setSelectedFile(null);
      setDisplayMode('empty');
    }
  };

  // Process file with different methods
  const processFile = async (folderId, fileIndex, method) => {
    const folder = folders.find(f => f.id === folderId);
    if (!folder || !folder.files[fileIndex]) return;

    const file = folder.files[fileIndex];
    
    // Check if this file with this method has already been processed
    const existingResults = folder.results || [];
    const existingResult = existingResults.find(r => 
      r.fileName === file.name && r.processingMethod === method
    );
    
    if (existingResult) {
      // If already processed, just show the results
      setCurrentResults(existingResults.filter(r => r.fileName === file.name));
      setDisplayMode('results');
      return;
    }

    // Show processing state
    setDisplayMode('processing');
    setCurrentResults(null);

    // Simulate processing delay
    await new Promise(resolve => setTimeout(resolve, 2000));

    // Generate mock response
    const result = generateMockResponse(method, file.name);
    
    const newResult = {
      id: Date.now(),
      fileName: file.name,
      processingMethod: method,
      timestamp: new Date().toISOString(),
      ...result
    };

    // Update folder with new result
    setFolders(folders.map(f => {
      if (f.id === folderId) {
        const updatedResults = [...(f.results || []), newResult];
        return { ...f, results: updatedResults };
      }
      return f;
    }));

    // Update current results for display
    const updatedFolder = folders.find(f => f.id === folderId);
    const allFileResults = [...(updatedFolder?.results || []), newResult].filter(r => r.fileName === file.name);
    setCurrentResults(allFileResults);
    setDisplayMode('results');
  };

  // Process all files in a folder
  const processAllFiles = async (folderId) => {
    const folder = folders.find(f => f.id === folderId);
    if (!folder || folder.files.length === 0) return;

    for (let i = 0; i < folder.files.length; i++) {
      await processFile(folderId, i, 'llm');
      await new Promise(resolve => setTimeout(resolve, 500)); // Small delay between files
    }
  };

  // Handle file selection from file input
  const handleFileSelection = (folderId, files) => {
    handleFileUpload(folderId, files);
    // Auto-expand the folder after adding files
    const newExpanded = new Set(expandedFolders);
    newExpanded.add(folderId);
    setExpandedFolders(newExpanded);
  };

  // Toggle backend mode
  const toggleBackend = (enabled) => {
    setUseBackend(enabled);
  };

  // Copy result to clipboard
  const copyResult = (text) => {
    if (navigator.clipboard) {
      navigator.clipboard.writeText(text);
    }
  };

  return (
    <div className="rag-demo">
      <div className="rag-demo__container">
        <div className="rag-demo__sidebar-container">
          <Sidebar 
            folders={folders}
            selectedFolder={selectedFolder}
            selectedFile={selectedFile}
            expandedFolders={expandedFolders}
            onAddFolder={addFolder}
            onSelectFolder={selectFolder}
            onSelectFile={selectFile}
            onDeleteFile={deleteFile}
            onProcessFile={processFile}
            onProcessAllFiles={processAllFiles}
            onToggleFolderExpansion={toggleFolderExpansion}
            onUpdateFolderName={updateFolderName}
            onRemoveFolder={removeFolder}
            onFileSelection={handleFileSelection}
            useBackend={useBackend}
            onToggleBackend={toggleBackend}
          />
        </div>
        
        <div className="rag-demo__content-container">
          <ContentArea 
            selectedFolder={selectedFolder}
            selectedFile={selectedFile}
            folders={folders}
            displayMode={displayMode}
            currentResults={currentResults}
            onUploadPDFs={handleFileUpload}
            onCopyResult={copyResult}
          />
        </div>
      </div>
    </div>
  );
};

export default RAGDemo;
