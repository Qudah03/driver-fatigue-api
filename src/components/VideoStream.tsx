"use client";

import { useEffect, useRef, useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';

// Notice: NO mediapipe imports here! We are hiding them from the compiler.

export default function VideoStream({ onDataUpdate }: { onDataUpdate: (data: any) => void }) {
  const videoRef = useRef<HTMLVideoElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const [localRisk, setLocalRisk] = useState(0);
  const [localState, setLocalState] = useState("Downloading AI Model...");
  const animationRef = useRef<number>(0);

  useEffect(() => {
    let faceMesh: any;
    let cameraStream: MediaStream;

    // 1. Bypass the compiler: Inject the AI directly into the browser
    const script = document.createElement('script');
    script.src = "https://cdn.jsdelivr.net/npm/@mediapipe/face_mesh/face_mesh.js";
    script.crossOrigin = "anonymous";
    script.async = true;

    // 2. Wait for the AI to finish downloading before turning on the camera
    script.onload = () => {
      setLocalState("Initializing Camera...");
      const videoElement = videoRef.current;
      const canvasElement = canvasRef.current;
      if (!videoElement || !canvasElement) return;
      const canvasCtx = canvasElement.getContext('2d');

      // Grab the AI from the browser's global window object
      const FaceMeshGlobal = (window as any).FaceMesh;
      
      faceMesh = new FaceMeshGlobal({
        locateFile: (file: string) => `https://cdn.jsdelivr.net/npm/@mediapipe/face_mesh/${file}`
      });

      faceMesh.setOptions({
        maxNumFaces: 1,
        refineLandmarks: true,
        minDetectionConfidence: 0.5,
        minTrackingConfidence: 0.5
      });

      // 3. The AI Processing Loop
      faceMesh.onResults((results: any) => {
        if (canvasCtx) {
          canvasCtx.save();
          canvasCtx.clearRect(0, 0, canvasElement.width, canvasElement.height);
          canvasCtx.drawImage(results.image, 0, 0, canvasElement.width, canvasElement.height);
          
          if (results.multiFaceLandmarks && results.multiFaceLandmarks.length > 0) {
            const landmarks = results.multiFaceLandmarks[0];
            
            // Draw the red tracking dot on the nose!
            const nose = landmarks[1];
            canvasCtx.beginPath();
            canvasCtx.arc(nose.x * canvasElement.width, nose.y * canvasElement.height, 5, 0, 2 * Math.PI);
            canvasCtx.fillStyle = "red";
            canvasCtx.fill();

            // Mocking the EAR math for local testing
            const mockEar = 0.35 + (Math.random() * 0.05); 
            const risk = mockEar < 0.25 ? 85 : 15;
            const status = risk > 70 ? "Drowsy" : "Focused";
            
            setLocalRisk(risk);
            setLocalState(status);

            // Push data up to the Dashboard
            onDataUpdate({
              ear: mockEar,
              blink_rate: 12,
              risk_score: risk,
              state: status
            });
          } else {
            setLocalState("No Face Detected");
          }
          canvasCtx.restore();
        }
      });

      // 4. Connect WebCam Natively
      async function startCamera() {
        try {
          cameraStream = await navigator.mediaDevices.getUserMedia({ video: true });
          if (videoElement) {
            videoElement.srcObject = cameraStream;
            videoElement.onloadeddata = () => {
              videoElement.play();
              sendFramesToAI();
            };
          }
        } catch (err) {
          console.error("Camera access denied.", err);
        }
      }

      async function sendFramesToAI() {
        if (videoElement && videoElement.readyState >= 2) {
          await faceMesh.send({ image: videoElement });
        }
        animationRef.current = requestAnimationFrame(sendFramesToAI);
      }

      startCamera();
    };

    // Attach the script to the webpage
    document.body.appendChild(script);

    // Clean up if the user closes the dashboard
    return () => {
      if (animationRef.current) cancelAnimationFrame(animationRef.current);
      if (cameraStream) cameraStream.getTracks().forEach(track => track.stop());
      if (faceMesh) faceMesh.close();
      if (document.body.contains(script)) document.body.removeChild(script);
    };
  }, [onDataUpdate]);

  return (
    <div className="relative rounded-2xl overflow-hidden border-4 border-slate-800 bg-black aspect-video">
      
      <AnimatePresence>
        {localRisk > 70 && (
          <motion.div 
            initial={{ opacity: 0 }}
            animate={{ opacity: [0, 0.4, 0] }}
            transition={{ repeat: Infinity, duration: 0.5 }}
            className="absolute inset-0 z-10 border-[12px] border-red-600 pointer-events-none"
          />
        )}
      </AnimatePresence>

      <video ref={videoRef} className="hidden" playsInline autoPlay muted />
      <canvas ref={canvasRef} className="w-full h-full object-cover grayscale opacity-80" width={640} height={480} />
      
      <div className="absolute top-4 left-4 z-30 bg-black/80 px-4 py-2 rounded-full border border-white/10 backdrop-blur-sm">
        <span className={`text-xs font-bold uppercase tracking-wider ${localRisk > 70 ? 'text-red-500' : 'text-green-500'}`}>
          State: {localState}
        </span>
      </div>
    </div>
  );
}