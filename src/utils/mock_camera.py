import asyncio
import websockets
import cv2
import base64
import urllib.request
import os

async def stream_video():
    uri = "ws://localhost:8000/ws/stream"
    image_path = "test_face.jpg"
    
    # 1. Fetch a real test image from the internet if we don't have one
    if not os.path.exists(image_path):
        print("Fetching sample face image from the web...")
        # Using a standard OpenCV sample face image
        url = "https://raw.githubusercontent.com/opencv/opencv/master/samples/data/lena.jpg"
        urllib.request.urlretrieve(url, image_path)
    
    try:
        async with websockets.connect(uri) as websocket:
            welcome = await websocket.recv()
            print(f"Server says: {welcome}\n")
            
            # 2. Read the REAL image instead of a black square
            frame = cv2.imread(image_path)
            
            # 3. Compress to JPEG and encode to base64
            _, buffer = cv2.imencode('.jpg', frame)
            encoded_frame = base64.b64encode(buffer).decode('utf-8')
            
            print("Dashcam online. Streaming REAL face data...\n")
            for i in range(1, 6):
                await websocket.send(encoded_frame)
                
                response = await websocket.recv()
                print(f"Frame {i} Server Alert: {response}")
                
                await asyncio.sleep(1)
                
    except websockets.exceptions.ConnectionClosed:
        print("Connection to server lost.")

asyncio.run(stream_video())