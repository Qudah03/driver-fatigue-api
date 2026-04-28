from fastapi import FastAPI, WebSocket
from fastapi.websockets import WebSocketDisconnect
from fastapi.responses import HTMLResponse
from src.model.fatigue import FatigueDetector
import os

app = FastAPI(title="Driver Fatigue & Distraction API")
detector = FatigueDetector()

# 1. Serve the HTML Dashboard
@app.get("/")
async def root():
    # Read the HTML file and send it to the browser
    html_path = os.path.join(os.path.dirname(__file__), "../frontend/index.html")
    with open(html_path, "r") as f:
        html_content = f.read()
    return HTMLResponse(content=html_content, status_code=200)

# 2. Handle the real-time video stream
@app.websocket("/ws/stream")
async def video_stream(websocket: WebSocket):
    await websocket.accept()
    await websocket.send_text("Connection established. Awaiting dashcam frames...")
    
    try:
        while True:
            data = await websocket.receive_text()
            analysis_result = detector.analyze_frame(data)
            await websocket.send_json(analysis_result)
            
    except WebSocketDisconnect:
        print("Browser client disconnected.")