import React, { useEffect, useState } from 'react';
import axios from 'axios';
import { CalendarCheck, XCircle, RefreshCw, CalendarX, CheckCircle2 } from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';

function fmtDate(d) {
  if (!d) return '—';
  return new Date(d).toLocaleDateString('en-IN', {
    weekday: 'short', day: 'numeric', month: 'short', year: 'numeric'
  });
}

// ── Single Registration Card ──────────────────────────────────────────────────
function RegCard({ reg, i, onCancel, onReschedule, showActions }) {
  const isCancelled = reg.status === 'cancelled';
  const isCompleted = reg.status === 'completed';

  return (
    <motion.div
      key={reg._id}
      initial={{ opacity: 0, y: 16 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, y: -8 }}
      transition={{ delay: i * 0.06, ease: 'easeOut' }}
      className="card p-5 flex flex-col sm:flex-row sm:items-start gap-5"
      style={isCancelled ? { opacity: 0.78 } : {}}
    >
      {/* Poster or icon */}
      {reg.camp?.poster ? (
        <img
          src={reg.camp.poster} alt={reg.camp.name}
          className="w-full sm:w-28 h-28 object-cover rounded-2xl flex-shrink-0"
          style={isCancelled ? { filter: 'grayscale(60%)' } : {}}
        />
      ) : (
        <div
          className="w-14 h-14 sm:w-16 sm:h-16 rounded-2xl flex items-center justify-center flex-shrink-0"
          style={{ background: isCancelled ? 'rgba(180,180,180,0.12)' : 'rgba(74,158,138,0.12)' }}
        >
          {isCancelled
            ? <CalendarX className="w-7 h-7" style={{ color: '#a49e93' }}/>
            : <CalendarCheck className="w-7 h-7" style={{ color: '#4a9e8a' }}/>
          }
        </div>
      )}

      {/* Info */}
      <div className="flex-1 min-w-0">
        <div className="flex items-start justify-between gap-3 flex-wrap">
          <div>
            <h3 className="font-bold text-base leading-snug" style={{ color: 'var(--color-dark)' }}>
              {reg.camp?.name}
            </h3>
            <p className="text-sm mt-0.5" style={{ color: 'var(--color-subtle)' }}>
              {reg.camp?.hospital?.name || 'Local Hospital'}
            </p>
          </div>

          {/* Status badge */}
          <span className="pill shrink-0" style={
            isCancelled ? { background: '#fde8e8', color: '#b91c1c', border: '1px solid #fbbebe' } :
            isCompleted ? { background: '#e5e0d6', color: '#5a5040', border: '1px solid #cdc7bc' } :
                          { background: '#d4ede6', color: '#1e6652', border: '1px solid #b5ddd2' }
          }>
            {reg.status}
          </span>
        </div>

        {/* Attending date */}
        <div
          className="mt-3 mb-3 inline-flex items-center gap-2 px-3 py-2 rounded-xl text-sm font-semibold"
          style={isCancelled
            ? { background: 'rgba(180,180,180,0.1)', color: 'var(--color-subtle)' }
            : { background: 'rgba(74,158,138,0.10)', color: '#2d7a6a' }
          }
        >
          <CalendarCheck className="w-4 h-4"/>
          Attending: <strong>{fmtDate(reg.selectedDate)}</strong>
        </div>

        {/* Camp range pills */}
        <div className="flex flex-wrap gap-2">
          <span className="pill pill-blue">
            📅 {reg.camp?.startDate?.substring(0,10)} → {reg.camp?.endDate?.substring(0,10)}
          </span>
          <span className="pill pill-blue">
            ⏰ {reg.camp?.startTime} – {reg.camp?.endTime}
          </span>
        </div>

        {/* Actions — only for confirmed registrations */}
        {showActions && !isCancelled && !isCompleted && (
          <div className="flex gap-2 mt-4 flex-wrap">
            <button
              onClick={() => onReschedule(reg.camp?._id)}
              className="flex items-center gap-1.5 px-4 py-2 rounded-xl text-xs font-bold cursor-pointer transition"
              style={{ background: '#d9e8f5', color: '#1e4a7a' }}
            >
              <RefreshCw className="w-3.5 h-3.5"/> Reschedule
            </button>
            <button
              onClick={() => onCancel(reg._id)}
              className="flex items-center gap-1.5 px-4 py-2 rounded-xl text-xs font-bold cursor-pointer transition"
              style={{ background: '#fde8e8', color: '#b91c1c' }}
            >
              <XCircle className="w-3.5 h-3.5"/> Cancel
            </button>
          </div>
        )}
      </div>
    </motion.div>
  );
}

// ── Main Page ─────────────────────────────────────────────────────────────────
export default function MyCamps() {
  const navigate = useNavigate();
  const [registrations, setRegistrations] = useState([]);
  const [loading, setLoading]             = useState(true);
  const [activeTab, setActiveTab]         = useState('confirmed'); // 'confirmed' | 'cancelled'
  const [toast, setToast]                 = useState(null);

  const showToast = (msg, type = 'success') => {
    setToast({ msg, type });
    setTimeout(() => setToast(null), 3500);
  };

  const load = async () => {
    try {
      const res = await axios.get('/api/registrations/my');
      setRegistrations(res.data.data || []);
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => { load(); }, []);

  const handleCancel = async (regId) => {
    if (!confirm('Cancel this registration? It will appear in your Cancelled tab.')) return;
    try {
      await axios.delete(`/api/registrations/${regId}`);
      showToast('Registration cancelled and moved to Cancelled tab.');
      load();
    } catch (err) {
      showToast(err.response?.data?.message || err.message, 'error');
    }
  };

  const handleReschedule = (campId) => {
    navigate(`/user/camp/${campId}`);
  };

  // Split registrations into two groups
  const confirmed  = registrations.filter(r => r.status !== 'cancelled');
  const cancelled  = registrations.filter(r => r.status === 'cancelled');
  const activeList = activeTab === 'confirmed' ? confirmed : cancelled;

  const tabs = [
    { key: 'confirmed', label: 'Confirmed', count: confirmed.length, icon: <CheckCircle2 className="w-4 h-4"/> },
    { key: 'cancelled', label: 'Cancelled', count: cancelled.length,  icon: <XCircle className="w-4 h-4"/> },
  ];

  return (
    <div className="min-h-screen px-5 py-10 sm:px-8" style={{ background: 'var(--color-bg)' }}>

      {/* Toast */}
      <AnimatePresence>
        {toast && (
          <motion.div
            initial={{ opacity: 0, y: -20 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -20 }}
            className="fixed top-20 left-1/2 -translate-x-1/2 z-[200] px-5 py-3 rounded-2xl shadow-xl text-sm font-semibold"
            style={{
              background: toast.type === 'error' ? '#fde8e8' : '#d4ede6',
              color:      toast.type === 'error' ? '#b91c1c' : '#1e6652',
              border:     `1px solid ${toast.type === 'error' ? '#fbbebe' : '#b5ddd2'}`
            }}
          >
            {toast.msg}
          </motion.div>
        )}
      </AnimatePresence>

      <div className="max-w-3xl mx-auto">

        {/* Header */}
        <div className="mb-7">
          <h1 className="section-title">My Registrations</h1>
          <p className="section-subtitle mt-1">Manage all your health camp bookings.</p>
        </div>

        {/* ── Tabs ─────────────────────────────────────────────── */}
        <div
          className="flex gap-1 p-1 rounded-2xl mb-6 w-fit"
          style={{ background: 'var(--color-muted)' }}
        >
          {tabs.map(tab => (
            <button
              key={tab.key}
              onClick={() => setActiveTab(tab.key)}
              className="flex items-center gap-2 px-5 py-2.5 rounded-xl text-sm font-bold cursor-pointer transition"
              style={activeTab === tab.key
                ? {
                    background: tab.key === 'cancelled' ? '#fde8e8' : '#4a9e8a',
                    color:      tab.key === 'cancelled' ? '#b91c1c' : '#fff',
                    boxShadow: '0 2px 8px rgba(0,0,0,0.1)'
                  }
                : { background: 'transparent', color: 'var(--color-subtle)' }
              }
            >
              {tab.icon}
              {tab.label}
              <span
                className="px-2 py-0.5 rounded-full text-xs font-extrabold"
                style={activeTab === tab.key
                  ? { background: 'rgba(255,255,255,0.25)', color: 'inherit' }
                  : { background: 'var(--color-border)', color: 'var(--color-subtle)' }
                }
              >
                {tab.count}
              </span>
            </button>
          ))}
        </div>

        {/* Loading */}
        {loading && (
          <div className="text-center py-16" style={{ color: 'var(--color-subtle)' }}>
            Loading…
          </div>
        )}

        {/* Empty state */}
        {!loading && activeList.length === 0 && (
          <div className="card p-16 text-center" style={{ color: 'var(--color-subtle)' }}>
            {activeTab === 'cancelled'
              ? <XCircle className="w-12 h-12 mx-auto mb-4 opacity-20"/>
              : <CalendarCheck className="w-12 h-12 mx-auto mb-4 opacity-20"/>
            }
            <p className="font-semibold text-lg" style={{ color: 'var(--color-dark)' }}>
              {activeTab === 'cancelled' ? 'No cancelled registrations' : 'No confirmed registrations'}
            </p>
            <p className="text-sm mt-1">
              {activeTab === 'cancelled'
                ? 'Registrations you cancel will appear here.'
                : 'Go to the dashboard to discover and register for camps near you.'
              }
            </p>
          </div>
        )}

        {/* Registration cards */}
        <AnimatePresence mode="wait">
          <motion.div
            key={activeTab}
            initial={{ opacity: 0, y: 8 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -8 }}
            transition={{ duration: 0.2 }}
            className="space-y-4"
          >
            {activeList.map((reg, i) => (
              <RegCard
                key={reg._id}
                reg={reg}
                i={i}
                onCancel={handleCancel}
                onReschedule={handleReschedule}
                showActions={activeTab === 'confirmed'}
              />
            ))}
          </motion.div>
        </AnimatePresence>

      </div>
    </div>
  );
}
