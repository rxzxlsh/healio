import { 
  Play, Check, Clock, AlertCircle, Calendar, 
  Package, LogOut, Bell, TrendingUp 
} from 'lucide-react';

export default function Dashboard({ user, onLogout }) {
  const inventory = user.inventory || {};

  const lowStock = Object.values(inventory).filter(
    (item) => item.current / item.max < 0.25
  );

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-50 to-slate-100 p-6 font-sans text-slate-900">
      
      {/* Header */}
      <div className="max-w-7xl mx-auto flex justify-between items-center mb-6">
        <div>
          <h1 className="text-xl font-black tracking-tight text-slate-800">
            MediBuddy
          </h1>
          <p className="text-sm text-slate-500">
            Good morning, {user.name || "User"}
          </p>
        </div>

        <button 
          onClick={onLogout} 
          className="flex items-center gap-2 text-slate-500 hover:text-red-500 transition"
        >
          <LogOut size={18} /> Exit
        </button>
      </div>

      {/* Alerts */}
      {(lowStock.length > 0) && (
        <div className="max-w-7xl mx-auto mb-6 bg-red-50 border border-red-200 text-red-700 p-4 rounded-xl flex items-center gap-3">
          <AlertCircle size={18} />
          <span className="text-sm font-semibold">
            {lowStock.length} medication(s) running low
          </span>
        </div>
      )}

      <div className="max-w-7xl mx-auto grid grid-cols-12 gap-6">

        {/* LEFT */}
        <div className="col-span-12 lg:col-span-4 space-y-6">

          {/* Voice */}
          <Card title="Voice Assistant">
            <button className="w-full flex items-center justify-between bg-blue-600 text-white p-4 rounded-xl hover:bg-blue-700 transition shadow">
              <span className="font-bold">Announce Schedule</span>
              <Play size={20} />
            </button>

            <div className="mt-4 text-sm text-slate-600 italic">
              "You have 3 medications scheduled today. Next dose at 8:00 AM."
            </div>
          </Card>

          {/* Schedule */}
          <Card title="Today's Timeline">
            <div className="space-y-4">
              <ScheduleItem time="6:00 AM" dose="Metoprolol" status="done" />
              <ScheduleItem time="8:00 AM" dose="Metformin" status="now" />
              <ScheduleItem time="12:00 PM" dose="Aspirin" status="pending" />
            </div>
          </Card>

          {/* Quick Actions */}
          <Card title="Quick Actions">
            <div className="grid grid-cols-2 gap-3">
              <QuickAction icon={Bell} label="Remind" />
              <QuickAction icon={Package} label="Refill" />
              <QuickAction icon={Calendar} label="History" />
              <QuickAction icon={TrendingUp} label="Stats" />
            </div>
          </Card>

        </div>

        {/* RIGHT */}
        <div className="col-span-12 lg:col-span-8 space-y-6">

          {/* Inventory */}
          <Card title="Medication Stock">
            <div className="space-y-4">
              {Object.entries(inventory).map(([name, data]) => {
                const percent = (data.current / data.max) * 100;

                return (
                  <div key={name}>
                    <div className="flex justify-between text-sm mb-1">
                      <span className="font-semibold">{name}</span>
                      <span>{data.current}/{data.max}</span>
                    </div>

                    <div className="w-full bg-slate-200 rounded-full h-2">
                      <div
                        className={`h-2 rounded-full ${
                          percent < 25 ? 'bg-red-500' :
                          percent < 50 ? 'bg-yellow-500' :
                          'bg-green-500'
                        }`}
                        style={{ width: `${percent}%` }}
                      />
                    </div>
                  </div>
                );
              })}
            </div>
          </Card>

          {/* Stats */}
          <div className="grid grid-cols-3 gap-6">
            <StatBox label="Adherence" value="94%" />
            <StatBox label="On Time" value="28" />
            <StatBox label="Missed" value="2" alert />
          </div>

        </div>

      </div>
    </div>
  );
}

/* COMPONENTS */

function Card({ title, children }) {
  return (
    <div className="bg-white rounded-2xl p-6 shadow-sm border border-slate-100">
      <h3 className="text-xs font-black uppercase tracking-widest text-slate-400 mb-4">
        {title}
      </h3>
      {children}
    </div>
  );
}

function ScheduleItem({ time, dose, status }) {
  const isNow = status === 'now';
  const isDone = status === 'done';

  return (
    <div className={`flex items-center gap-4 p-3 rounded-xl border ${
      isNow ? 'bg-blue-50 border-blue-200' : 'bg-white'
    }`}>
      <span className="text-xs font-bold w-16 text-slate-500">{time}</span>

      <div className="flex-1">
        <p className={`font-semibold ${
          isDone ? 'line-through text-slate-400' : ''
        }`}>
          {dose}
        </p>
      </div>

      {isNow ? (
        <span className="text-xs bg-blue-500 text-white px-2 py-1 rounded-full">
          Now
        </span>
      ) : isDone ? (
        <Check size={16} className="text-green-500" />
      ) : (
        <Clock size={16} className="text-slate-300" />
      )}
    </div>
  );
}

function StatBox({ label, value, alert }) {
  return (
    <div className="bg-white rounded-2xl p-6 text-center shadow-sm border">
      <p className="text-xs uppercase text-slate-400 mb-1">{label}</p>
      <p className={`text-3xl font-bold ${
        alert ? 'text-red-500' : 'text-slate-800'
      }`}>
        {value}
      </p>
    </div>
  );
}

function QuickAction({ icon: Icon, label }) {
  return (
    <button className="flex flex-col items-center justify-center bg-slate-50 hover:bg-slate-100 p-4 rounded-xl transition">
      <Icon size={20} className="mb-2 text-slate-600" />
      <span className="text-xs font-semibold">{label}</span>
    </button>
  );
}