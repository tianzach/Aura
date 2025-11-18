# Aura

Real-time audio emotion visualization powered by AI.

## Overview

Aura captures your voice, transcribes it in real-time, analyzes sentiment using OpenAI, and generates dynamic visualizations that reflect your emotional state.

## Features

- **Real-time transcription** via Deepgram
- **AI sentiment analysis** via OpenAI GPT-3.5
- **Dynamic visualizations** with p5.js
  - Positive: Colorful fireworks
  - Negative: Falling ash particles
  - Neutral: Ocean waves
  - Initial: Floating particles

## Tech Stack

**Frontend:**
- React
- p5.js (react-p5)
- Deepgram SDK
- Axios

**Backend:**
- FastAPI
- OpenAI API
- Python 3.8+

## Quick Start

### Prerequisites

- Node.js 14+
- Python 3.8+
- Deepgram API Key
- OpenAI API Key

### Installation

1. Clone the repository
```bash
git clone <repository-url>
cd Aura
```

2. Frontend setup
```bash
npm install
```

3. Backend setup
```bash
cd backend
python3 -m venv venv
source venv/bin/activate  # On Windows: venv\Scripts\activate
pip install -r requirements.txt
```

### Configuration

1. Create `.env` in project root:
```
REACT_APP_DEEPGRAM_API_KEY=your_deepgram_key
REACT_APP_BACKEND_URL=http://localhost:8000
```

2. Create `backend/.env`:
```
OPENAI_API_KEY=your_openai_key
```

### Run

1. Start backend (Terminal 1):
```bash
cd backend
source venv/bin/activate
python main.py
```

2. Start frontend (Terminal 2):
```bash
npm start
```

3. Open http://localhost:3000

## Usage

1. Click "Start Recording"
2. Speak naturally
3. Click "Stop Recording"
4. Watch the visualization change based on sentiment

## API Keys

- **Deepgram**: Get at https://deepgram.com
- **OpenAI**: Get at https://platform.openai.com

## License

MIT
