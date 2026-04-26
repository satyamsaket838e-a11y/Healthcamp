import React, { useEffect, useState, useRef, useMemo } from 'react';
import { MapContainer, TileLayer, Marker, Popup, useMap, useMapEvents, Circle } from 'react-leaflet';
import axios from 'axios';
import { MapPin, LocateFixed, X, CalendarDays, Clock, Building2, Stethoscope, ArrowRight, CheckCircle2 } from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';

function Recenter({ lat, lng }) {
  const map = useMap();
  useEffect(() => { map.setView([lat, lng]); }, [lat, lng, map]);
  return null;
}

function DraggableMarker({ position, setPosition }) {
  const markerRef = useRef(null);
  useMapEvents({ click(e) { setPosition([e.latlng.lat, e.latlng.lng]); } });
  const eventHandlers = useMemo(() => ({
    dragend() {
      const m = markerRef.current;
      if (m) { const { lat, lng } = m.getLatLng(); setPosition([lat, lng]); }
    },
  }), [setPosition]);
  return (
    <Marker draggable eventHandlers={eventHandlers} position={position} ref={markerRef}>
      <Popup><span className="font-semibold">Search area</span><br/>Drag or click to move.</Popup>
    </Marker>
  );
}

export default function UserDashboard() {
  const navigate = useNavigate();
  const [camps, setCamps] = useState([]);
  const [isMapOpen, setIsMapOpen] = useState(false);
  const [loading, setLoading] = useState(true);
  const [position, setPosition] = useState([20.5937, 78.9629]);
  // Set of camp IDs the user has already registered for
  const [registeredCampIds, setRegisteredCampIds] = useState(new Set());

  // Load user's existing registrations to show badge on cards
  useEffect(() => {
    axios.get('/api/registrations/my').then(res => {
      const activeRegs = (res.data.data || []).filter(r => r.status !== 'cancelled');
      const ids = new Set(activeRegs.map(r => r.camp?._id));
      setRegisteredCampIds(ids);
    }).catch(() => {});
  }, []);

  useEffect(() => {
    axios.get('/api/users/me').then(res => {
      const srv = res.data.data;
      if (srv.location?.coordinates?.[0] !== 0)
        setPosition([srv.location.coordinates[1], srv.location.coordinates[0]]);
    }).catch(() => {});
  }, []);

  useEffect(() => {
    setLoading(true);
    axios.get(`/api/camps/nearest?longitude=${position[1]}&latitude=${position[0]}`)
      .then(res => setCamps(res.data.data || []))
      .finally(() => setLoading(false));
  }, [position]);

  const useLiveLocation = () => {
    if (!navigator.geolocation) return alert('Geolocation not supported.');
    navigator.geolocation.getCurrentPosition(
      pos => setPosition([pos.coords.latitude, pos.coords.longitude]),
      () => alert('Could not get your location.')
    );
  };

  const saveLocation = async () => {
    await axios.put('/api/users/location', { longitude: position[1], latitude: position[0] });
    alert('Location saved!');
  };

  return (
    <div className="min-h-screen pb-40" style={{background:'var(--color-bg)'}}>

      {/* Header */}
      <div className="max-w-5xl mx-auto px-5 sm:px-8 pt-8 pb-5">
        <h1 className="section-title">Discover Camps</h1>
        <p className="section-subtitle mt-1">
          Health camps within 50 km of your pin ·&nbsp;
          <span className="font-semibold" style={{color:'#4a9e8a'}}>{loading ? '…' : camps.length} found</span>
        </p>
      </div>

      {/* Grid */}
      <div className="max-w-5xl mx-auto px-5 sm:px-8">

        {/* Skeleton */}
        {loading && (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
            {[1,2,3].map(n => (
              <div key={n} className="card p-4 space-y-3">
                <div className="skeleton h-40 w-full rounded-xl"/>
                <div className="skeleton h-4 w-3/4"/>
                <div className="skeleton h-3 w-1/2"/>
              </div>
            ))}
          </div>
        )}

        {/* Empty */}
        {!loading && camps.length === 0 && (
          <div className="card p-16 text-center" style={{color:'var(--color-subtle)'}}>
            <MapPin className="w-12 h-12 mx-auto mb-4 opacity-25"/>
            <p className="font-semibold text-lg" style={{color:'var(--color-dark)'}}>No camps nearby</p>
            <p className="text-sm mt-1">Move your search pin to explore a different area.</p>
          </div>
        )}

        {/* Cards */}
        {!loading && (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
            {camps.map((camp, i) => {
              const alreadyRegistered = registeredCampIds.has(camp._id);
              return (
                <motion.div
                  key={camp._id}
                  initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: i * 0.07, ease: 'easeOut' }}
                  className="card overflow-hidden flex flex-col"
                >
                  {/* Poster */}
                  <div className="relative">
                    {camp.poster
                      ? <img src={camp.poster} alt={camp.name} className="w-full h-44 object-cover"/>
                      : <div className="w-full h-44 flex items-center justify-center" style={{background:'linear-gradient(135deg,rgba(74,158,138,0.1),rgba(110,151,200,0.1))'}}>
                          <Stethoscope className="w-12 h-12 opacity-25" style={{color:'#4a9e8a'}}/>
                        </div>
                    }
                    {/* Already registered badge */}
                    {alreadyRegistered && (
                      <div className="absolute top-3 left-3 flex items-center gap-1.5 px-3 py-1.5 rounded-full text-xs font-bold shadow-md"
                        style={{background:'#d4ede6', color:'#1e6652', border:'1px solid #b5ddd2'}}>
                        <CheckCircle2 className="w-3.5 h-3.5"/> Registered
                      </div>
                    )}
                  </div>

                  <div className="p-5 flex flex-col flex-1">
                    <h3 className="font-bold text-base leading-snug mb-1" style={{color:'var(--color-dark)'}}>{camp.name}</h3>
                    <p className="text-xs mb-3 line-clamp-2 leading-relaxed" style={{color:'var(--color-subtle)'}}>{camp.description}</p>

                    <div className="flex flex-col gap-1.5 mb-4">
                      <div className="flex items-center gap-2 text-xs" style={{color:'var(--color-subtle)'}}>
                        <CalendarDays className="w-3.5 h-3.5 shrink-0" style={{color:'#4a9e8a'}}/>
                        <span>{camp.startDate?.substring(0,10)} → {camp.endDate?.substring(0,10)}</span>
                      </div>
                      <div className="flex items-center gap-2 text-xs" style={{color:'var(--color-subtle)'}}>
                        <Clock className="w-3.5 h-3.5 shrink-0" style={{color:'#4a9e8a'}}/>
                        <span>{camp.startTime} – {camp.endTime}</span>
                      </div>
                      <div className="flex items-center gap-2 text-xs" style={{color:'var(--color-subtle)'}}>
                        <Building2 className="w-3.5 h-3.5 shrink-0" style={{color:'#4a9e8a'}}/>
                        <span>{camp.hospital?.name || 'Local Hospital'}</span>
                      </div>
                    </div>

                    {/* CTA */}
                    <button
                      onClick={() => navigate(`/user/camp/${camp._id}`)}
                      className="mt-auto w-full py-3 rounded-2xl text-sm font-bold flex items-center justify-center gap-2 cursor-pointer transition"
                      style={alreadyRegistered
                        ? {background:'rgba(74,158,138,0.12)', color:'#2d7a6a', border:'1.5px solid rgba(74,158,138,0.3)'}
                        : {background:'linear-gradient(135deg,#4a9e8a,#3a8a78)', color:'#fff', boxShadow:'0 4px 14px rgba(74,158,138,0.28)'}}
                    >
                      {alreadyRegistered
                        ? <><CheckCircle2 className="w-4 h-4"/> View / Manage</>
                        : <><span>View & Register</span><ArrowRight className="w-4 h-4"/></>
                      }
                    </button>
                  </div>
                </motion.div>
              );
            })}
          </div>
        )}
      </div>

      {/* ── Floating Map Widget ─────────────────────────────── */}
      <div className="fixed bottom-6 right-5 sm:right-8 z-50 flex flex-col gap-3 items-end">
        <AnimatePresence>
          {isMapOpen && (
            <motion.div
              key="map-panel"
              initial={{ opacity: 0, scale: 0.9, y: 12 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.9, y: 12 }}
              transition={{ ease: 'easeOut', duration: 0.2 }}
              className="w-[88vw] max-w-sm rounded-3xl overflow-hidden shadow-2xl"
              style={{background:'var(--color-surface)', border:'1px solid var(--color-border)'}}
            >
              <div className="px-4 py-3 flex justify-between items-center" style={{borderBottom:'1px solid var(--color-border)'}}>
                <span className="text-sm font-bold" style={{color:'var(--color-dark)'}}>Set Search Location</span>
                <div className="flex items-center gap-2">
                  <button onClick={useLiveLocation} className="flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-bold cursor-pointer transition" style={{background:'rgba(74,158,138,0.12)',color:'#4a9e8a'}}>
                    <LocateFixed className="w-3.5 h-3.5"/> Live GPS
                  </button>
                  <button onClick={saveLocation} className="px-3 py-1.5 rounded-xl text-xs font-bold text-white cursor-pointer hover:opacity-90 transition" style={{background:'#4a9e8a'}}>
                    Save
                  </button>
                  <button onClick={() => setIsMapOpen(false)} className="w-7 h-7 rounded-full flex items-center justify-center cursor-pointer" style={{background:'var(--color-muted)',color:'var(--color-subtle)'}}>
                    <X className="w-3.5 h-3.5"/>
                  </button>
                </div>
              </div>
              <div className="h-72">
                <MapContainer center={position} zoom={6} style={{height:'100%',width:'100%'}}>
                  <TileLayer url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"/>
                  <Recenter lat={position[0]} lng={position[1]}/>
                  <DraggableMarker position={position} setPosition={setPosition}/>
                  <Circle center={position} radius={50000} pathOptions={{color:'#4a9e8a',fillColor:'#4a9e8a',fillOpacity:0.08}}/>
                </MapContainer>
              </div>
              <div className="px-4 py-2 text-xs font-mono" style={{background:'var(--color-muted)',color:'var(--color-subtle)'}}>
                📍 {position[0].toFixed(4)}°N, {position[1].toFixed(4)}°E
              </div>
            </motion.div>
          )}
        </AnimatePresence>

        <motion.button
          whileHover={{ scale: 1.07 }} whileTap={{ scale: 0.95 }}
          onClick={() => setIsMapOpen(v => !v)}
          className="w-14 h-14 rounded-2xl flex items-center justify-center cursor-pointer"
          style={{background:'linear-gradient(135deg,#4a9e8a,#3a8a78)', boxShadow:'0 6px 24px rgba(74,158,138,0.42)'}}
        >
          <MapPin className="w-6 h-6 text-white"/>
        </motion.button>
      </div>
    </div>
  );
}
