from fastapi import FastAPI, WebSocket
from fastapi.websockets import WebSocketDisconnect
from src.model.fatigue import FatigueDetector

app = FastAPI(title="Driver Fatigue & Distraction API")
detector = FatigueDetector() # Spin up the AI model

@app.get("/")
async def root():
    return {"status": "online", "message": "API is running. Connect via /ws/stream."}

@app.websocket("/ws/stream")
async def video_stream(websocket: WebSocket):
    await websocket.accept()
    await websocket.send_text("Connection established. Awaiting dashcam frames...")
    
    try:
        while True:
            # 1. Receive the simulated frame data
            data = await websocket.receive_text()
            
            # 2. Pass it to our ML model (currently returning placeholder data)
            analysis_result = detector.analyze_frame(data)
            
            # 3. Send the AI's verdict back to the dashcam
            await websocket.send_json(analysis_result)
            
    except WebSocketDisconnect:
        print("Dashcam client disconnected.")