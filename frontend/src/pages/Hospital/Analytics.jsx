import React, { useEffect, useState } from 'react';
import axios from 'axios';
import { useParams, useNavigate } from 'react-router-dom';
import {
  BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer, CartesianGrid, Cell
} from 'recharts';
import {
  Users, XCircle, RefreshCw, CheckCircle2, ChevronLeft,
  CalendarDays, TrendingUp, Tent
} from 'lucide-react';
import { motion } from 'framer-motion';

// ── Helpers ───────────────────────────────────────────────────────────────────
const STATUS_CFG = {
  active:    { label: 'Active',    bg: '#d4ede6', color: '#1e6652', border: '#b5ddd2' },
  upcoming:  { label: 'Upcoming',  bg: '#d9e8f5', color: '#1e4a7a', border: '#bcd4ec' },
  completed: { label: 'Completed', bg: '#e5e0d6', color: '#5a5040', border: '#cdc7bc' },
};

function fmtDate(d) {
  if (!d) return '—';
  return new Date(d).toLocaleDateString('en-IN', { day:'numeric', month:'short' });
}

const BAR_COLORS = ['#4a9e8a','#6e97c8','#c9956c','#9b8ec4','#e07a7a','#7ab5c9'];

// ── Custom Tooltip ────────────────────────────────────────────────────────────
function CustomTooltip({ active, payload, label }) {
  if (!active || !payload?.length) return null;
  return (
    <div className="card px-4 py-3 shadow-lg" style={{minWidth:'120px'}}>
      <p className="text-xs font-bold mb-1" style={{color:'var(--color-subtle)'}}>{fmtDate(label)}</p>
      <p className="text-xl font-extrabold" style={{color:'#4a9e8a'}}>{payload[0].value}</p>
      <p className="text-xs" style={{color:'var(--color-subtle)'}}>registrations</p>
    </div>
  );
}

// ── Component ─────────────────────────────────────────────────────────────────
export default function Analytics() {
  const { id } = useParams();
  const navigate = useNavigate();
  const [analytics, setAnalytics] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    axios.get(`/api/registrations/camp/${id}/analytics`)
      .then(res => setAnalytics(res.data))
      .catch(err => console.error(err))
      .finally(() => setLoading(false));
  }, [id]);

  if (loading) return (
    <div className="min-h-screen flex items-center justify-center" style={{background:'var(--color-bg)'}}>
      <div className="text-center" style={{color:'var(--color-subtle)'}}>
        <TrendingUp className="w-10 h-10 mx-auto mb-3 opacity-30 animate-pulse"/>
        <p className="font-medium">Loading analytics…</p>
      </div>
    </div>
  );

  if (!analytics) return null;

  const campCfg = STATUS_CFG[analytics.campStatus] || STATUS_CFG.upcoming;

  const statCards = [
    { icon: <Users className="w-5 h-5"        style={{color:'#4a9e8a'}}/>, label: 'Total Registered', value: analytics.totalRegistrations, bg: 'rgba(74,158,138,0.10)'  },
    { icon: <CheckCircle2 className="w-5 h-5" style={{color:'#4a9e8a'}}/>, label: 'Active Bookings',  value: analytics.activeCount,        bg: 'rgba(74,158,138,0.10)'  },
    { icon: <XCircle className="w-5 h-5"      style={{color:'#e07a7a'}}/>, label: 'Cancelled',        value: analytics.cancelledCount,     bg: 'rgba(224,122,122,0.10)' },
    { icon: <RefreshCw className="w-5 h-5"    style={{color:'#6e97c8'}}/>, label: 'Rescheduled',      value: analytics.rescheduledCount,   bg: 'rgba(110,151,200,0.10)' },
  ];

  return (
    <div className="min-h-screen px-4 py-8 sm:px-8" style={{background:'var(--color-bg)'}}>
      <div className="max-w-5xl mx-auto space-y-7">

        {/* ── Header ───────────────────────────────────────── */}
        <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-4">
          <div>
            <button
              onClick={() => navigate('/hospital/dashboard')}
              className="flex items-center gap-1.5 text-sm font-semibold mb-3 cursor-pointer"
              style={{color:'var(--color-subtle)'}}
            >
              <ChevronLeft className="w-4 h-4"/> Back to Dashboard
            </button>
            <h1 className="section-title">{analytics.campName}</h1>
            <div className="flex items-center gap-3 mt-2 flex-wrap">
              <span className="pill" style={{background: campCfg.bg, color: campCfg.color, border:`1px solid ${campCfg.border}`}}>
                {campCfg.label}
              </span>
              <span className="text-sm" style={{color:'var(--color-subtle)'}}>
                <CalendarDays className="w-3.5 h-3.5 inline mr-1"/>
                {analytics.startDate?.substring(0,10)} → {analytics.endDate?.substring(0,10)}
              </span>
            </div>
          </div>
        </div>

        {/* ── Stat Cards ───────────────────────────────────── */}
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
          {statCards.map((s, i) => (
            <motion.div
              key={i}
              initial={{opacity:0, y:12}} animate={{opacity:1, y:0}} transition={{delay: i * 0.07}}
              className="card p-4 flex items-center gap-3"
            >
              <div className="w-10 h-10 rounded-xl flex items-center justify-center shrink-0" style={{background: s.bg}}>
                {s.icon}
              </div>
              <div className="min-w-0">
                <p className="text-[10px] font-bold uppercase tracking-wide leading-none truncate" style={{color:'var(--color-subtle)'}}>{s.label}</p>
                <p className="text-2xl font-extrabold mt-0.5 leading-none" style={{color:'var(--color-dark)'}}>{s.value}</p>
              </div>
            </motion.div>
          ))}
        </div>

        {/* ── Registrations Per Day Chart ───────────────────── */}
        <div className="card p-5 sm:p-7">
          <h2 className="font-bold text-base mb-1" style={{color:'var(--color-dark)'}}>Registrations Per Day</h2>
          <p className="text-xs mb-5" style={{color:'var(--color-subtle)'}}>
            Number of attendees who selected each camp day (cancelled excluded).
          </p>

          {analytics.trendData.length === 0 ? (
            <div className="h-40 flex items-center justify-center" style={{color:'var(--color-subtle)'}}>
              No registration data yet.
            </div>
          ) : (
            <div className="h-56 sm:h-72">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={analytics.trendData} barCategoryGap="30%">
                  <CartesianGrid strokeDasharray="3 3" stroke="rgba(0,0,0,0.06)" vertical={false}/>
                  <XAxis
                    dataKey="date"
                    tick={{fontSize:11, fill:'var(--color-subtle)', fontFamily:'inherit'}}
                    tickFormatter={fmtDate}
                    axisLine={false} tickLine={false}
                  />
                  <YAxis
                    allowDecimals={false}
                    tick={{fontSize:11, fill:'var(--color-subtle)', fontFamily:'inherit'}}
                    axisLine={false} tickLine={false}
                  />
                  <Tooltip content={<CustomTooltip/>}/>
                  <Bar dataKey="count" radius={[8,8,0,0]}>
                    {analytics.trendData.map((_, i) => (
                      <Cell key={i} fill={BAR_COLORS[i % BAR_COLORS.length]}/>
                    ))}
                  </Bar>
                </BarChart>
              </ResponsiveContainer>
            </div>
          )}
        </div>

        {/* ── Registrants Table ─────────────────────────────── */}
        <div className="card overflow-hidden">
          <div className="px-5 py-4" style={{borderBottom:'1px solid var(--color-border)'}}>
            <h2 className="font-bold text-base" style={{color:'var(--color-dark)'}}>Registrant List</h2>
            <p className="text-xs mt-0.5" style={{color:'var(--color-subtle)'}}>All users who have registered (including cancelled).</p>
          </div>

          {analytics.registrants.length === 0 ? (
            <div className="p-12 text-center" style={{color:'var(--color-subtle)'}}>
              <Tent className="w-10 h-10 mx-auto mb-3 opacity-20"/>
              <p className="font-semibold">No registrants yet.</p>
            </div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full text-left text-sm">
                <thead style={{background:'var(--color-muted)'}}>
                  <tr>
                    {['Name','Email','Attending Date','Status'].map(h => (
                      <th key={h} className="px-5 py-3 text-xs font-bold uppercase tracking-wide" style={{color:'var(--color-subtle)'}}>
                        {h}
                      </th>
                    ))}
                  </tr>
                </thead>
                <tbody>
                  {analytics.registrants.map((r, i) => {
                    const statusStyle =
                      r.status === 'cancelled'  ? {bg:'#fde8e8',color:'#b91c1c',border:'#fbbebe'} :
                      r.status === 'completed'  ? {bg:'#e5e0d6',color:'#5a5040',border:'#cdc7bc'} :
                                                  {bg:'#d4ede6',color:'#1e6652',border:'#b5ddd2'};
                    return (
                      <tr
                        key={i}
                        style={{borderTop: i > 0 ? '1px solid var(--color-border)' : 'none'}}
                      >
                        <td className="px-5 py-3.5 font-semibold" style={{color:'var(--color-dark)'}}>{r.name}</td>
                        <td className="px-5 py-3.5" style={{color:'var(--color-subtle)'}}>{r.email}</td>
                        <td className="px-5 py-3.5" style={{color:'var(--color-subtle)'}}>{fmtDate(r.selectedDate)}</td>
                        <td className="px-5 py-3.5">
                          <span className="pill" style={{background: statusStyle.bg, color: statusStyle.color, border:`1px solid ${statusStyle.border}`}}>
                            {r.status}
                          </span>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          )}
        </div>

      </div>
    </div>
  );
}
