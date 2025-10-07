import React, { useState } from 'react';
import Sidebar from './Sidebar';
import ContentArea from './ContentArea';
import './RAGDemo.css';

const SimpleRAGDemo = () => {
  const [folders, setFolders] = useState([]);
  const [selectedFolder, setSelectedFolder] = useState(null);
  const [selectedFile, setSelectedFile] = useState(null);
  const [displayMode, setDisplayMode] = useState('empty');
  const [currentResults, setCurrentResults] = useState(null);

  return (
    <div className="rag-demo">
      <div className="rag-demo__container">
        <div className="rag-demo__sidebar-container">
          <Sidebar 
            folders={folders}
            selectedFolder={selectedFolder}
            selectedFile={selectedFile}
            expandedFolders={new Set()}
            onAddFolder={() => {}}
            onSelectFolder={() => {}}
            onSelectFile={() => {}}
            onDeleteFile={() => {}}
            onProcessFile={() => {}}
            onProcessAllFiles={() => {}}
            onToggleFolderExpansion={() => {}}
            onUpdateFolderName={() => {}}
            onRemoveFolder={() => {}}
            onFileSelection={() => {}}
            useBackend={false}
            onToggleBackend={() => {}}
          />
        </div>
        
        <div className="rag-demo__content-container">
          <ContentArea 
            selectedFolder={selectedFolder}
            selectedFile={selectedFile}
            folders={folders}
            displayMode={displayMode}
            currentResults={currentResults}
            onUploadPDFs={() => {}}
            onCopyResult={() => {}}
          />
        </div>
      </div>
    </div>
  );
};

export default SimpleRAGDemo;
