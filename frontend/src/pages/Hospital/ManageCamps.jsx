import React, { useEffect, useState, useCallback } from 'react';
import axios from 'axios';
import { useNavigate } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import {
  Tent, BarChart2, XCircle, Trash2, CheckCircle2, Clock,
  AlertTriangle, Search, Filter, PlusCircle
} from 'lucide-react';

// ── Status config ─────────────────────────────────────────────────────────────
const STATUS_CFG = {
  active:    { label: 'Active',    bg: '#d4ede6', color: '#1e6652', border: '#b5ddd2' },
  upcoming:  { label: 'Upcoming',  bg: '#d9e8f5', color: '#1e4a7a', border: '#bcd4ec' },
  completed: { label: 'Completed', bg: '#e5e0d6', color: '#5a5040', border: '#cdc7bc' },
  cancelled: { label: 'Cancelled', bg: '#fde8e8', color: '#b91c1c', border: '#fbbebe' },
};

// ── Confirm Dialog ────────────────────────────────────────────────────────────
function ConfirmDialog({ title, message, confirmLabel, danger, onConfirm, onCancel }) {
  return (
    <div
      className="fixed inset-0 z-[200] flex items-center justify-center p-4"
      style={{ background: 'rgba(20,25,30,0.5)', backdropFilter: 'blur(6px)' }}
    >
      <motion.div
        initial={{ opacity: 0, scale: 0.95 }} animate={{ opacity: 1, scale: 1 }}
        className="card p-6 max-w-sm w-full shadow-2xl"
      >
        <div className="flex items-start gap-4 mb-5">
          <div
            className="w-11 h-11 rounded-2xl flex items-center justify-center shrink-0"
            style={{ background: danger ? 'rgba(224,122,122,0.15)' : 'rgba(201,149,108,0.15)' }}
          >
            <AlertTriangle className="w-5 h-5" style={{ color: danger ? '#c0392b' : '#c9956c' }} />
          </div>
          <div>
            <p className="font-bold text-base" style={{ color: 'var(--color-dark)' }}>{title}</p>
            <p className="text-sm mt-1 leading-relaxed" style={{ color: 'var(--color-subtle)' }}>{message}</p>
          </div>
        </div>
        <div className="flex gap-3">
          <button onClick={onCancel} className="btn-ghost flex-1">Cancel</button>
          <button
            onClick={onConfirm}
            className="flex-1 py-2.5 rounded-2xl font-bold text-sm cursor-pointer transition"
            style={{
              background: danger ? 'linear-gradient(135deg,#e07a7a,#c0392b)' : 'linear-gradient(135deg,#c9956c,#a07040)',
              color: '#fff',
              boxShadow: danger ? '0 4px 14px rgba(192,57,43,0.28)' : '0 4px 14px rgba(160,112,64,0.28)'
            }}
          >
            {confirmLabel}
          </button>
        </div>
      </motion.div>
    </div>
  );
}

// ── Camp Row ──────────────────────────────────────────────────────────────────
function CampRow({ camp, onCancel, onDelete, onViewAnalytics }) {
  const cfg = STATUS_CFG[camp.status] || STATUS_CFG.upcoming;
  const isCancelled = camp.status === 'cancelled';

  return (
    <motion.tr
      initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }}
      className="border-b transition-colors"
      style={{ borderColor: 'var(--color-border)' }}
    >
      {/* Poster + Name */}
      <td className="px-4 py-3">
        <div className="flex items-center gap-3 min-w-0">
          {camp.poster
            ? <img src={camp.poster} alt={camp.name} className="w-12 h-12 rounded-xl object-cover shrink-0" />
            : <div className="w-12 h-12 rounded-xl shrink-0 flex items-center justify-center"
                style={{ background: 'var(--color-muted)' }}>
                <Tent className="w-5 h-5 opacity-30" style={{ color: '#4a9e8a' }} />
              </div>
          }
          <div className="min-w-0">
            <p className="font-bold text-sm truncate" style={{ color: 'var(--color-dark)' }}>{camp.name}</p>
            <p className="text-xs truncate" style={{ color: 'var(--color-subtle)' }}>
              {camp.services?.slice(0, 2).join(' · ')}{camp.services?.length > 2 ? ' …' : ''}
            </p>
          </div>
        </div>
      </td>

      {/* Status */}
      <td className="px-4 py-3">
        <span className="pill" style={{ background: cfg.bg, color: cfg.color, border: `1px solid ${cfg.border}` }}>
          {cfg.label}
        </span>
      </td>

      {/* Dates */}
      <td className="px-4 py-3 text-xs whitespace-nowrap" style={{ color: 'var(--color-subtle)' }}>
        {camp.startDate?.substring(0, 10)}<br />→ {camp.endDate?.substring(0, 10)}
      </td>

      {/* Registrations */}
      <td className="px-4 py-3 text-center">
        <p className="text-xl font-extrabold" style={{ color: 'var(--color-dark)' }}>{camp.totalRegistrations ?? 0}</p>
        <p className="text-[10px] font-semibold" style={{ color: 'var(--color-subtle)' }}>total</p>
      </td>
      <td className="px-4 py-3 text-center">
        <p className="text-lg font-bold" style={{ color: '#b91c1c' }}>{camp.cancelledCount ?? 0}</p>
        <p className="text-[10px] font-semibold" style={{ color: 'var(--color-subtle)' }}>cancelled</p>
      </td>

      {/* Actions */}
      <td className="px-4 py-3">
        <div className="flex items-center gap-2 justify-end flex-wrap">
          <button
            onClick={() => onViewAnalytics(camp._id)}
            className="flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-bold cursor-pointer transition"
            style={{ background: 'rgba(74,158,138,0.1)', color: '#2d7a6a' }}
            title="View Analytics"
          >
            <BarChart2 className="w-3.5 h-3.5" /> Analytics
          </button>

          {!isCancelled && (
            <button
              onClick={() => onCancel(camp)}
              className="flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-bold cursor-pointer transition"
              style={{ background: 'rgba(201,149,108,0.12)', color: '#a07040' }}
              title="Cancel Camp"
            >
              <XCircle className="w-3.5 h-3.5" /> Cancel
            </button>
          )}

          <button
            onClick={() => onDelete(camp)}
            className="flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-bold cursor-pointer transition"
            style={{ background: 'rgba(224,122,122,0.12)', color: '#b91c1c' }}
            title="Delete Camp"
          >
            <Trash2 className="w-3.5 h-3.5" /> Delete
          </button>
        </div>
      </td>
    </motion.tr>
  );
}

// ── Mobile Camp Card ──────────────────────────────────────────────────────────
function CampCard({ camp, onCancel, onDelete, onViewAnalytics }) {
  const cfg = STATUS_CFG[camp.status] || STATUS_CFG.upcoming;
  const isCancelled = camp.status === 'cancelled';

  return (
    <motion.div
      initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }}
      className="card overflow-hidden"
    >
      {camp.poster
        ? <img src={camp.poster} alt={camp.name} className="w-full h-36 object-cover" />
        : <div className="w-full h-28 flex items-center justify-center"
            style={{ background: 'linear-gradient(135deg,rgba(74,158,138,0.08),rgba(110,151,200,0.08))' }}>
            <Tent className="w-10 h-10 opacity-20" style={{ color: '#4a9e8a' }} />
          </div>
      }
      <div className="p-4">
        <div className="flex items-start justify-between gap-2 mb-2">
          <h3 className="font-bold text-sm leading-snug" style={{ color: 'var(--color-dark)' }}>{camp.name}</h3>
          <span className="pill shrink-0" style={{ background: cfg.bg, color: cfg.color, border: `1px solid ${cfg.border}` }}>
            {cfg.label}
          </span>
        </div>
        <p className="text-xs mb-3" style={{ color: 'var(--color-subtle)' }}>
          📅 {camp.startDate?.substring(0, 10)} → {camp.endDate?.substring(0, 10)}
        </p>

        <div className="grid grid-cols-3 gap-2 mb-4">
          {[
            { label: 'Registered', val: camp.totalRegistrations ?? 0 },
            { label: 'Cancelled',  val: camp.cancelledCount ?? 0 },
            { label: 'Rescheduled',val: camp.rescheduledCount ?? 0 },
          ].map(s => (
            <div key={s.label} className="text-center p-2 rounded-xl" style={{ background: 'var(--color-muted)' }}>
              <p className="text-lg font-extrabold leading-none" style={{ color: 'var(--color-dark)' }}>{s.val}</p>
              <p className="text-[10px] font-semibold mt-0.5" style={{ color: 'var(--color-subtle)' }}>{s.label}</p>
            </div>
          ))}
        </div>

        <div className="flex gap-2 flex-wrap">
          <button onClick={() => onViewAnalytics(camp._id)} className="btn-ghost flex items-center gap-1.5 text-xs flex-1 justify-center">
            <BarChart2 className="w-3.5 h-3.5" /> Analytics
          </button>
          {!isCancelled && (
            <button
              onClick={() => onCancel(camp)}
              className="flex items-center justify-center gap-1.5 px-3 py-2 rounded-xl text-xs font-bold cursor-pointer"
              style={{ background: 'rgba(201,149,108,0.12)', color: '#a07040' }}
            >
              <XCircle className="w-3.5 h-3.5" /> Cancel
            </button>
          )}
          <button
            onClick={() => onDelete(camp)}
            className="flex items-center justify-center gap-1.5 px-3 py-2 rounded-xl text-xs font-bold cursor-pointer"
            style={{ background: 'rgba(224,122,122,0.12)', color: '#b91c1c' }}
          >
            <Trash2 className="w-3.5 h-3.5" /> Delete
          </button>
        </div>
      </div>
    </motion.div>
  );
}

// ── Main Page ─────────────────────────────────────────────────────────────────
export default function ManageCamps() {
  const navigate = useNavigate();
  const [camps, setCamps]         = useState([]);
  const [loading, setLoading]     = useState(true);
  const [search, setSearch]       = useState('');
  const [filterStatus, setFilter] = useState('all');
  const [confirm, setConfirm]     = useState(null); // { type, camp }
  const [busy, setBusy]           = useState(false);
  const [toast, setToast]         = useState(null);

  const showToast = (msg, type = 'success') => {
    setToast({ msg, type });
    setTimeout(() => setToast(null), 3500);
  };

  const load = useCallback(async () => {
    setLoading(true);
    try {
      const res = await axios.get('/api/camps/hospital');
      setCamps(res.data.data || []);
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => { load(); }, [load]);

  // Derived filtered list
  const filtered = camps.filter(c => {
    const matchStatus = filterStatus === 'all' || c.status === filterStatus;
    const matchSearch = c.name.toLowerCase().includes(search.toLowerCase());
    return matchStatus && matchSearch;
  });

  const counts = {
    all:       camps.length,
    active:    camps.filter(c => c.status === 'active').length,
    upcoming:  camps.filter(c => c.status === 'upcoming').length,
    completed: camps.filter(c => c.status === 'completed').length,
    cancelled: camps.filter(c => c.status === 'cancelled').length,
  };

  const handleConfirm = async () => {
    if (!confirm) return;
    setBusy(true);
    try {
      if (confirm.type === 'cancel') {
        await axios.patch(`/api/camps/${confirm.camp._id}/cancel`);
        showToast(`"${confirm.camp.name}" has been cancelled.`);
      } else {
        await axios.delete(`/api/camps/${confirm.camp._id}`);
        showToast(`"${confirm.camp.name}" permanently deleted.`);
      }
      setConfirm(null);
      await load();
    } catch (err) {
      showToast(err.response?.data?.message || err.message, 'error');
      setConfirm(null);
    } finally {
      setBusy(false);
    }
  };

  return (
    <div className="min-h-screen px-4 py-8 sm:px-8" style={{ background: 'var(--color-bg)' }}>

      {/* Toast */}
      <AnimatePresence>
        {toast && (
          <motion.div
            initial={{ opacity: 0, y: -20 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -20 }}
            className="fixed top-20 left-1/2 -translate-x-1/2 z-[300] px-5 py-3 rounded-2xl shadow-xl text-sm font-semibold"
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

      {/* Confirm Dialog */}
      <AnimatePresence>
        {confirm && (
          <ConfirmDialog
            title={confirm.type === 'cancel' ? 'Cancel Camp?' : 'Delete Camp?'}
            message={
              confirm.type === 'cancel'
                ? `This will cancel "${confirm.camp.name}" and mark all active user registrations as cancelled. This action cannot be undone.`
                : `This will permanently delete "${confirm.camp.name}" and ALL associated registrations. This is irreversible.`
            }
            confirmLabel={confirm.type === 'cancel' ? 'Yes, Cancel Camp' : 'Yes, Delete Permanently'}
            danger={confirm.type === 'delete'}
            onConfirm={handleConfirm}
            onCancel={() => setConfirm(null)}
          />
        )}
      </AnimatePresence>

      <div className="max-w-7xl mx-auto space-y-6">

        {/* ── Header ──────────────────────────────────────── */}
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div>
            <h1 className="section-title">Manage Camps</h1>
            <p className="section-subtitle mt-1">Cancel or delete camps. Cancelled camps are hidden from users.</p>
          </div>
          <button onClick={() => navigate('/hospital/create-camp')} className="btn-primary flex items-center gap-2 self-start sm:self-auto">
            <PlusCircle className="w-4 h-4" /> New Camp
          </button>
        </div>

        {/* ── Filter Tabs + Search ─────────────────────────── */}
        <div className="flex flex-col sm:flex-row gap-3 items-start sm:items-center">
          {/* Status filter tabs */}
          <div className="flex gap-1 flex-wrap p-1 rounded-2xl" style={{ background: 'var(--color-muted)' }}>
            {['all', 'active', 'upcoming', 'completed', 'cancelled'].map(s => (
              <button
                key={s}
                onClick={() => setFilter(s)}
                className="px-3 py-1.5 rounded-xl text-xs font-bold capitalize cursor-pointer transition"
                style={filterStatus === s
                  ? { background: '#4a9e8a', color: '#fff' }
                  : { background: 'transparent', color: 'var(--color-subtle)' }
                }
              >
                {s} ({counts[s]})
              </button>
            ))}
          </div>

          {/* Search */}
          <div className="relative flex-1 max-w-xs">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4" style={{ color: 'var(--color-faint)' }} />
            <input
              type="text"
              placeholder="Search camps…"
              value={search}
              onChange={e => setSearch(e.target.value)}
              className="input-field pl-9 py-2.5 text-sm"
            />
          </div>
        </div>

        {/* ── Loading ──────────────────────────────────────── */}
        {loading && (
          <div className="text-center py-16" style={{ color: 'var(--color-subtle)' }}>
            <Tent className="w-10 h-10 mx-auto mb-3 opacity-25 animate-pulse" />
            <p className="font-medium">Loading camps…</p>
          </div>
        )}

        {/* ── Empty ────────────────────────────────────────── */}
        {!loading && filtered.length === 0 && (
          <div className="card p-16 text-center" style={{ color: 'var(--color-subtle)' }}>
            <Filter className="w-10 h-10 mx-auto mb-4 opacity-25" />
            <p className="font-semibold text-lg" style={{ color: 'var(--color-dark)' }}>No camps found</p>
            <p className="text-sm mt-1">Try adjusting your filter or search term.</p>
          </div>
        )}

        {/* ── Desktop Table (md+) ──────────────────────────── */}
        {!loading && filtered.length > 0 && (
          <>
            <div className="card overflow-hidden hidden md:block">
              <div className="overflow-x-auto">
                <table className="w-full text-sm">
                  <thead style={{ background: 'var(--color-muted)' }}>
                    <tr>
                      {['Camp', 'Status', 'Dates', 'Registered', 'Cancelled', 'Actions'].map(h => (
                        <th key={h} className="px-4 py-3 text-left text-xs font-bold uppercase tracking-wide"
                          style={{ color: 'var(--color-subtle)', whiteSpace: 'nowrap' }}>
                          {h}
                        </th>
                      ))}
                    </tr>
                  </thead>
                  <tbody>
                    {filtered.map((camp, i) => (
                      <CampRow
                        key={camp._id}
                        camp={camp}
                        onCancel={c => setConfirm({ type: 'cancel', camp: c })}
                        onDelete={c => setConfirm({ type: 'delete', camp: c })}
                        onViewAnalytics={id => navigate(`/hospital/analytics/${id}`)}
                      />
                    ))}
                  </tbody>
                </table>
              </div>
            </div>

            {/* ── Mobile Cards (< md) ──────────────────────── */}
            <div className="grid grid-cols-1 gap-5 md:hidden">
              {filtered.map(camp => (
                <CampCard
                  key={camp._id}
                  camp={camp}
                  onCancel={c => setConfirm({ type: 'cancel', camp: c })}
                  onDelete={c => setConfirm({ type: 'delete', camp: c })}
                  onViewAnalytics={id => navigate(`/hospital/analytics/${id}`)}
                />
              ))}
            </div>
          </>
        )}

      </div>
    </div>
  );
}
