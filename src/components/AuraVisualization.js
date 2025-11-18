import React, { useEffect, useRef } from 'react';
import Sketch from 'react-p5';
import { setupInitialMode, drawInitialMode } from './visualizations/InitialMode';
import { setupPositiveMode, drawPositiveMode } from './visualizations/PositiveMode';
import { setupNegativeMode, drawNegativeMode } from './visualizations/NegativeMode';
import { setupNeutralMode, drawNeutralMode } from './visualizations/NeutralMode';

const AuraVisualization = ({ sentiment = 0.5, keywords = [], hasStarted = false }) => {
  const sentimentRef = useRef(sentiment);
  const hasStartedRef = useRef(hasStarted);
  const currentModeRef = useRef('initial');
  
  const modeDataRef = useRef({
    initial: null,
    positive: null,
    negative: null,
    neutral: null,
    p5Instance: null
  });
  
  useEffect(() => {
    sentimentRef.current = sentiment;
  }, [sentiment]);

  useEffect(() => {
    hasStartedRef.current = hasStarted;
  }, [hasStarted]);

  const getEmotionMode = (sentiment, started) => {
    if (!started) return 'initial';
    if (sentiment > 0.6) return 'positive';
    if (sentiment < 0.4) return 'negative';
    return 'neutral';
  };

  const setup = (p5, canvasParentRef) => {
    p5.createCanvas(p5.windowWidth, p5.windowHeight).parent(canvasParentRef);
    p5.colorMode(p5.HSB, 360, 100, 100, 100);
    
    modeDataRef.current.p5Instance = p5;
    
    if (!modeDataRef.current.initial) {
      modeDataRef.current.initial = setupInitialMode(p5);
      modeDataRef.current.positive = setupPositiveMode(p5);
      modeDataRef.current.negative = setupNegativeMode(p5);
      modeDataRef.current.neutral = setupNeutralMode(p5);
    }
  };

  const draw = (p5) => {
    const currentSentiment = sentimentRef.current;
    const started = hasStartedRef.current;
    const mode = getEmotionMode(currentSentiment, started);
    
    if (currentModeRef.current !== mode) {
      currentModeRef.current = mode;
    }

    const modeData = modeDataRef.current;
    
    switch (mode) {
      case 'initial':
        if (modeData.initial) {
          drawInitialMode(p5, modeData.initial);
        }
        break;
      
      case 'positive':
        if (modeData.positive) {
          drawPositiveMode(p5, modeData.positive);
        }
        break;
      
      case 'negative':
        if (modeData.negative) {
          drawNegativeMode(p5, modeData.negative);
        }
        break;
      
      case 'neutral':
        if (modeData.neutral) {
          drawNeutralMode(p5, modeData.neutral);
        }
        break;
      
      default:
        break;
    }
  };

  const windowResized = (p5) => {
    p5.resizeCanvas(p5.windowWidth, p5.windowHeight);
  };

  return (
    <div style={{ 
      position: 'fixed', 
      top: 0, 
      left: 0, 
      width: '100vw', 
      height: '100vh',
      zIndex: 0 
    }}>
      <Sketch setup={setup} draw={draw} windowResized={windowResized} />
    </div>
  );
};

export default AuraVisualization;
