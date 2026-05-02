import { useRef, useCallback, useState, useEffect } from 'react';
import Webcam from 'react-webcam';
import { ScanFace, Loader2, CheckCircle2 } from 'lucide-react';
import Dashboard from './Dashboard';

export default function App() {
  const webcamRef = useRef(null);
  const [isScanning, setIsScanning] = useState(true);
  
  // This is the line that went missing! It stores the logged-in user.
  const [userData, setUserData] = useState(null);

  const captureFrame = useCallback(async () => {
    if (!isScanning || !webcamRef.current) return;

    const imageSrc = webcamRef.current.getScreenshot();
    if (!imageSrc) return;

    try {
      const response = await fetch('http://127.0.0.1:8000/api/login', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ image: imageSrc })
      });
      
      const data = await response.json();

      if (data.status === 'success') {
        setIsScanning(false);
        setUserData(data.user); // This will now work perfectly!
      }
    } catch (err) {
      console.error("🚨 NETWORK ERROR - Cannot reach Python:", err);
    }
  }, [webcamRef, isScanning]);

  useEffect(() => {
    const interval = setInterval(() => {
      captureFrame();
    }, 1000);
    return () => clearInterval(interval);
  }, [captureFrame]);

  // --- SUCCESS SCREEN ---
  if (userData) {
     return (
       <Dashboard 
         user={userData} 
         onLogout={() => setUserData(null)} 
       />
     );
   }

  // --- SCANNING SCREEN ---
  return (
    <div className="min-h-screen bg-[#F7F9FC] flex flex-col items-center justify-center p-6 font-sans">
      <div className="text-center mb-8">
        <h1 className="text-4xl font-bold text-slate-800 tracking-tight flex items-center justify-center gap-3">
          DeskBuddy <ScanFace className="text-blue-500" size={36} />
        </h1>
        <p className="text-slate-500 mt-2 text-lg">Please look at the camera to sign in</p>
      </div>

      <div className="bg-white p-4 rounded-3xl shadow-xl shadow-slate-200/50 border border-slate-100 relative overflow-hidden">
        {isScanning && (
          <div className="absolute top-4 left-4 right-4 z-10 flex justify-center mt-4">
            <div className="bg-white/80 backdrop-blur-sm px-4 py-2 rounded-full shadow-sm border border-slate-200 flex items-center gap-2">
              <Loader2 className="animate-spin text-blue-500" size={18} />
              <span className="text-sm font-semibold text-slate-700">Scanning face...</span>
            </div>
          </div>
        )}

        <div className="rounded-2xl overflow-hidden bg-slate-900 border-4 border-slate-50 relative">
          <Webcam
            audio={false}
            ref={webcamRef}
            screenshotFormat="image/jpeg"
            videoConstraints={{ width: 640, height: 480, facingMode: "user" }}
            className="w-full max-w-2xl h-auto object-cover opacity-90"
          />
          <div className="absolute inset-0 border-2 border-blue-500/30 rounded-2xl pointer-events-none"></div>
          <div className="absolute top-1/2 left-0 w-full h-[1px] bg-blue-400/50 shadow-[0_0_8px_rgba(59,130,246,0.5)]"></div>
        </div>
      </div>
    </div>
  );
}