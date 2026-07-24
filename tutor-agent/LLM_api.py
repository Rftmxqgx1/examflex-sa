import time
import os
from openai import OpenAI

# API key is read from the environment. NEVER hardcode secrets in source.
# Set OPENROUTER_API_KEY (or OPENAI_API_KEY) in your .env / environment.
API_KEY = os.environ.get("OPENROUTER_API_KEY") or os.environ.get("OPENAI_API_KEY") or ""

# Create a single client
client = OpenAI(
    base_url=os.environ.get("OPENROUTER_BASE_URL", "https://openrouter.ai/api/v1"),
    api_key=API_KEY,
)

def send_request(prompt):
    """Send a single request to the API and return the result."""
    print(f"Sending request...")
    start_time = time.time()
    
    completion = client.chat.completions.create(
        extra_headers={
            "HTTP-Referer": "<YOUR_SITE_URL>",
            "X-Title": "<YOUR_SITE_NAME>",
        },
        model="meta-llama/llama-4-scout",   
        messages=[
            {
                "role": "user",
                "content": prompt
            }
        ]
    )
    
    end_time = time.time()
    elapsed_time = end_time - start_time
    
    response = completion.choices[0].message.content
    print(f"Response: {response}")
    print(f"Generation time: {elapsed_time:.2f} seconds")
    
    return response

def main():
    prompt = "What is the meaning of life?"
    
    print("Starting request...")
    overall_start_time = time.time()
    
    response = send_request(prompt)
    
    overall_end_time = time.time()
    overall_elapsed_time = overall_end_time - overall_start_time
    
    print(f"\n===== SUMMARY =====")
    print(f"Total execution time: {overall_elapsed_time:.2f} seconds")

if __name__ == "__main__":
    main()