import React from 'react';
import './Controls.css';

const Controls = ({ isRecording, onToggleRecording, sentiment, hasAnalyzed = false }) => {
  // Display 0 if not analyzed yet, otherwise show actual sentiment
  const displaySentiment = hasAnalyzed ? sentiment : 0;
  
  return (
    <div className="controls">
      <button
        className={`record-button ${isRecording ? 'recording' : ''}`}
        onClick={onToggleRecording}
      >
        <span className="button-icon">
          {isRecording ? '⏸' : '🎤'}
        </span>
        <span className="button-text">
          {isRecording ? 'Stop Recording' : 'Start Recording'}
        </span>
      </button>
      
      <div className="status-panel">
        <div className="status-item">
          <span className="status-label">Status:</span>
          <span className={`status-value ${isRecording ? 'active' : ''}`}>
            {isRecording ? 'Recording' : 'Standby'}
          </span>
        </div>
        
        <div className="status-item">
          <span className="status-label">Sentiment Score:</span>
          <div className="sentiment-bar-container">
            <div
              className="sentiment-bar"
              style={{
                width: `${displaySentiment * 100}%`,
                background: `hsl(${displaySentiment * 120}, 80%, 50%)`
              }}
            />
          </div>
          <span className="status-value sentiment-score">
            {displaySentiment.toFixed(2)}
          </span>
        </div>
      </div>
    </div>
  );
};

export default Controls;

