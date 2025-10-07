import React from 'react';

const Sidebar = ({ 
  folders, 
  selectedFolder, 
  selectedFile,
  expandedFolders, 
  onAddFolder, 
  onSelectFolder, 
  onSelectFile,
  onDeleteFile,
  onProcessFile,
  onProcessAllFiles,
  onToggleFolderExpansion, 
  onUpdateFolderName, 
  onRemoveFolder, 
  onFileSelection,
  useBackend,
  onToggleBackend
}) => {
  return (
    <div className="rag-demo__sidebar">
      <div className="sidebar-header">
        <div className="header-top">
          <h3>File Explorer</h3>
          <button className="add-folder-btn-small" onClick={onAddFolder} title="Add Folder">
            +
          </button>
        </div>
        
        {/* Backend Toggle integrated into sidebar */}
        <div className="backend-toggle-sidebar">
          <label className="toggle-label-sidebar">
            <input
              type="checkbox"
              checked={useBackend}
              onChange={(e) => onToggleBackend(e.target.checked)}
              className="toggle-checkbox-sidebar"
            />
            <span className="toggle-slider-sidebar"></span>
            <span className="toggle-text-sidebar">
              {useBackend ? '🚀 Backend' : '🎭 Mock'}
            </span>
          </label>
        </div>
      </div>
      
      <div className="folder-tree">
        {folders.map(folder => (
          <div key={folder.id} className="folder-tree-item">
            <div className="folder-item">
              <div 
                className={`folder-header ${selectedFolder && selectedFolder.id === folder.id ? 'selected' : ''}`}
                onClick={() => onSelectFolder(folder)}
              >
                <button 
                  className="folder-toggle"
                  onClick={(e) => {
                    e.stopPropagation();
                    onToggleFolderExpansion(folder.id);
                  }}
                >
                  {expandedFolders.has(folder.id) ? '▼' : '▶'}
                </button>
                
                <input
                  type="text"
                  className="folder-name-input"
                  value={folder.name}
                  onChange={(e) => onUpdateFolderName(folder.id, e.target.value)}
                  onClick={(e) => e.stopPropagation()}
                />
                
                <div className="folder-actions">
                  <input
                    type="file"
                    id={`file-input-sidebar-${folder.id}`}
                    multiple
                    accept=".pdf,.txt,.docx,.md"
                    className="file-input-hidden"
                    onChange={(e) => onFileSelection(folder.id, e.target.files)}
                  />
                  <label htmlFor={`file-input-sidebar-${folder.id}`} className="add-files-btn-sidebar" title="Add files">
                    +
                  </label>
                </div>
                <button 
                  className="process-all-btn"
                  onClick={() => onProcessAllFiles(folder.id)}
                  title="Process all files in folder"
                  disabled={folder.files.length === 0}
                >
                  ⚡
                </button>
                <button 
                  className="remove-folder-btn-small"
                  onClick={() => onRemoveFolder(folder.id)}
                  title="Remove folder"
                >
                  ×
                </button>
              </div>
            </div>
            
            {expandedFolders.has(folder.id) && (
              <div className="file-list-sidebar">
                {folder.files.map((file, index) => {
                  const isSelected = selectedFile && 
                    selectedFile.folderId === folder.id && 
                    selectedFile.fileIndex === index;
                  
                  // Check processing status for this file
                  const fileResults = folder.results?.filter(result => result.fileName === file.name) || [];
                  const hasLLM = fileResults.some(r => r.processingMethod === 'llm');
                  const hasRAG = fileResults.some(r => r.processingMethod === 'rag');
                  const hasNER = fileResults.some(r => r.processingMethod === 'ner');
                  const isProcessed = fileResults.length > 0;
                  
                  // Count how many methods have been used
                  const methodCount = [hasLLM, hasRAG, hasNER].filter(Boolean).length;
                  
                  return (
                    <div key={index} className={`file-item-sidebar ${isSelected ? 'selected' : ''}`}>
                      <div className="file-content-wrapper">
                        <div 
                          className="file-name-area"
                          onClick={() => onSelectFile(folder.id, index)}
                        >
                          <div className="file-details">
                            <span className="file-name-sidebar" title={file.name}>
                              {file.name}
                            </span>
                            <div className="processing-status">
                              {isProcessed ? (
                                <div className="processed-badges">
                                  {methodCount === 3 ? (
                                    <span className="method-badge complete" title="Processed with all methods">✓</span>
                                  ) : (
                                    <>
                                      {hasLLM && <span className="method-badge llm" title="Processed with LLM">🧠</span>}
                                      {hasRAG && <span className="method-badge rag" title="Processed with RAG">📚</span>}
                                      {hasNER && <span className="method-badge ner" title="Processed with NER">N</span>}
                                    </>
                                  )}
                                </div>
                              ) : (
                                <span className="unprocessed-indicator" title="Not processed">⚪</span>
                              )}
                            </div>
                          </div>
                        </div>
                        <div className="file-action-buttons">
                          <button
                            className={`action-btn process-btn llm ${hasLLM ? 'processed' : ''}`}
                            onClick={(e) => {
                              e.stopPropagation();
                              onProcessFile(folder.id, index, 'llm');
                            }}
                            title={hasLLM ? "View LLM results (already processed)" : "Process with LLM"}
                          >
                            🧠
                          </button>
                          <button
                            className={`action-btn process-btn rag ${hasRAG ? 'processed' : ''}`}
                            onClick={(e) => {
                              e.stopPropagation();
                              onProcessFile(folder.id, index, 'rag');
                            }}
                            title={hasRAG ? "View RAG results (already processed)" : "Process with RAG"}
                          >
                            📚
                          </button>
                          <button
                            className={`action-btn process-btn ner ${hasNER ? 'processed' : ''}`}
                            onClick={(e) => {
                              e.stopPropagation();
                              onProcessFile(folder.id, index, 'ner');
                            }}
                            title={hasNER ? "View NER results (already processed)" : "Process with NER"}
                          >
                            N
                          </button>
                          <button
                            className="action-btn delete-btn"
                            onClick={(e) => {
                              e.stopPropagation();
                              onDeleteFile(folder.id, index);
                            }}
                            title="Delete file"
                          >
                            🗑️
                          </button>
                        </div>
                      </div>
                    </div>
                  );
                })}
                {folder.files.length === 0 && (
                  <div className="empty-folder">No files</div>
                )}
              </div>
            )}
          </div>
        ))}
        
        {folders.length === 0 && (
          <div className="empty-explorer">
            <p>No folders yet</p>
            <button className="add-folder-btn" onClick={onAddFolder}>
              <span className="add-folder-btn__icon">+</span>
              Add Folder
            </button>
          </div>
        )}
      </div>
    </div>
  );
};

export default Sidebar;
