import React, { useState, useEffect, useRef } from 'react';
import { openDB } from 'idb';
import Sidebar from './Sidebar';
import ContentArea from './ContentArea';
import { processingService } from './services/apiService';
import './RAGDemo.css';

const RAGDemo = () => {
  const [folders, setFolders] = useState([]);
  const [nextFolderId, setNextFolderId] = useState(1);
  const [selectedFolder, setSelectedFolder] = useState(null);
  const [expandedFolders, setExpandedFolders] = useState(new Set());
  const [selectedFile, setSelectedFile] = useState(null); // { folderId, fileIndex }
  const [displayMode, setDisplayMode] = useState('empty'); // 'empty', 'processing', 'results'
  const [currentResults, setCurrentResults] = useState(null);
  const [currentProcessingMethod, setCurrentProcessingMethod] = useState(null); // Track which method is being processed
  
  // Processing state tracking: { folderId_fileIndex_method: true }
  const [processingStates, setProcessingStates] = useState({});
  
  // Backend integration toggle - set to true when backend is ready
  const [useBackend, setUseBackend] = useState(false);

  // IndexedDB setup with idb library
  const DB_NAME = 'RAGDemoDB';
  const DB_VERSION = 1;
  const FOLDERS_STORE = 'folders';

  // Ref to prevent multiple loads
  const hasLoadedRef = useRef(false);
  const isLoadingRef = useRef(false);

  // Load saved folders from IndexedDB on mount
  useEffect(() => {
    if (hasLoadedRef.current) return; // Prevent multiple loads
    hasLoadedRef.current = true;
    isLoadingRef.current = true;
    
    const loadData = async () => {
      try {
        console.log('Loading folders from IndexedDB...');
        const db = await openDB(DB_NAME, DB_VERSION, {
          upgrade(db) {
            if (!db.objectStoreNames.contains(FOLDERS_STORE)) {
              db.createObjectStore(FOLDERS_STORE);
            }
          },
        });
        const data = await db.get(FOLDERS_STORE, 'foldersData');
        db.close();
        console.log('Loaded data:', data);
        if (data) {
          console.log('Setting folders:', data.folders);
          setFolders(data.folders || []);
          setNextFolderId(data.nextFolderId || 1);
        } else {
          console.log('No data found in IndexedDB');
        }
      } catch (error) {
        console.error('Error loading from IndexedDB:', error);
      } finally {
        isLoadingRef.current = false;
      }
    };
    loadData();
  }, []);

  // Save folders to IndexedDB whenever they change
  useEffect(() => {
    if (isLoadingRef.current) return; // Don't save while loading
    
    const saveData = async () => {
      try {
        console.log('Saving folders to IndexedDB:', { folders, nextFolderId });
        const db = await openDB(DB_NAME, DB_VERSION, {
          upgrade(db) {
            if (!db.objectStoreNames.contains(FOLDERS_STORE)) {
              db.createObjectStore(FOLDERS_STORE);
            }
          },
        });
        await db.put(FOLDERS_STORE, { folders, nextFolderId }, 'foldersData');
        db.close();
        console.log('Successfully saved to IndexedDB');
      } catch (error) {
        console.error('Failed to save to IndexedDB:', error);
      }
    };
    saveData();
  }, [folders, nextFolderId]);

  // Mock JSON response generator for demo purposes
  const generateMockResponse = (method, fileName) => {
    return {
      "POL-703137": {
        "effective_from": {
          "value": "2022-12-15\n",
          "confidence": 0.95
        },
        "effective_to": {
          "value": "2023-12-15\n",
          "confidence": 0.95
        },
        "policy_holder_name": {
          "value": "ABC Manufacturing Corp\n",
          "confidence": 0.9
        },
        "policy_name": {
          "value": "Commercial Property Insurance\n",
          "confidence": 0.92
        },
        "issued_by": {
          "value": "National Insurance Company\n",
          "confidence": 0.99
        },
        "risks": [
          {
            "location": {
              "value": "123 Industrial Ave, Chicago, IL\n",
              "confidence": 0.95
            },
            "building_limit": {
              "value": "$2,500,000\n",
              "confidence": 0.9
            },
            "business_personal_property_limit": {
              "value": "$1,000,000\n",
              "confidence": 0.9
            },
            "deductible": {
              "value": "$25,000\n",
              "confidence": 0.85
            },
            "classification": {
              "value": "Manufacturing - Light Industrial\n",
              "confidence": 0.88
            }
          }
        ]
      }
    };
  };

  // Add new folder
  // Add folder
  const addFolder = () => {
    const newFolder = {
      id: nextFolderId,
      name: `Folder ${nextFolderId}`,
      files: [],
      results: []
    };
    const updatedFolders = [...folders, newFolder];
    const newNextFolderId = nextFolderId + 1;
    
    setFolders(updatedFolders);
    setNextFolderId(newNextFolderId);
    
    // Save to IndexedDB after adding folder
    const saveData = async () => {
      try {
        console.log('Saving to IndexedDB after adding folder:', { folders: updatedFolders, nextFolderId: newNextFolderId });
        const db = await openDB(DB_NAME, DB_VERSION, {
          upgrade(db) {
            if (!db.objectStoreNames.contains(FOLDERS_STORE)) {
              db.createObjectStore(FOLDERS_STORE);
            }
          },
        });
        await db.put(FOLDERS_STORE, { folders: updatedFolders, nextFolderId: newNextFolderId }, 'foldersData');
        db.close();
        console.log('Successfully saved to IndexedDB after adding folder');
      } catch (error) {
        console.error('Failed to save to IndexedDB after adding folder:', error);
      }
    };
    saveData();
  };

  // Remove folder
  // Remove folder
  const removeFolder = (folderId) => {
    const updatedFolders = folders.filter(folder => folder.id !== folderId);
    
    setFolders(updatedFolders);
    
    // Save to IndexedDB after removing folder
    const saveData = async () => {
      try {
        console.log('Saving to IndexedDB after removing folder:', { folders: updatedFolders, nextFolderId });
        const db = await openDB(DB_NAME, DB_VERSION, {
          upgrade(db) {
            if (!db.objectStoreNames.contains(FOLDERS_STORE)) {
              db.createObjectStore(FOLDERS_STORE);
            }
          },
        });
        await db.put(FOLDERS_STORE, { folders: updatedFolders, nextFolderId }, 'foldersData');
        db.close();
        console.log('Successfully saved to IndexedDB after removing folder');
      } catch (error) {
        console.error('Failed to save to IndexedDB after removing folder:', error);
      }
    };
    saveData();
    
    if (selectedFolder && selectedFolder.id === folderId) {
      setSelectedFolder(null);
      setSelectedFile(null);
      setDisplayMode('empty');
    }
  };

  // Update folder name
  // Update folder name
  const updateFolderName = (folderId, newName) => {
    const updatedFolders = folders.map(folder => 
      folder.id === folderId ? { ...folder, name: newName } : folder
    );
    
    setFolders(updatedFolders);
    
    // Save to IndexedDB after updating folder name
    const saveData = async () => {
      try {
        console.log('Saving to IndexedDB after updating folder name:', { folders: updatedFolders, nextFolderId });
        const db = await openDB(DB_NAME, DB_VERSION, {
          upgrade(db) {
            if (!db.objectStoreNames.contains(FOLDERS_STORE)) {
              db.createObjectStore(FOLDERS_STORE);
            }
          },
        });
        await db.put(FOLDERS_STORE, { folders: updatedFolders, nextFolderId }, 'foldersData');
        db.close();
        console.log('Successfully saved to IndexedDB after updating folder name');
      } catch (error) {
        console.error('Failed to save to IndexedDB after updating folder name:', error);
      }
    };
    saveData();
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
    console.log('handleFileUpload called:', { folderId, files, fileCount: files.length });
    const fileArray = Array.from(files);
    
    // Process each file to read its content
    const filePromises = fileArray.map(file => {
      return new Promise((resolve) => {
        const reader = new FileReader();
        reader.onload = (e) => {
          resolve({
            name: file.name,
            content: e.target.result, // This will be base64 data URL for binary files
            type: file.type,
            size: file.size
          });
        };
        reader.readAsDataURL(file); // Read as data URL (base64)
      });
    });
    
    Promise.all(filePromises).then(async (newFiles) => {
      console.log('New files processed:', newFiles);
      const updatedFolders = folders.map(folder => {
        if (folder.id === folderId) {
          const updatedFolder = { ...folder, files: [...folder.files, ...newFiles] };
          console.log('Updated folder:', updatedFolder);
          return updatedFolder;
        }
        return folder;
      });
      
      // Update state
      setFolders(updatedFolders);
      
      // Save immediately to IndexedDB
      try {
        console.log('Saving to IndexedDB after upload:', { folders: updatedFolders, nextFolderId });
        const db = await openDB(DB_NAME, DB_VERSION, {
          upgrade(db) {
            if (!db.objectStoreNames.contains(FOLDERS_STORE)) {
              db.createObjectStore(FOLDERS_STORE);
            }
          },
        });
        await db.put(FOLDERS_STORE, { folders: updatedFolders, nextFolderId }, 'foldersData');
        db.close();
        console.log('Successfully saved to IndexedDB after upload');
      } catch (error) {
        console.error('Failed to save to IndexedDB after upload:', error);
      }
    });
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
        // Show the most recent result or combine them
        const latestResult = existingResults[existingResults.length - 1];
        setCurrentResults({ [latestResult.processingMethod.toUpperCase()]: latestResult.result });
        setDisplayMode('results');
      } else {
        setCurrentResults(null);
        setDisplayMode('text');
      }
    }
  };

  // Delete file
  const deleteFile = (folderId, fileIndex) => {
    const updatedFolders = folders.map(folder => {
      if (folder.id === folderId) {
        const updatedFiles = folder.files.filter((_, index) => index !== fileIndex);
        const fileName = folder.files[fileIndex].name;
        const updatedResults = folder.results?.filter(r => r.fileName !== fileName) || [];
        return { ...folder, files: updatedFiles, results: updatedResults };
      }
      return folder;
    });
    
    setFolders(updatedFolders);
    
    // Save to IndexedDB after deletion
    const saveData = async () => {
      try {
        console.log('Saving to IndexedDB after deletion:', { folders: updatedFolders, nextFolderId });
        const db = await openDB(DB_NAME, DB_VERSION, {
          upgrade(db) {
            if (!db.objectStoreNames.contains(FOLDERS_STORE)) {
              db.createObjectStore(FOLDERS_STORE);
            }
          },
        });
        await db.put(FOLDERS_STORE, { folders: updatedFolders, nextFolderId }, 'foldersData');
        db.close();
        console.log('Successfully saved to IndexedDB after deletion');
      } catch (error) {
        console.error('Failed to save to IndexedDB after deletion:', error);
      }
    };
    saveData();
    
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
    const processingKey = `${folderId}_${fileIndex}_${method}`;
    
    // Check if this file with this method has already been processed
    const existingResults = folder.results || [];
    const existingResult = existingResults.find(r => 
      r.fileName === file.name && r.processingMethod === method
    );
    
    if (existingResult) {
      // If already processed, just show the results for this specific method
      setCurrentResults({ [method.toUpperCase()]: existingResult.result });
      setCurrentProcessingMethod(method);
      setDisplayMode('results');
      return;
    }

    // Set processing state for this specific button
    setProcessingStates(prev => ({ ...prev, [processingKey]: true }));
    
    // Show processing state
    setDisplayMode('processing');
    setCurrentResults(null);
    setCurrentProcessingMethod(method);

    try {
      let result;
      
      if (useBackend) {
        // Use real API calls
        switch (method) {
          case 'llm':
            result = await processingService.processWithLLM(file.id || `${folderId}_${fileIndex}`, file.name);
            break;
          case 'rag':
            result = await processingService.processWithRAG(file.id || `${folderId}_${fileIndex}`, file.name);
            break;
          case 'ner':
            result = await processingService.processWithNER(file.id || `${folderId}_${fileIndex}`, file.name);
            break;
          default:
            throw new Error(`Unknown processing method: ${method}`);
        }
      } else {
        // Use mock responses
        await new Promise(resolve => setTimeout(resolve, 2000));
        result = generateMockResponse(method, file.name);
      }

      const newResult = {
        id: Date.now(),
        fileName: file.name,
        processingMethod: method,
        timestamp: new Date().toISOString(),
        result: result.result || result,
        status: result.status || 'success'
      };

      // Update folder with new result
      setFolders(folders.map(f => {
        if (f.id === folderId) {
          const updatedResults = [...(f.results || []), newResult];
          return { ...f, results: updatedResults };
        }
        return f;
      }));

      // Show only this method's result (no dropdown)
      setCurrentResults({ [method.toUpperCase()]: newResult.result });
      setCurrentProcessingMethod(method);
      setDisplayMode('results');
      
    } catch (error) {
      console.error(`Error processing file with ${method}:`, error);
      
      // Show error state or fallback to mock
      const mockResult = generateMockResponse(method, file.name);
      const newResult = {
        id: Date.now(),
        fileName: file.name,
        processingMethod: method,
        timestamp: new Date().toISOString(),
        result: mockResult,
        status: 'fallback',
        error: error.message
      };

      // Update folder with fallback result
      setFolders(folders.map(f => {
        if (f.id === folderId) {
          const updatedResults = [...(f.results || []), newResult];
          return { ...f, results: updatedResults };
        }
        return f;
      }));

      setCurrentResults({ [method.toUpperCase()]: newResult.result });
      setCurrentProcessingMethod(method);
      setDisplayMode('results');
    } finally {
      // Clear processing state for this button
      setProcessingStates(prev => {
        const newState = { ...prev };
        delete newState[processingKey];
        return newState;
      });
    }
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
    console.log('handleFileSelection called:', { folderId, files, fileCount: files?.length });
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
      <div className="rag-demo__layout">
        <Sidebar 
          folders={folders}
          selectedFolder={selectedFolder}
          selectedFile={selectedFile}
          expandedFolders={expandedFolders}
          processingStates={processingStates}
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
        
        <div className="rag-demo__content">
          <ContentArea 
            selectedFile={selectedFile}
            results={currentResults}
          />
        </div>
      </div>
    </div>
  );
};

export default RAGDemo;
