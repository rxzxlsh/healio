import React, { useState, useEffect } from 'react';
import { AreaChart, Area, XAxis, YAxis, Tooltip, ResponsiveContainer, CartesianGrid } from 'recharts';
import { 
  HeartPulse, AlertCircle, Clock, FileText, 
  Activity, Thermometer, Droplets, ChevronRight, LogOut,
  Wind, ScanHeart, Plus, X, FileDown, CheckCircle2
} from 'lucide-react';

// --- HELPER COMPONENTS ---

function VitalsCard({ title, value, unit, icon: Icon, colorClass, trend, isActive, onClick }) {
  return (
    <div 
      onClick={onClick}
      className={`p-4 rounded-3xl shadow-sm border cursor-pointer transition-all duration-200 flex flex-col justify-between h-full ${
        isActive 
          ? 'bg-white border-gray-300 ring-4 ring-gray-100 scale-[1.02] shadow-md' 
          : 'bg-white border-gray-100 hover:border-gray-200 hover:bg-gray-50'
      }`}
    >
      <div className="flex justify-between items-start mb-2">
        <div className={`p-2.5 rounded-xl ${colorClass}`}>
          <Icon size={20} strokeWidth={2.5} />
        </div>
        <p className={`text-xs font-bold ${trend.includes('+') ? 'text-rose-500' : 'text-emerald-500'}`}>
          {trend}
        </p>
      </div>
      <div>
        <h3 className="text-2xl font-bold text-gray-800 tracking-tight">
          {value} <span className="text-xs font-normal text-gray-400">{unit}</span>
        </h3>
        <p className="text-gray-400 font-semibold text-[11px] uppercase tracking-wider mt-0.5">{title}</p>
      </div>
    </div>
  );
}

function SectionHeader({ title, icon: Icon }) {
  return (
    <div className="flex items-center gap-2 mb-4">
      <div className="p-2 bg-gray-100 text-gray-600 rounded-lg">
        <Icon size={18} />
      </div>
      <h2 className="text-xl font-bold text-gray-800">{title}</h2>
    </div>
  );
}

// --- MAIN DASHBOARD ---

export default function Dashboard({ user, setUser, onLogout }) {
  const [showMissedDetails, setShowMissedDetails] = useState(false);
  const [showPdf, setShowPdf] = useState(false);
  
  // Interactive States
  const [activeMetric, setActiveMetric] = useState('hr');
  const [newSymptom, setNewSymptom] = useState('');
  const [localSymptoms, setLocalSymptoms] = useState([]);
  const [localSchedule, setLocalSchedule] = useState([]);

  // Setup local data when user loads
  useEffect(() => {
    if (user) {
      setLocalSymptoms(user.symptoms || [
        { date: "Today, 10:00 AM", issue: "Mild Dizziness", severity: "Low" }
      ]);
      setLocalSchedule(user.schedule || []);
    }
  }, [user]);

  // ✅ Live Database Polling 
  useEffect(() => {
    if (!user || !user._id) return;
    const interval = setInterval(async () => {
      try {
        const res = await fetch(`http://localhost:8000/api/user/${user._id}`);
        const updatedUser = await res.json();
        if (updatedUser && !updatedUser.error && !updatedUser.detail) {
          // We only update the core user data here to prevent wiping out our local unsaved UI toggles
          setUser(prev => ({ ...prev, stats: updatedUser.stats })); 
        }
      } catch (err) {
        console.error("Failed to fetch live updates:", err);
      }
    }, 5000);
    return () => clearInterval(interval);
  }, [user, setUser]);

  // --- MOCK CHART DATA ---
  const healthData = [
    { day: 'Mon', hr: 74, bp: 130, temp: 98.6, resp: 16, circ: 98 },
    { day: 'Tue', hr: 72, bp: 128, temp: 98.4, resp: 16, circ: 99 },
    { day: 'Wed', hr: 75, bp: 125, temp: 98.6, resp: 17, circ: 98 },
    { day: 'Thu', hr: 71, bp: 120, temp: 98.2, resp: 15, circ: 99 },
    { day: 'Fri', hr: 73, bp: 122, temp: 98.5, resp: 16, circ: 97 },
    { day: 'Sat', hr: 70, bp: 118, temp: 98.6, resp: 15, circ: 99 },
    { day: 'Today', hr: 72, bp: 118, temp: 98.6, resp: 16, circ: 99 },
  ];

  const metricsConfig = {
    hr: { label: 'Heart Rate', color: '#f43f5e', gradient: 'url(#colorHr)' },
    bp: { label: 'Blood Pressure (Sys)', color: '#3b82f6', gradient: 'url(#colorBp)' },
    temp: { label: 'Body Temperature', color: '#f97316', gradient: 'url(#colorTemp)' },
    resp: { label: 'Respiration Rate', color: '#06b6d4', gradient: 'url(#colorResp)' },
    circ: { label: 'Circulation (SpO2)', color: '#8b5cf6', gradient: 'url(#colorCirc)' },
  };

  // --- UI ACTIONS ---
  const handleAddSymptom = (e) => {
    e.preventDefault();
    if (!newSymptom.trim()) return;
    const added = {
      date: "Just Now",
      issue: newSymptom,
      severity: "Medium" // Defaulting for the demo
    };
    setLocalSymptoms([added, ...localSymptoms]);
    setNewSymptom('');
  };

  const toggleMedication = (index) => {
    const updated = [...localSchedule];
    if (updated[index].status === 'pending' || updated[index].status === 'now') {
      updated[index].status = 'done';
    } else {
      updated[index].status = 'pending';
    }
    setLocalSchedule(updated);
  };

  return (
    <div className="min-h-screen bg-[#F2F2F7] pb-12 font-sans selection:bg-blue-200">
      
      {/* 1. TOP NAV */}
      <header className="bg-white px-8 py-6 rounded-b-[2.5rem] shadow-sm mb-8 sticky top-0 z-40">
        <div className="max-w-7xl mx-auto flex justify-between items-center">
          <div className="flex items-center gap-5">
            <div className="h-14 w-14 bg-gradient-to-tr from-indigo-500 to-purple-400 rounded-full flex items-center justify-center shadow-md text-white font-bold text-xl">
              {user.name.charAt(0)}
            </div>
            <div>
              <div className="flex items-center gap-3">
                <h1 className="text-2xl font-bold text-gray-900">{user.name}</h1>
                <span className="bg-blue-100 text-blue-700 text-xs font-bold px-2 py-1 rounded-md uppercase tracking-wide">
                  Patient File
                </span>
              </div>
              <p className="text-gray-500 text-sm font-medium mt-1">
                Blood Type: O+ • ID: {user._id?.substring(0, 8).toUpperCase() || 'UNKNOWN'}
              </p>
            </div>
          </div>
          <button onClick={onLogout} className="flex items-center gap-2 p-3 bg-gray-50 hover:bg-gray-100 text-gray-600 rounded-xl transition-colors font-semibold text-sm">
            <LogOut size={18} /> Exit File
          </button>
        </div>
      </header>

      <div className="max-w-7xl mx-auto px-8 grid grid-cols-1 lg:grid-cols-12 gap-8">
        
        {/* LEFT COLUMN: Vitals & Main Data */}
        <div className="lg:col-span-8 space-y-8">
          
          {/* INTERACTIVE Vitals Grid (Now 5 items) */}
          <div className="grid grid-cols-2 md:grid-cols-5 gap-3">
            <VitalsCard title="Heart Rate" value="72" unit="bpm" icon={HeartPulse} colorClass="bg-rose-100 text-rose-600" trend="-2" isActive={activeMetric === 'hr'} onClick={() => setActiveMetric('hr')} />
            <VitalsCard title="Blood Pressure" value="118/75" unit="mmHg" icon={Activity} colorClass="bg-blue-100 text-blue-600" trend="-4" isActive={activeMetric === 'bp'} onClick={() => setActiveMetric('bp')} />
            <VitalsCard title="Temperature" value="98.6" unit="°F" icon={Thermometer} colorClass="bg-orange-100 text-orange-600" trend="0" isActive={activeMetric === 'temp'} onClick={() => setActiveMetric('temp')} />
            <VitalsCard title="Respiration" value="16" unit="bpm" icon={Wind} colorClass="bg-cyan-100 text-cyan-600" trend="-1" isActive={activeMetric === 'resp'} onClick={() => setActiveMetric('resp')} />
            <VitalsCard title="Circulation" value="99" unit="%" icon={ScanHeart} colorClass="bg-purple-100 text-purple-600" trend="+1" isActive={activeMetric === 'circ'} onClick={() => setActiveMetric('circ')} />
          </div>

          {/* DYNAMIC Health Trend Chart */}
          <section className="bg-white p-6 rounded-[2rem] shadow-sm border border-gray-100">
            <div className="flex justify-between items-center mb-4">
              <SectionHeader title={`${metricsConfig[activeMetric].label} Trend`} icon={Activity} />
              <span className="text-xs font-bold text-gray-400 uppercase tracking-wider bg-gray-100 px-3 py-1 rounded-lg">Last 7 Days</span>
            </div>
            <div className="h-72 w-full mt-4">
              <ResponsiveContainer width="100%" height="100%">
                <AreaChart data={healthData} margin={{ top: 10, right: 10, left: -20, bottom: 0 }}>
                  <defs>
                    <linearGradient id="colorHr" x1="0" y1="0" x2="0" y2="1"><stop offset="5%" stopColor="#f43f5e" stopOpacity={0.3}/><stop offset="95%" stopColor="#f43f5e" stopOpacity={0}/></linearGradient>
                    <linearGradient id="colorBp" x1="0" y1="0" x2="0" y2="1"><stop offset="5%" stopColor="#3b82f6" stopOpacity={0.3}/><stop offset="95%" stopColor="#3b82f6" stopOpacity={0}/></linearGradient>
                    <linearGradient id="colorTemp" x1="0" y1="0" x2="0" y2="1"><stop offset="5%" stopColor="#f97316" stopOpacity={0.3}/><stop offset="95%" stopColor="#f97316" stopOpacity={0}/></linearGradient>
                    <linearGradient id="colorResp" x1="0" y1="0" x2="0" y2="1"><stop offset="5%" stopColor="#06b6d4" stopOpacity={0.3}/><stop offset="95%" stopColor="#06b6d4" stopOpacity={0}/></linearGradient>
                    <linearGradient id="colorCirc" x1="0" y1="0" x2="0" y2="1"><stop offset="5%" stopColor="#8b5cf6" stopOpacity={0.3}/><stop offset="95%" stopColor="#8b5cf6" stopOpacity={0}/></linearGradient>
                  </defs>
                  <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#f3f4f6" />
                  <XAxis dataKey="day" axisLine={false} tickLine={false} tick={{ fill: '#9ca3af', fontSize: 12 }} dy={10} />
                  <YAxis domain={['auto', 'auto']} axisLine={false} tickLine={false} tick={{ fill: '#9ca3af', fontSize: 12 }} />
                  <Tooltip contentStyle={{ borderRadius: '16px', border: 'none', boxShadow: '0 4px 20px rgba(0,0,0,0.08)' }} />
                  <Area type="monotone" dataKey={activeMetric} stroke={metricsConfig[activeMetric].color} strokeWidth={4} fillOpacity={1} fill={metricsConfig[activeMetric].gradient} />
                </AreaChart>
              </ResponsiveContainer>
            </div>
          </section>

          {/* INTERACTIVE Schedule */}
          <section className="bg-white p-6 rounded-[2rem] shadow-sm border border-gray-100">
            <SectionHeader title="Current Medications (Today)" icon={Clock} />
            <div className="mt-4 space-y-3">
              {localSchedule.map((item, i) => {
                const isDone = item.status === 'done';
                return (
                  <div key={i} className={`flex items-center justify-between p-4 rounded-2xl border transition-colors ${isDone ? 'bg-emerald-50 border-emerald-100 opacity-75' : 'bg-gray-50 border-gray-100'}`}>
                    <div className="flex items-center gap-4">
                      <div className={`w-20 text-center font-bold ${isDone ? 'text-emerald-700' : 'text-gray-800'}`}>{item.time}</div>
                      <div className="h-10 w-px bg-gray-200"></div>
                      <div>
                        <h4 className={`font-bold ${isDone ? 'text-emerald-900 line-through' : 'text-gray-900'}`}>{item.dose}</h4>
                      </div>
                    </div>
                    
                    {/* Toggle Button */}
                    <button 
                      onClick={() => toggleMedication(i)}
                      className={`flex items-center gap-2 px-4 py-2 rounded-xl text-sm font-bold uppercase tracking-wider transition-all ${
                        isDone 
                          ? 'bg-emerald-200 text-emerald-800 hover:bg-emerald-300' 
                          : 'bg-white border border-gray-200 text-gray-600 hover:bg-gray-100 hover:border-gray-300 shadow-sm'
                      }`}
                    >
                      {isDone ? <CheckCircle2 size={16} /> : <div className="w-4 h-4 rounded-full border-2 border-gray-400"></div>}
                      {isDone ? 'Completed' : 'Mark Done'}
                    </button>
                  </div>
                );
              })}
            </div>
          </section>
        </div>

        {/* RIGHT COLUMN: Alerts, Symptoms, Records */}
        <div className="lg:col-span-4 space-y-6">
          
          {/* Missed Doses Alert */}
          <div onClick={() => setShowMissedDetails(!showMissedDetails)} className={`p-6 rounded-[2rem] cursor-pointer transition-all border ${user.stats?.missed > 0 ? 'bg-rose-50 border-rose-100 hover:bg-rose-100' : 'bg-emerald-50 border-emerald-100'}`}>
            <div className="flex justify-between items-center">
              <div className="flex items-center gap-3">
                <div className={`p-2 rounded-full text-white ${user.stats?.missed > 0 ? 'bg-rose-500' : 'bg-emerald-500'}`}>
                  {user.stats?.missed > 0 ? <AlertCircle size={24} /> : <HeartPulse size={24} />}
                </div>
                <div>
                  <h3 className={`font-bold text-lg ${user.stats?.missed > 0 ? 'text-rose-900' : 'text-emerald-900'}`}>
                    {user.stats?.missed || 0} Missed Doses
                  </h3>
                </div>
              </div>
              <ChevronRight size={20} className={user.stats?.missed > 0 ? 'text-rose-400' : 'text-emerald-400'} />
            </div>
            {showMissedDetails && user.stats?.missed > 0 && (
              <div className="mt-4 pt-4 border-t border-rose-200 space-y-2">
                <div className="text-sm bg-white p-3 rounded-xl text-rose-800 shadow-sm">
                  <span className="font-bold">Yesterday:</span> Lipitor (Cholesterol)
                </div>
              </div>
            )}
          </div>

          {/* INTERACTIVE Symptoms Tracker */}
          <section className="bg-white p-6 rounded-[2rem] shadow-sm border border-gray-100">
            <SectionHeader title="Reported Symptoms" icon={Droplets} />
            
            {/* Add Symptom Form */}
            <form onSubmit={handleAddSymptom} className="flex gap-2 mb-4 mt-2">
              <input 
                type="text" 
                value={newSymptom}
                onChange={(e) => setNewSymptom(e.target.value)}
                placeholder="Log new symptom..." 
                className="flex-1 bg-gray-50 border border-gray-200 rounded-xl px-4 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
              />
              <button type="submit" className="bg-blue-600 text-white p-2.5 rounded-xl hover:bg-blue-700 transition-colors">
                <Plus size={18} strokeWidth={3} />
              </button>
            </form>

            <div className="space-y-3 max-h-60 overflow-y-auto pr-1">
              {localSymptoms.map((sym, i) => (
                <div key={i} className="p-3 bg-gray-50 rounded-xl border border-gray-100">
                  <div className="flex justify-between items-start mb-1">
                    <span className="font-bold text-gray-800 text-sm">{sym.issue}</span>
                    <span className="text-[10px] uppercase font-bold px-2 py-0.5 rounded-md bg-amber-100 text-amber-700">
                      {sym.severity}
                    </span>
                  </div>
                  <p className="text-xs text-gray-400 font-medium">{sym.date}</p>
                </div>
              ))}
            </div>
          </section>

          {/* Past Medical Records with PDF Trigger */}
          <section className="bg-white p-6 rounded-[2rem] shadow-sm border border-gray-100">
            <SectionHeader title="Medical Record" icon={FileText} />
            <div className="space-y-4 mt-4">
              <div className="flex gap-4"><div className="w-1.5 rounded-full bg-indigo-400"></div><div><p className="text-xs text-gray-400 font-bold uppercase tracking-wider">Diagnosis • 2021</p><p className="font-medium text-gray-800 text-sm mt-0.5">Hypertension</p></div></div>
              <div className="flex gap-4"><div className="w-1.5 rounded-full bg-rose-400"></div><div><p className="text-xs text-gray-400 font-bold uppercase tracking-wider">Allergy • Childhood</p><p className="font-medium text-gray-800 text-sm mt-0.5">Penicillin</p></div></div>
            </div>
            <button 
              onClick={() => setShowPdf(true)}
              className="w-full mt-6 py-3 bg-indigo-50 hover:bg-indigo-100 text-indigo-700 rounded-xl text-sm font-bold transition-colors flex items-center justify-center gap-2"
            >
              <FileDown size={18} /> View Full PDF Record
            </button>
          </section>

        </div>
      </div>

      {/* --- FAKE PDF MODAL --- */}
      {showPdf && (
        <div className="fixed inset-0 bg-gray-900/60 backdrop-blur-sm z-50 flex items-center justify-center p-4 sm:p-8">
          <div className="bg-[#525659] w-full max-w-4xl h-full max-h-[90vh] rounded-2xl shadow-2xl flex flex-col overflow-hidden animate-in fade-in zoom-in-95 duration-200">
            {/* PDF Toolbar */}
            <div className="bg-[#323639] px-4 py-3 flex justify-between items-center shadow-md z-10">
              <div className="text-white font-medium text-sm flex items-center gap-2">
                <FileText size={16} /> Patient_Record_{user.name.replace(' ', '_')}.pdf
              </div>
              <button onClick={() => setShowPdf(false)} className="p-1.5 text-gray-300 hover:text-white hover:bg-white/10 rounded-lg transition-colors">
                <X size={20} />
              </button>
            </div>
            
            {/* PDF Content Area */}
            <div className="flex-1 overflow-y-auto p-4 sm:p-8 flex justify-center">
              {/* Fake "Page" */}
              <div className="bg-white w-full max-w-2xl min-h-full p-10 sm:p-16 shadow-lg">
                <div className="border-b-2 border-gray-800 pb-6 mb-8 flex justify-between items-end">
                  <div>
                    <h1 className="text-3xl font-serif font-bold text-gray-900">Carebase Clinic</h1>
                    <p className="text-sm text-gray-500 mt-1">123 Healthway Dr, Medical District</p>
                  </div>
                  <div className="text-right text-sm font-medium text-gray-600">
                    <p>Date: {new Date().toLocaleDateString()}</p>
                    <p>Doc Ref: #CB-9942</p>
                  </div>
                </div>
                
                <h2 className="text-xl font-bold bg-gray-100 p-2 mb-4">Patient Demographics</h2>
                <div className="grid grid-cols-2 gap-4 text-sm mb-8">
                  <p><span className="font-bold">Name:</span> {user.name}</p>
                  <p><span className="font-bold">DOB:</span> 04/12/1952</p>
                  <p><span className="font-bold">Blood Type:</span> O+</p>
                  <p><span className="font-bold">Sex:</span> F</p>
                </div>

                <h2 className="text-xl font-bold bg-gray-100 p-2 mb-4">Clinical History</h2>
                <p className="text-sm leading-relaxed mb-4">
                  Patient presents with a history of essential hypertension managed primarily with Lisinopril. Recent vitals indicate blood pressure is stabilizing within normal parameters. Patient denies recent chest pain, shortness of breath, or palpitations. 
                </p>
                
                <ul className="list-disc pl-5 text-sm space-y-2 mb-8">
                  <li>Diagnosed with Hypertension (2021).</li>
                  <li>Mild osteoarthritis reported in bilateral knees.</li>
                  <li>No surgical history reported.</li>
                </ul>

                <h2 className="text-xl font-bold bg-gray-100 p-2 mb-4">Current Prescriptions</h2>
                <table className="w-full text-sm text-left mb-8">
                  <thead className="border-b">
                    <tr><th className="pb-2">Medication</th><th className="pb-2">Dosage</th><th className="pb-2">Frequency</th></tr>
                  </thead>
                  <tbody>
                    <tr className="border-b border-gray-100"><td className="py-2">Lisinopril</td><td>10mg</td><td>Once daily</td></tr>
                    <tr className="border-b border-gray-100"><td className="py-2">Melatonin</td><td>5mg</td><td>Nightly, PRN</td></tr>
                  </tbody>
                </table>
                
                <div className="mt-16 pt-8 border-t border-gray-200 text-center text-xs text-gray-400">
                  CONFIDENTIAL MEDICAL RECORD - AUTHORIZED PERSONNEL ONLY
                </div>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}