import React, { useEffect, useRef } from 'react';
import './TranscriptDisplay.css';

const TranscriptDisplay = ({ transcript }) => {
  const transcriptEndRef = useRef(null);

  // Auto-scroll to bottom
  useEffect(() => {
    transcriptEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [transcript]);

  return (
    <div className="transcript-display">
      <div className="transcript-header">
        <div className="recording-indicator">
          <span className="pulse-dot"></span>
          Live Transcription
        </div>
      </div>
      <div className="transcript-content">
        {transcript.length === 0 ? (
          <p className="transcript-placeholder">Waiting for audio input...</p>
        ) : (
          transcript.map((text, index) => (
            <p key={index} className="transcript-line fade-in">
              {text}
            </p>
          ))
        )}
        <div ref={transcriptEndRef} />
      </div>
    </div>
  );
};

export default TranscriptDisplay;

