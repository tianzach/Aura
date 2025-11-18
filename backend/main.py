from fastapi import FastAPI, HTTPException
from fastapi.middleware.cors import CORSMiddleware
from pydantic import BaseModel
from typing import List, Optional
import os
from dotenv import load_dotenv
import openai
import json

load_dotenv(override=True)

app = FastAPI(title="Aura Backend API", version="1.0.0")

app.add_middleware(
    CORSMiddleware,
    allow_origins=[
        "http://localhost:3000",
        "http://127.0.0.1:3000",
        "http://localhost:3001",
    ],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

openai.api_key = os.getenv("OPENAI_API_KEY")

class ProcessTextRequest(BaseModel):
    text: str

class ProcessTextResponse(BaseModel):
    sentiment: float
    keywords: List[str]
    emotion: Optional[str] = None

@app.get("/")
async def root():
    return {
        "status": "healthy",
        "service": "Aura Backend API",
        "version": "1.0.0"
    }

@app.post("/process_text", response_model=ProcessTextResponse)
async def process_text(request: ProcessTextRequest):
    if not request.text or len(request.text.strip()) == 0:
        raise HTTPException(status_code=400, detail="Text content cannot be empty")
    
    if not openai.api_key:
        raise HTTPException(status_code=500, detail="OpenAI API Key not configured")
    
    try:
        system_prompt = """You are a sentiment analysis expert. Analyze the user's text and return results in JSON format.

Return format:
{
  "sentiment": 0.85,
  "keywords": ["keyword1", "keyword2", "keyword3"],
  "emotion": "happy"
}

Rules:
1. sentiment must be a number between 0.0-1.0 (0=negative, 0.5=neutral, 1.0=positive)
2. keywords: extract 3-5 most important words or phrases
3. emotion: primary emotion in one word
4. Return only JSON"""

        user_prompt = f"Analyze the sentiment of: {request.text}"
        
        response = openai.chat.completions.create(
            model="gpt-3.5-turbo",
            messages=[
                {"role": "system", "content": system_prompt},
                {"role": "user", "content": user_prompt}
            ],
            temperature=0.3,
            response_format={"type": "json_object"}
        )
        
        result = json.loads(response.choices[0].message.content)
        
        sentiment = float(result.get("sentiment", 0.5))
        sentiment = max(0.0, min(1.0, sentiment))
        
        keywords = result.get("keywords", [])
        if not isinstance(keywords, list):
            keywords = []
        keywords = keywords[:5]
        
        emotion = result.get("emotion", "neutral")
        
        return ProcessTextResponse(
            sentiment=sentiment,
            keywords=keywords,
            emotion=emotion
        )
        
    except json.JSONDecodeError:
        raise HTTPException(status_code=500, detail="AI response format error")
    except openai.OpenAIError as e:
        raise HTTPException(status_code=500, detail=f"OpenAI API error: {str(e)}")
    except Exception as e:
        raise HTTPException(status_code=500, detail=f"Processing error: {str(e)}")

@app.get("/health")
async def health_check():
    return {
        "status": "healthy",
        "openai_configured": bool(openai.api_key)
    }

if __name__ == "__main__":
    import uvicorn
    uvicorn.run("main:app", host="0.0.0.0", port=8000, reload=True)
