import requests

url = "http://localhost:8000/api/evaluate"
payload = {
    "messages": [
        {"role": "assistant", "content": "Tell me about your experience as a software engineer."},
        {"role": "user", "content": "I have 5 years of experience working with Python and React."}
    ],
    "job_role": "Software Engineer",
    "interview_type": "Technical"
}

try:
    response = requests.post(url, json=payload)
    print(f"Status Code: {response.status_code}")
    print(f"Response: {response.text}")
except Exception as e:
    print(f"Fetch Error: {e}")
