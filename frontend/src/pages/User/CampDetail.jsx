import React, { useEffect, useState } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import axios from 'axios';
import {
  CalendarDays, Clock, Building2, Stethoscope, MapPin,
  ChevronLeft, CheckCircle2, XCircle, RefreshCw, ArrowRight
} from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';

// ── Helpers ───────────────────────────────────────────────────────────────────
function generateDateRange(startDate, endDate) {
  const dates = [];
  const cur = new Date(startDate);
  const end = new Date(endDate);
  cur.setHours(0, 0, 0, 0);
  end.setHours(0, 0, 0, 0);
  while (cur <= end) {
    dates.push(cur.toISOString().split('T')[0]);
    cur.setDate(cur.getDate() + 1);
  }
  return dates;
}

function fmtDate(d) {
  if (!d) return '';
  return new Date(d).toLocaleDateString('en-IN', { weekday: 'short', day: 'numeric', month: 'short', year: 'numeric' });
}

// ── Component ─────────────────────────────────────────────────────────────────
export default function CampDetail() {
  const { id } = useParams();
  const navigate = useNavigate();

  const [camp, setCamp] = useState(null);
  const [availableDates, setAvailableDates] = useState([]);
  const [myRegistrations, setMyRegistrations] = useState([]);    // registrations user has for THIS camp
  const [selectedDate, setSelectedDate] = useState('');
  const [loading, setLoading] = useState(true);
  const [busy, setBusy] = useState(false);
  const [mode, setMode] = useState('view');   // 'view' | 'reschedule'
  const [rescheduleTarget, setRescheduleTarget] = useState(null); // registration id being rescheduled
  const [newDate, setNewDate] = useState('');
  const [toast, setToast] = useState(null);

  const showToast = (msg, type = 'success') => {
    setToast({ msg, type });
    setTimeout(() => setToast(null), 3500);
  };

  // Load camp + user's registrations for it
  const load = async () => {
    setLoading(true);
    try {
      const [campRes, regRes] = await Promise.all([
        axios.get(`/api/camps/${id}`),
        axios.get(`/api/registrations/camp-check/${id}`)
      ]);
      const c = campRes.data.data;
      setCamp(c);
      setAvailableDates(generateDateRange(c.startDate, c.endDate));
      setMyRegistrations(regRes.data.data || []);
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => { load(); }, [id]);

  // Dates already booked by this user for this camp (ignore cancelled)
  const bookedDates = myRegistrations
    .filter(r => r.status !== 'cancelled')
    .map(r => r.selectedDate);

  // Register
  const handleRegister = async () => {
    if (!selectedDate) return showToast('Please choose a date first.', 'error');
    if (bookedDates.includes(selectedDate)) return showToast('You are already registered for this date.', 'error');
    setBusy(true);
    try {
      await axios.post(`/api/registrations/${id}`, { selectedDate });
      showToast('Registered successfully! 🎉');
      setSelectedDate('');
      await load();
    } catch (err) {
      showToast(err.response?.data?.message || err.message, 'error');
    } finally { setBusy(false); }
  };

  // Cancel
  const handleCancel = async (regId) => {
    if (!confirm('Cancel this registration?')) return;
    setBusy(true);
    try {
      await axios.delete(`/api/registrations/${regId}`);
      showToast('Registration cancelled.');
      await load();
    } catch (err) {
      showToast(err.response?.data?.message || err.message, 'error');
    } finally { setBusy(false); }
  };

  // Reschedule
  const openReschedule = (reg) => {
    setRescheduleTarget(reg);
    setNewDate('');
    setMode('reschedule');
  };

  const handleReschedule = async () => {
    if (!newDate) return showToast('Please choose a new date.', 'error');
    setBusy(true);
    try {
      await axios.patch(`/api/registrations/${rescheduleTarget._id}`, { selectedDate: newDate });
      showToast('Registration rescheduled! 📅');
      setMode('view');
      setRescheduleTarget(null);
      await load();
    } catch (err) {
      showToast(err.response?.data?.message || err.message, 'error');
    } finally { setBusy(false); }
  };

  if (loading) return (
    <div className="min-h-screen flex items-center justify-center" style={{background:'var(--color-bg)'}}>
      <div className="text-center" style={{color:'var(--color-subtle)'}}>
        <Stethoscope className="w-10 h-10 mx-auto mb-3 opacity-30 animate-pulse"/>
        <p className="font-medium">Loading camp details…</p>
      </div>
    </div>
  );

  if (!camp) return (
    <div className="min-h-screen flex items-center justify-center" style={{background:'var(--color-bg)'}}>
      <p style={{color:'var(--color-subtle)'}}>Camp not found.</p>
    </div>
  );

  return (
    <div className="min-h-screen pb-20" style={{background:'var(--color-bg)'}}>

      {/* Toast */}
      <AnimatePresence>
        {toast && (
          <motion.div
            initial={{opacity:0, y:-20}} animate={{opacity:1, y:0}} exit={{opacity:0, y:-20}}
            className="fixed top-20 left-1/2 -translate-x-1/2 z-[200] px-5 py-3 rounded-2xl shadow-xl text-sm font-semibold flex items-center gap-2"
            style={{
              background: toast.type === 'error' ? '#fde8e8' : '#d4ede6',
              color:      toast.type === 'error' ? '#b91c1c' : '#1e6652',
              border: `1px solid ${toast.type === 'error' ? '#fbbebe' : '#b5ddd2'}`
            }}
          >
            {toast.type === 'error' ? <XCircle className="w-4 h-4"/> : <CheckCircle2 className="w-4 h-4"/>}
            {toast.msg}
          </motion.div>
        )}
      </AnimatePresence>

      {/* Back button */}
      <div className="max-w-3xl mx-auto px-5 sm:px-8 pt-6">
        <button onClick={() => navigate('/user/dashboard')} className="flex items-center gap-2 text-sm font-semibold mb-6 cursor-pointer" style={{color:'var(--color-subtle)'}}>
          <ChevronLeft className="w-4 h-4"/> Back to Discover
        </button>
      </div>

      <div className="max-w-3xl mx-auto px-5 sm:px-8 space-y-6">

        {/* ── Hero card ────────────────────────────────────── */}
        <div className="card overflow-hidden">
          {camp.poster
            ? <img src={camp.poster} alt={camp.name} className="w-full h-64 object-cover"/>
            : <div className="w-full h-48 flex items-center justify-center" style={{background:'linear-gradient(135deg,rgba(74,158,138,0.12),rgba(110,151,200,0.12))'}}>
                <Stethoscope className="w-16 h-16 opacity-20" style={{color:'#4a9e8a'}}/>
              </div>
          }

          <div className="p-6">
            <h1 className="font-extrabold text-2xl sm:text-3xl leading-tight" style={{color:'var(--color-dark)'}}>{camp.name}</h1>
            <p className="flex items-center gap-1.5 mt-1 mb-4 text-sm font-medium" style={{color:'var(--color-subtle)'}}>
              <Building2 className="w-4 h-4"/> {camp.hospital?.name || 'Local Hospital'}
            </p>

            <p className="text-sm leading-relaxed mb-6" style={{color:'var(--color-subtle)'}}>{camp.description}</p>

            {/* Meta pills */}
            <div className="flex flex-wrap gap-2 mb-6">
              <span className="pill pill-blue"><CalendarDays className="w-3.5 h-3.5"/> {camp.startDate?.substring(0,10)} → {camp.endDate?.substring(0,10)}</span>
              <span className="pill pill-blue"><Clock className="w-3.5 h-3.5"/> {camp.startTime} – {camp.endTime}</span>
              <span className="pill pill-blue"><MapPin className="w-3.5 h-3.5"/> Camp Location</span>
            </div>

            {/* Services */}
            {camp.services?.length > 0 && (
              <div>
                <p className="input-label mb-2">Services Offered</p>
                <div className="flex flex-wrap gap-2">
                  {camp.services.map((s,i) => (
                    <span key={i} className="px-3 py-1 rounded-full text-xs font-semibold" style={{background:'rgba(74,158,138,0.12)',color:'#2d7a6a'}}>{s}</span>
                  ))}
                </div>
              </div>
            )}
          </div>
        </div>

        {/* ── My Registrations for this camp ────────────── */}
        {myRegistrations.length > 0 && (
          <div className="card p-5">
            <h2 className="font-bold text-base mb-3" style={{color:'var(--color-dark)'}}>Your Bookings for This Camp</h2>
            <div className="space-y-3">
              {myRegistrations.map(reg => {
                const isCancelled = reg.status === 'cancelled';
                return (
                  <div key={reg._id} className="flex items-center justify-between gap-3 flex-wrap p-3 rounded-2xl" style={{background: isCancelled ? 'rgba(180,180,180,0.08)' : 'var(--color-muted)', opacity: isCancelled ? 0.7 : 1}}>
                    <div className="flex items-center gap-3">
                      {isCancelled ? (
                        <XCircle className="w-5 h-5 shrink-0" style={{color:'#a49e93'}}/>
                      ) : (
                        <CheckCircle2 className="w-5 h-5 shrink-0" style={{color:'#4a9e8a'}}/>
                      )}
                      <div>
                        <p className="font-bold text-sm" style={{color:'var(--color-dark)', textDecoration: isCancelled ? 'line-through' : 'none'}}>{fmtDate(reg.selectedDate)}</p>
                        <span className="pill text-xs mt-1 inline-block" style={
                          isCancelled ? { background: '#fde8e8', color: '#b91c1c', border: '1px solid #fbbebe' } :
                                        { background: '#d4ede6', color: '#1e6652', border: '1px solid #b5ddd2' }
                        }>
                          {reg.status}
                        </span>
                      </div>
                    </div>
                    
                    {!isCancelled && (
                      <div className="flex gap-2 mt-2 sm:mt-0">
                        <button
                          onClick={() => openReschedule(reg)}
                          className="flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-bold cursor-pointer transition hover:opacity-80"
                          style={{background:'#d9e8f5',color:'#1e4a7a'}}
                        >
                          <RefreshCw className="w-3.5 h-3.5"/> Reschedule
                        </button>
                        <button
                          onClick={() => handleCancel(reg._id)}
                          className="flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-bold cursor-pointer transition hover:opacity-80"
                          style={{background:'#fde8e8',color:'#b91c1c'}}
                        >
                          <XCircle className="w-3.5 h-3.5"/> Cancel
                        </button>
                      </div>
                    )}
                  </div>
                );
              })}
            </div>
          </div>
        )}

        {/* ── Reschedule panel ─────────────────────────── */}
        <AnimatePresence>
          {mode === 'reschedule' && rescheduleTarget && (
            <motion.div
              initial={{opacity:0, y:10}} animate={{opacity:1, y:0}} exit={{opacity:0, y:10}}
              className="card p-5"
            >
              <h2 className="font-bold text-base mb-1" style={{color:'var(--color-dark)'}}>Reschedule Booking</h2>
              <p className="text-xs mb-4" style={{color:'var(--color-subtle)'}}>
                Currently: <strong>{fmtDate(rescheduleTarget.selectedDate)}</strong>. Choose a new date below.
              </p>

              <p className="input-label mb-2">Choose New Date</p>
              <div className="flex flex-wrap gap-2 mb-4">
                {availableDates.filter(d => d !== rescheduleTarget.selectedDate && !bookedDates.includes(d)).map(d => (
                  <button
                    key={d}
                    onClick={() => setNewDate(d)}
                    className="px-4 py-2 rounded-xl text-sm font-semibold cursor-pointer transition"
                    style={{
                      background: newDate === d ? '#4a9e8a' : 'var(--color-muted)',
                      color: newDate === d ? '#fff' : 'var(--color-dark)',
                      border: `1.5px solid ${newDate === d ? '#4a9e8a' : 'var(--color-border)'}`
                    }}
                  >
                    {fmtDate(d)}
                  </button>
                ))}
              </div>

              <div className="flex gap-3">
                <button onClick={() => { setMode('view'); setRescheduleTarget(null); }} className="btn-ghost flex-1">
                  Cancel
                </button>
                <button onClick={handleReschedule} disabled={busy || !newDate} className="btn-primary flex-1">
                  {busy ? 'Saving…' : 'Confirm Reschedule'}
                </button>
              </div>
            </motion.div>
          )}
        </AnimatePresence>

        {/* ── Date picker + Register ────────────────────── */}
        {mode === 'view' && (
          <div className="card p-6">
            <h2 className="font-bold text-lg mb-1" style={{color:'var(--color-dark)'}}>Book a Date</h2>
            <p className="text-sm mb-5" style={{color:'var(--color-subtle)'}}>
              Pick one of the available camp days below to register your attendance.
            </p>

            <p className="input-label mb-3">Available Dates ({availableDates.length} day{availableDates.length !== 1 ? 's' : ''})</p>

            <div className="flex flex-wrap gap-2 mb-6">
              {availableDates.map(d => {
                const alreadyBooked = bookedDates.includes(d);
                const isSelected   = selectedDate === d;
                return (
                  <button
                    key={d}
                    onClick={() => !alreadyBooked && setSelectedDate(d)}
                    disabled={alreadyBooked}
                    className="px-4 py-2.5 rounded-2xl text-sm font-semibold transition cursor-pointer relative"
                    style={{
                      background: alreadyBooked ? 'var(--color-muted)'
                                : isSelected    ? '#4a9e8a'
                                :                 'var(--color-surface2)',
                      color: alreadyBooked ? 'var(--color-faint)'
                           : isSelected    ? '#fff'
                           :                 'var(--color-dark)',
                      border: `1.5px solid ${alreadyBooked ? 'var(--color-border)' : isSelected ? '#4a9e8a' : 'var(--color-border)'}`,
                      cursor: alreadyBooked ? 'not-allowed' : 'pointer',
                      textDecoration: alreadyBooked ? 'line-through' : 'none'
                    }}
                  >
                    {fmtDate(d)}
                    {alreadyBooked && (
                      <span className="absolute -top-1.5 -right-1.5 w-4 h-4 rounded-full bg-primary flex items-center justify-center">
                        <CheckCircle2 className="w-2.5 h-2.5 text-white"/>
                      </span>
                    )}
                  </button>
                );
              })}
            </div>

            {selectedDate ? (
              <div className="p-3 rounded-2xl mb-5 flex items-center gap-2 text-sm font-semibold" style={{background:'rgba(74,158,138,0.1)',color:'#2d7a6a'}}>
                <CheckCircle2 className="w-4 h-4"/> Attending on: <strong>{fmtDate(selectedDate)}</strong>
              </div>
            ) : (
              <div className="p-3 rounded-2xl mb-5 text-sm" style={{background:'var(--color-muted)',color:'var(--color-subtle)'}}>
                Select a date above to enable registration.
              </div>
            )}

            <button
              onClick={handleRegister}
              disabled={!selectedDate || busy}
              className="btn-primary w-full py-4 text-base flex items-center justify-center gap-2"
            >
              {busy ? 'Registering…' : <><span>Confirm Registration</span><ArrowRight className="w-4 h-4"/></>}
            </button>
          </div>
        )}

      </div>
    </div>
  );
}
