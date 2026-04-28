import cv2
import mediapipe as mp
import numpy as np
import base64

class FatigueDetector:
    def __init__(self):
        self.mp_face_mesh = mp.solutions.face_mesh
        self.face_mesh = self.mp_face_mesh.FaceMesh(
            max_num_faces=1,
            refine_landmarks=True,
            min_detection_confidence=0.5,
            min_tracking_confidence=0.5
        )
        # MediaPipe map indices for the 6 points around each eye
        self.LEFT_EYE = [33, 160, 158, 133, 153, 144]
        self.RIGHT_EYE = [362, 385, 387, 263, 373, 380]

    def calculate_ear(self, landmarks, eye_indices):
        # Vertical eyelid distances
        v1 = np.linalg.norm(landmarks[eye_indices[1]] - landmarks[eye_indices[5]])
        v2 = np.linalg.norm(landmarks[eye_indices[2]] - landmarks[eye_indices[4]])
        # Horizontal eye width
        h = np.linalg.norm(landmarks[eye_indices[0]]  - landmarks[eye_indices[3]])
        return (v1 + v2) / (2.0 * h)

    def analyze_frame(self, base64_string):
        try:
            # 1. Decode the incoming base64 data into a computer vision image array
            img_data = base64.b64decode(base64_string)
            np_arr = np.frombuffer(img_data, np.uint8)
            image = cv2.imdecode(np_arr, cv2.IMREAD_COLOR)
            
            if image is None:
                return {"status": "Error", "message": "Corrupted image data"}

            # 2. Process the image through MediaPipe
            image_rgb = cv2.cvtColor(image, cv2.COLOR_BGR2RGB)
            results = self.face_mesh.process(image_rgb)

            # 3. If a face is found, calculate the EAR
            if results.multi_face_landmarks:
                for face_landmarks in results.multi_face_landmarks:
                    h, w, _ = image.shape
                    # Extract 2D coordinates
                    coords = np.array([[lm.x * w, lm.y * h] for lm in face_landmarks.landmark])
                    
                    left_ear = self.calculate_ear(coords, self.LEFT_EYE)
                    right_ear = self.calculate_ear(coords, self.RIGHT_EYE)
                    avg_ear = (left_ear + right_ear) / 2.0
                    
                    # If EAR drops below 0.25, flag for drowsiness
                    status = "Drowsy/Sleeping Alert!" if avg_ear < 0.25 else "Driver is awake"
                    
                    return {"status": status, "eye_openness": round(avg_ear, 2)}
                    
            return {"status": "No face detected in cabin", "eye_openness": 0.0}
            
        except Exception as e:
            return {"status": "Error", "message": str(e)}