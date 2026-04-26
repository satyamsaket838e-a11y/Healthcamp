import React, { useEffect, useState } from 'react';
import axios from 'axios';
import { useAuth } from '../../context/AuthContext';
import { PlusCircle, BarChart2, Tent, CheckCircle2, XCircle, Clock } from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import { MapContainer, TileLayer, Marker, Popup, Circle } from 'react-leaflet';

// Status config
const STATUS_CFG = {
  active:    { label: 'Active',    bg: '#d4ede6', color: '#1e6652', border: '#b5ddd2' },
  upcoming:  { label: 'Upcoming',  bg: '#d9e8f5', color: '#1e4a7a', border: '#bcd4ec' },
  completed: { label: 'Completed', bg: '#e5e0d6', color: '#5a5040', border: '#cdc7bc' },
};

const circleColors = {
  active:    '#4a9e8a',
  upcoming:  '#6e97c8',
  completed: '#a49e93',
};

export default function HospitalDashboard() {
  const { user } = useAuth();
  const [camps, setCamps] = useState([]);
  const [loading, setLoading] = useState(true);
  const navigate = useNavigate();

  useEffect(() => {
    axios.get('/api/camps/hospital')
      .then(res => setCamps(res.data.data || []))
      .catch(err => console.error(err))
      .finally(() => setLoading(false));
  }, []);

  // Derived stats
  const total     = camps.length;
  const active    = camps.filter(c => c.status === 'active').length;
  const upcoming  = camps.filter(c => c.status === 'upcoming').length;
  const completed = camps.filter(c => c.status === 'completed').length;

  // Map centre — average of all camp coordinates, fallback to India
  const mapCentre = camps.length > 0
    ? camps.reduce((acc, c) => {
        const [lng, lat] = c.location?.coordinates || [78.9, 20.5];
        return [acc[0] + lat / camps.length, acc[1] + lng / camps.length];
      }, [0, 0])
    : [20.5937, 78.9629];

  const stats = [
    { icon: <Tent className="w-6 h-6" style={{color:'#4a9e8a'}}/>,  label: 'Total Camps',  value: total,     bg: 'rgba(74,158,138,0.10)' },
    { icon: <CheckCircle2 className="w-6 h-6" style={{color:'#4a9e8a'}}/>, label: 'Active',  value: active,    bg: 'rgba(74,158,138,0.10)' },
    { icon: <Clock className="w-6 h-6" style={{color:'#6e97c8'}}/>, label: 'Upcoming',  value: upcoming,  bg: 'rgba(110,151,200,0.10)' },
    { icon: <XCircle className="w-6 h-6" style={{color:'#a49e93'}}/>, label: 'Completed', value: completed, bg: 'rgba(164,158,147,0.12)' },
  ];

  return (
    <div className="min-h-screen px-4 py-8 sm:px-8" style={{background:'var(--color-bg)'}}>
      <div className="max-w-7xl mx-auto space-y-8">

        {/* ── Page header ─────────────────────────────────── */}
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div>
            <h1 className="section-title">Hospital Dashboard</h1>
            <p className="section-subtitle mt-1">
              Welcome, <span className="font-semibold" style={{color:'var(--color-dark)'}}>{user?.name}</span>. Overview of all your camps.
            </p>
          </div>
          <button
            onClick={() => navigate('/hospital/create-camp')}
            className="btn-primary flex items-center gap-2 self-start sm:self-auto"
          >
            <PlusCircle className="w-4 h-4"/> New Camp
          </button>
        </div>

        {/* ── Stat Cards ──────────────────────────────────── */}
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 sm:gap-5">
          {stats.map((s, i) => (
            <motion.div
              key={i}
              initial={{opacity:0, y:14}} animate={{opacity:1, y:0}} transition={{delay: i * 0.07}}
              className="card p-4 sm:p-5 flex items-center gap-4"
            >
              <div className="w-11 h-11 rounded-2xl flex items-center justify-center shrink-0" style={{background: s.bg}}>
                {s.icon}
              </div>
              <div className="min-w-0">
                <p className="text-xs font-bold uppercase tracking-wide truncate" style={{color:'var(--color-subtle)'}}>{s.label}</p>
                <p className="text-2xl sm:text-3xl font-extrabold leading-none mt-0.5" style={{color:'var(--color-dark)'}}>{s.value}</p>
              </div>
            </motion.div>
          ))}
        </div>

        {/* ── Map ─────────────────────────────────────────── */}
        <div className="card overflow-hidden">
          <div className="px-5 py-4 flex items-center justify-between" style={{borderBottom:'1px solid var(--color-border)'}}>
            <div>
              <p className="font-bold text-base" style={{color:'var(--color-dark)'}}>All Camp Locations</p>
              <p className="text-xs mt-0.5" style={{color:'var(--color-subtle)'}}>Click a marker to see camp details and total registrations.</p>
            </div>
            <div className="flex items-center gap-3 text-xs font-semibold flex-wrap justify-end">
              {Object.entries(STATUS_CFG).map(([key, cfg]) => (
                <span key={key} className="flex items-center gap-1.5">
                  <span className="w-3 h-3 rounded-full inline-block" style={{background: circleColors[key]}}/>
                  {cfg.label}
                </span>
              ))}
            </div>
          </div>

          <div style={{height: '420px'}}>
            {!loading && (
              <MapContainer
                center={mapCentre}
                zoom={camps.length > 0 ? 6 : 5}
                style={{height:'100%', width:'100%'}}
              >
                <TileLayer url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"/>

                {camps.map(camp => {
                  const [lng, lat] = camp.location?.coordinates || [0, 0];
                  if (!lat || !lng) return null;
                  const cfg   = STATUS_CFG[camp.status] || STATUS_CFG.upcoming;
                  const color = circleColors[camp.status] || circleColors.upcoming;

                  return (
                    <React.Fragment key={camp._id}>
                      <Circle
                        center={[lat, lng]}
                        radius={8000}
                        pathOptions={{ color, fillColor: color, fillOpacity: 0.15, weight: 2 }}
                      />
                      <Marker position={[lat, lng]}>
                        <Popup>
                          <div style={{minWidth:'180px', fontFamily:'inherit'}}>
                            {camp.poster && (
                              <img src={camp.poster} alt={camp.name} style={{width:'100%',height:'90px',objectFit:'cover',borderRadius:'8px',marginBottom:'8px'}}/>
                            )}
                            <p style={{fontWeight:800, fontSize:'0.95rem', marginBottom:'4px'}}>{camp.name}</p>
                            <span style={{
                              display:'inline-block', padding:'2px 10px', borderRadius:'999px',
                              fontSize:'0.7rem', fontWeight:700, letterSpacing:'0.04em',
                              background: cfg.bg, color: cfg.color, border: `1px solid ${cfg.border}`,
                              marginBottom:'6px'
                            }}>
                              {cfg.label}
                            </span>
                            <p style={{fontSize:'0.75rem', color:'#718096', marginBottom:'4px'}}>
                              📅 {camp.startDate?.substring(0,10)} → {camp.endDate?.substring(0,10)}
                            </p>
                            <p style={{fontSize:'0.8rem', fontWeight:700, color:'#2d3748', marginBottom:'8px'}}>
                              👥 {camp.totalRegistrations ?? 0} registered
                            </p>
                            <button
                              onClick={() => navigate(`/hospital/analytics/${camp._id}`)}
                              style={{
                                width:'100%', padding:'6px 0', borderRadius:'8px',
                                background:'#4a9e8a', color:'#fff', fontWeight:700,
                                fontSize:'0.78rem', border:'none', cursor:'pointer'
                              }}
                            >
                              View Analytics
                            </button>
                          </div>
                        </Popup>
                      </Marker>
                    </React.Fragment>
                  );
                })}
              </MapContainer>
            )}
            {loading && (
              <div className="h-full flex items-center justify-center" style={{color:'var(--color-subtle)'}}>
                Loading map…
              </div>
            )}
          </div>
        </div>

        {/* ── Camp List ───────────────────────────────────── */}
        <div>
          <h2 className="font-bold text-lg mb-4" style={{color:'var(--color-dark)'}}>Your Health Camps</h2>

          {!loading && camps.length === 0 && (
            <div className="card p-14 text-center" style={{color:'var(--color-subtle)'}}>
              <Tent className="w-12 h-12 mx-auto mb-4 opacity-25"/>
              <p className="font-semibold text-lg" style={{color:'var(--color-dark)'}}>No camps yet</p>
              <p className="text-sm mt-1">Create your first camp to get started.</p>
            </div>
          )}

          <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-3 gap-5">
            {camps.map((camp, i) => {
              const cfg   = STATUS_CFG[camp.status] || STATUS_CFG.upcoming;
              return (
                <motion.div
                  key={camp._id}
                  initial={{opacity:0, y:14}} animate={{opacity:1, y:0}} transition={{delay: i * 0.05}}
                  className="card overflow-hidden flex flex-col"
                >
                  {/* Poster */}
                  {camp.poster
                    ? <img src={camp.poster} alt={camp.name} className="w-full h-36 object-cover"/>
                    : <div className="w-full h-36 flex items-center justify-center" style={{background:'linear-gradient(135deg,rgba(74,158,138,0.08),rgba(110,151,200,0.08))'}}>
                        <Tent className="w-10 h-10 opacity-20" style={{color:'#4a9e8a'}}/>
                      </div>
                  }

                  <div className="p-4 flex flex-col flex-1">
                    {/* Title + status */}
                    <div className="flex items-start justify-between gap-2 mb-2">
                      <h3 className="font-bold text-sm leading-snug" style={{color:'var(--color-dark)'}}>{camp.name}</h3>
                      <span className="pill shrink-0" style={{background: cfg.bg, color: cfg.color, border:`1px solid ${cfg.border}`}}>
                        {cfg.label}
                      </span>
                    </div>

                    <p className="text-xs mb-1" style={{color:'var(--color-subtle)'}}>
                      📅 {camp.startDate?.substring(0,10)} → {camp.endDate?.substring(0,10)}
                    </p>

                    {/* Stats row */}
                    <div className="grid grid-cols-3 gap-2 my-3">
                      {[
                        {label:'Registered', val: camp.totalRegistrations ?? 0},
                        {label:'Cancelled',  val: camp.cancelledCount     ?? 0},
                        {label:'Rescheduled',val: camp.rescheduledCount   ?? 0},
                      ].map((s) => (
                        <div key={s.label} className="text-center p-2 rounded-xl" style={{background:'var(--color-muted)'}}>
                          <p className="text-lg font-extrabold leading-none" style={{color:'var(--color-dark)'}}>{s.val}</p>
                          <p className="text-[10px] font-semibold mt-0.5" style={{color:'var(--color-subtle)'}}>{s.label}</p>
                        </div>
                      ))}
                    </div>

                    <button
                      onClick={() => navigate(`/hospital/analytics/${camp._id}`)}
                      className="btn-ghost mt-auto w-full flex items-center justify-center gap-2 text-sm"
                    >
                      <BarChart2 className="w-4 h-4"/> Full Analytics
                    </button>
                  </div>
                </motion.div>
              );
            })}
          </div>
        </div>

      </div>
    </div>
  );
}
