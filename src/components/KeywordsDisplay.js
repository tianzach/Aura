import React from 'react';
import './KeywordsDisplay.css';

const KeywordsDisplay = ({ keywords }) => {
  return (
    <div className="keywords-display">
      <div className="keywords-header">
        <span className="keywords-icon">🔑</span>
        Keywords
      </div>
      <div className="keywords-container">
        {keywords.length === 0 ? (
          <p className="keywords-placeholder">No keywords yet</p>
        ) : (
          keywords.map((keyword) => (
            <span
              key={keyword}
              className="keyword-tag"
            >
              {keyword}
            </span>
          ))
        )}
      </div>
    </div>
  );
};

export default KeywordsDisplay;
