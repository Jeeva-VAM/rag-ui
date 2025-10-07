import React from 'react';

// Main ContentArea component
const ContentArea = ({ selectedFile, results = {} }) => {
  const hasResults = results && Object.values(results).some(result => result !== null);

  const downloadResult = (method, result) => {
    const dataStr = JSON.stringify(result, null, 2);
    const dataUri = 'data:application/json;charset=utf-8,'+ encodeURIComponent(dataStr);
    
    const exportFileDefaultName = `${method}_result_${selectedFile?.name?.replace('.pdf', '') || 'document'}.json`;
    
    const linkElement = document.createElement('a');
    linkElement.setAttribute('href', dataUri);
    linkElement.setAttribute('download', exportFileDefaultName);
    linkElement.click();
  };

  const renderReport = (data) => {
    if (!data || typeof data !== 'object') return <pre>{JSON.stringify(data, null, 2)}</pre>;

    const getConfidenceClass = (confidence) => {
      if (confidence < 0.5) return 'confidence-low';
      if (confidence < 0.8) return 'confidence-medium';
      return 'confidence-high';
    };

    const policyNumber = Object.keys(data)[0];
    const policyData = data[policyNumber];

    return (
      <div className="policy-report">
        <h4>Policy Report - {policyNumber}</h4>
        <div className="report-section">
          <h5>Basic Information</h5>
          <div className="report-item">
            <strong>Effective From:</strong> {policyData.effective_from?.value?.trim()} 
            <span className={`confidence ${getConfidenceClass(policyData.effective_from?.confidence)}`}>(Confidence: {policyData.effective_from?.confidence})</span>
          </div>
          <div className="report-item">
            <strong>Effective To:</strong> {policyData.effective_to?.value?.trim()} 
            <span className={`confidence ${getConfidenceClass(policyData.effective_to?.confidence)}`}>(Confidence: {policyData.effective_to?.confidence})</span>
          </div>
          <div className="report-item">
            <strong>Policy Holder:</strong> {policyData.policy_holder_name?.value?.trim()} 
            <span className={`confidence ${getConfidenceClass(policyData.policy_holder_name?.confidence)}`}>(Confidence: {policyData.policy_holder_name?.confidence})</span>
          </div>
          <div className="report-item">
            <strong>Policy Name:</strong> {policyData.policy_name?.value?.trim()} 
            <span className={`confidence ${getConfidenceClass(policyData.policy_name?.confidence)}`}>(Confidence: {policyData.policy_name?.confidence})</span>
          </div>
          <div className="report-item">
            <strong>Issued By:</strong> {policyData.issued_by?.value?.trim()} 
            <span className={`confidence ${getConfidenceClass(policyData.issued_by?.confidence)}`}>(Confidence: {policyData.issued_by?.confidence})</span>
          </div>
        </div>
        {policyData.risks && policyData.risks.length > 0 && (
          <div className="report-section">
            <h5>Risks Covered</h5>
            {policyData.risks.map((risk, index) => (
              <div key={index} className="risk-item">
                <div className="report-item">
                  <strong>Location:</strong> {risk.location?.value?.trim()} 
                  <span className={`confidence ${getConfidenceClass(risk.location?.confidence)}`}>(Confidence: {risk.location?.confidence})</span>
                </div>
                <div className="report-item">
                  <strong>Description:</strong> {risk.description?.value?.trim()} 
                  <span className={`confidence ${getConfidenceClass(risk.description?.confidence)}`}>(Confidence: {risk.description?.confidence})</span>
                </div>
                <div className="report-item">
                  <strong>Value:</strong> {risk.value?.value?.trim()} 
                  <span className={`confidence ${getConfidenceClass(risk.value?.confidence)}`}>(Confidence: {risk.value?.confidence})</span>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    );
  };

  return (
    <div className="content-area">
      {hasResults && (
        <div className="results-section">
          {Object.entries(results).map(([method, result]) => (
            result && (
              <div key={method} className="method-result">
                <div className="result-header">
                  <div className="header-left">
                    <h3>📊 {method} Results</h3>
                    <span className="file-name">File: {selectedFile?.name}</span>
                  </div>
                  <button 
                    className="download-btn"
                    onClick={() => downloadResult(method, result)}
                    title="Download JSON result"
                  >
                    💾 Download
                  </button>
                </div>
                {renderReport(result)}
              </div>
            )
          ))}
        </div>
      )}

      {!hasResults && selectedFile && (
        <div className="placeholder-content">
          <div className="placeholder-icon">🎯</div>
          <h3>Ready to Process</h3>
          <p>Select a processing method above to analyze your document</p>
          <div className="processing-info">
            <div className="info-item">
              <strong>LLM:</strong> Advanced text understanding and analysis
            </div>
            <div className="info-item">
              <strong>RAG:</strong> Knowledge-enhanced document processing
            </div>
            <div className="info-item">
              <strong>NER:</strong> Extract specific entities and information
            </div>
          </div>
        </div>
      )}

      {!selectedFile && (
        <div className="no-file-selected">
          <div className="no-file-icon">📂</div>
          <h3>No File Selected</h3>
          <p>Upload a file from the sidebar to get started</p>
        </div>
      )}
    </div>
  );
};

export default ContentArea;
