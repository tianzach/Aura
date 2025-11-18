import React, { useState, useEffect, useCallback, useRef } from 'react';
import AuraVisualization from './components/AuraVisualization';
import TranscriptDisplay from './components/TranscriptDisplay';
import KeywordsDisplay from './components/KeywordsDisplay';
import Controls from './components/Controls';
import deepgramService from './services/deepgramService';
import backendService from './services/backendService';
import './App.css';

function App() {
  const [isRecording, setIsRecording] = useState(false);
  const [isAnalyzing, setIsAnalyzing] = useState(false);
  const [hasAnalyzed, setHasAnalyzed] = useState(false);
  const [transcript, setTranscript] = useState([]);
  const [sentiment, setSentiment] = useState(0.5);
  const [keywords, setKeywords] = useState([]);
  const [error, setError] = useState(null);
  const [backendStatus, setBackendStatus] = useState('checking');
  
  const interimTranscriptRef = useRef('');
  const processingRef = useRef(false);

  useEffect(() => {
    const checkBackend = async () => {
      try {
        const isHealthy = await backendService.healthCheck();
        setBackendStatus(isHealthy ? 'connected' : 'disconnected');
      } catch (error) {
        setBackendStatus('disconnected');
      }
    };
    
    checkBackend();
    const interval = setInterval(checkBackend, 60000);
    
    return () => clearInterval(interval);
  }, []);

  const handleTranscript = useCallback(({ text, isFinal, confidence }) => {
    if (!isFinal) {
      interimTranscriptRef.current = text;
      return;
    }

    if (text && text.trim().length > 0) {
      setTranscript(prev => [...prev, text]);
      interimTranscriptRef.current = '';
    }
  }, []);

  const handleError = useCallback((error) => {
    console.error('Deepgram error:', error);
    setError(error.message || 'Transcription service error');
    setTimeout(() => setError(null), 5000);
  }, []);

  const toggleRecording = useCallback(async () => {
    if (!isRecording) {
      try {
        setError(null);
        
        const apiKey = process.env.REACT_APP_DEEPGRAM_API_KEY;
        if (!apiKey || apiKey === 'your-deepgram-api-key-here') {
          throw new Error('Please configure REACT_APP_DEEPGRAM_API_KEY in .env file');
        }
        
        deepgramService.initialize(apiKey);
        await deepgramService.startTranscription(handleTranscript, handleError);
        
        setIsRecording(true);
        setHasAnalyzed(false);
        setSentiment(0.5);
        setKeywords([]);
        setTranscript([]);
        
        console.log('Recording started');
      } catch (error) {
        console.error('Failed to start recording:', error);
        setError(error.message);
      }
    } else {
      try {
        deepgramService.stopTranscription();
        setIsRecording(false);
        console.log('Recording stopped - Now analyzing...');
        
        interimTranscriptRef.current = '';
        
        if (transcript.length > 0) {
          const fullText = transcript.join(' ');
          
          setIsAnalyzing(true);
          processingRef.current = true;
          
          backendService.processText(fullText)
            .then(result => {
              setSentiment(result.sentiment);
              if (result.keywords && result.keywords.length > 0) {
                setKeywords(result.keywords);
              }
              setHasAnalyzed(true);
            })
            .catch(error => {
              console.error('Sentiment analysis failed:', error);
              setError(`Analysis failed: ${error.message}`);
              setTimeout(() => setError(null), 5000);
            })
            .finally(() => {
              setIsAnalyzing(false);
              processingRef.current = false;
            });
        }
      } catch (error) {
        console.error('Failed to stop recording:', error);
        setError(error.message);
      }
    }
  }, [isRecording, transcript, handleTranscript, handleError]);

  return (
    <div className="App">
      <AuraVisualization
        sentiment={sentiment}
        keywords={keywords}
        hasStarted={hasAnalyzed}
      />
      
      <Controls
        isRecording={isRecording}
        onToggleRecording={toggleRecording}
        sentiment={sentiment}
        hasAnalyzed={hasAnalyzed}
      />
      
      <TranscriptDisplay transcript={transcript} />
      <KeywordsDisplay keywords={keywords} />
      
      {error && (
        <div className="error-notification">
          <span className="error-icon">⚠️</span>
          <span className="error-text">{error}</span>
        </div>
      )}
      
      {isAnalyzing && (
        <div className="analyzing-notification">
          <span className="analyzing-spinner">🔄</span>
          <span className="analyzing-text">Analyzing sentiment...</span>
        </div>
      )}
      
      <div className={`backend-status ${backendStatus}`}>
        <span className="status-dot"></span>
        <span className="status-text">
          {backendStatus === 'checking' && 'Checking backend...'}
          {backendStatus === 'connected' && 'Backend connected'}
          {backendStatus === 'disconnected' && 'Backend disconnected'}
        </span>
      </div>
    </div>
  );
}

export default App;
