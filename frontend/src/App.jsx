import React, { useState, useRef, useEffect } from 'react';
import Dashboard from './Dashboard';

export default function App() {
  const [user, setUser] = useState(null);
  const [error, setError] = useState(null);
  const [isAuthenticating, setIsAuthenticating] = useState(false);
  const videoRef = useRef(null);
  const canvasRef = useRef(null);

  // Initialize the webcam when the component mounts
  useEffect(() => {
    if (!user) {
      startCamera();
    }
  }, [user]);

  const startCamera = async () => {
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ video: true });
      if (videoRef.current) {
        videoRef.current.srcObject = stream;
      }
    } catch (err) {
      setError("Unable to access camera. Please check permissions.");
    }
  };

  const captureAndLogin = async () => {
    setError(null);
    setIsAuthenticating(true);

    try {
      // 1. Capture the image from the video feed
      const video = videoRef.current;
      const canvas = canvasRef.current;
      canvas.width = video.videoWidth;
      canvas.height = video.videoHeight;
      const ctx = canvas.getContext('2d');
      ctx.drawImage(video, 0, 0, canvas.width, canvas.height);
      
      // Convert to base64 string
      const imageData = canvas.toDataURL('image/jpeg');

      // 2. Send to backend
      const res = await fetch("http://localhost:8000/api/login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ image: imageData }),
      });

      const data = await res.json();

      // 3. Handle the response
      if (data.status === "success") {
        // Stop the camera tracks before swapping to the dashboard
        const stream = videoRef.current?.srcObject;
        if (stream) {
          stream.getTracks().forEach(track => track.stop());
        }
        setUser(data.user);
      } else {
        setError(data.message || "Face not recognized. Please try again.");
      }
    } catch (err) {
      console.error(err);
      setError("Failed to connect to the backend. Is FastAPI running?");
    } finally {
      setIsAuthenticating(false);
    }
  };

  return (
    <div className="App min-h-screen bg-gray-50 text-gray-800">
      {user ? (
        <Dashboard user={user} setUser={setUser} onLogout={() => setUser(null)} />
      ) : (
        <div className="flex flex-col items-center justify-center min-h-screen p-4">
          <div className="bg-white p-8 rounded-2xl shadow-xl w-full max-w-md text-center">
            <h2 className="text-3xl font-bold mb-2">Healio Login</h2>
            <p className="text-gray-500 mb-6">Position your face in the frame to access your dashboard.</p>
            
            {/* Camera Feed */}
            <div className="relative bg-black rounded-lg overflow-hidden mb-6 aspect-video">
              <video 
                ref={videoRef} 
                autoPlay 
                playsInline 
                muted 
                className="w-full h-full object-cover transform scale-x-[-1]" 
              />
              <canvas ref={canvasRef} className="hidden" />
            </div>

            {/* Error Message Display */}
            {error && (
              <div className="mb-4 p-3 bg-red-100 text-red-700 rounded-lg text-sm">
                {error}
              </div>
            )}

            {/* Capture Button */}
            <button 
              onClick={captureAndLogin}
              disabled={isAuthenticating}
              className={`w-full py-3 px-4 rounded-lg font-bold text-white transition-colors ${
                isAuthenticating ? 'bg-blue-300 cursor-not-allowed' : 'bg-blue-600 hover:bg-blue-700'
              }`}
            >
              {isAuthenticating ? 'Authenticating...' : 'Log In with Face ID'}
            </button>
          </div>
        </div>
      )}
    </div>
  );
}