import asyncio
import time
import logging
from collections import deque
from functools import wraps
from groq import RateLimitError
from app.prompt import build_prompt

# Configure logging for rate limit monitoring
logging.basicConfig(level=logging.INFO)
logger = logging.getLogger("GroqGovernor")

class RateLimiter:
    """
    A rolling-window rate limiter to enforce 20 RPM for the Groq Free Tier.
    """
    def __init__(self, max_requests, period=60):
        self.max_requests = max_requests
        self.period = period
        self.requests = deque()
        self.lock = asyncio.Lock()

    async def wait_for_slot(self):
        async with self.lock:
            now = time.time()
            # Remove timestamps outside the current window
            while self.requests and self.requests[0] <= now - self.period:
                self.requests.popleft()
            
            if len(self.requests) >= self.max_requests:
                sleep_time = self.requests[0] + self.period - now
                if sleep_time > 0:
                    logger.info(f"Groq Rate Limit window full. Throttling for {sleep_time:.2f}s")
                    await asyncio.sleep(sleep_time)
                return await self.wait_for_slot()
            
            self.requests.append(time.time())

# Initialize the global governor for 20 RPM
governor = RateLimiter(max_requests=20, period=60)

def with_backoff(retries=5):
    """Exponential backoff decorator for handling 429 RateLimitErrors."""
    def decorator(func):
        @wraps(func)
        async def wrapper(*args, **kwargs):
            for i in range(retries):
                try:
                    return await func(*args, **kwargs)
                except RateLimitError:
                    wait = (2 ** i) + 1
                    logger.warning(f"Groq 429 Error: Backing off for {wait}s...")
                    await asyncio.sleep(wait)
                except Exception as e:
                    logger.error(f"Inference Failure: {str(e)}")
                    raise e
            return "The advisor is currently busy. Please try again in a moment."
        return wrapper
    return decorator

@with_backoff(retries=5)
async def ask_model(llm_config, language, disease_name, context, question):
    """
    Sends the request to Groq Cloud while respecting RPM limits.
    Handles Tamil/English code-switching natively.
    """
    await governor.wait_for_slot()
    
    client = llm_config["client"]
    model_name = llm_config["model_name"]
    
    # Construct the expert-persona prompt
    prompt = build_prompt(language, disease_name, context, question)
    
    # Non-blocking API call
    completion = client.chat.completions.create(
        model=model_name,
        messages=[
            {
                "role": "system", 
                "content": "You are a professional agricultural advisor. Respond accurately in English or Tamil Unicode. Do not mention that you are an AI or using a database."
            },
            {"role": "user", "content": prompt}
        ],
        temperature=0.6, # Balanced for technical accuracy
        max_tokens=800,
        top_p=1,
        stream=False
    )

    return completion.choices[0].message.content.strip()