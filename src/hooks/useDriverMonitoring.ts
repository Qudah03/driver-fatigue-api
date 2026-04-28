// import { useState, useEffect, useRef } from 'react';

// export function useDriverMonitoring(url: string) {
//   const [stats, setStats] = useState<any>(null);
//   const [history, setHistory] = useState<any[]>([]);
//   const socketRef = useRef<WebSocket | null>(null);

//   useEffect(() => {
//     socketRef.current = new WebSocket(url);
    
//     socketRef.current.onmessage = (event) => {
//       try {
//         const data = JSON.parse(event.data);
//         setStats(data);
//         setHistory(prev => [
//           ...prev.slice(-59), // Keep last 60 entries
//           { risk_score: data.risk_score, timestamp: new Date().toLocaleTimeString() }
//         ]);
//       } catch (e) {
//         console.log("Welcome message or non-JSON received");
//       }
//     };

//     return () => socketRef.current?.close();
//   }, [url]);

//   const sendFrame = (base64Frame: string) => {
//     if (socketRef.current?.readyState === WebSocket.OPEN) {
//       socketRef.current.send(base64Frame);
//     }
//   };

//   return { stats, history, sendFrame };
// }