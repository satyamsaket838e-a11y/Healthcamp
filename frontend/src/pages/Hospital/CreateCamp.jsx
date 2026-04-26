import React, { useState } from 'react';
import axios from 'axios';
import { useNavigate } from 'react-router-dom';
import { MapContainer, TileLayer, Marker, useMapEvents } from 'react-leaflet';
import { ImagePlus, Stethoscope } from 'lucide-react';

function LocationPicker({ position, setPosition }) {
  useMapEvents({ click(e) { setPosition([e.latlng.lat, e.latlng.lng]); } });
  return position === null ? null : <Marker position={position} />;
}

export default function CreateCamp() {
  const navigate = useNavigate();
  const [formData, setFormData] = useState({ name:'', description:'', startDate:'', endDate:'', startTime:'', endTime:'', services:'' });
  const [posterFile, setPosterFile] = useState(null);
  const [posterPreview, setPosterPreview] = useState(null);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [position, setPosition] = useState([20.5937, 78.9629]);

  const set = (field) => (e) => setFormData(prev => ({ ...prev, [field]: e.target.value }));

  const handlePosterChange = (e) => {
    const file = e.target.files[0];
    if (!file) return;
    setPosterFile(file);
    setPosterPreview(URL.createObjectURL(file));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setIsSubmitting(true);
    try {
      const payload = new FormData();
      Object.entries(formData).forEach(([k,v]) => payload.append(k,v));
      payload.append('longitude', position[1]);
      payload.append('latitude', position[0]);
      if (posterFile) payload.append('poster', posterFile);
      await axios.post('/api/camps', payload, { headers:{'Content-Type':'multipart/form-data'} });
      navigate('/hospital/dashboard');
    } catch (err) {
      alert(err.response?.data?.message || err.message);
    } finally { setIsSubmitting(false); }
  };

  return (
    <div className="min-h-screen px-5 py-8 sm:px-8 pb-24" style={{background:'var(--color-bg)'}}>
      <div className="max-w-3xl mx-auto space-y-6">

        <div>
          <h1 className="section-title">Create New Camp</h1>
          <p className="section-subtitle mt-1">Fill in the details and upload a poster for your health camp.</p>
        </div>

        <form onSubmit={handleSubmit} className="card p-6 sm:p-8 space-y-6">

          {/* Poster */}
          <div>
            <label className="input-label">Camp Poster</label>
            <label className="mt-1 flex flex-col items-center justify-center w-full h-52 rounded-2xl cursor-pointer overflow-hidden relative transition-all"
              style={{border:'2px dashed var(--color-border)', background:'var(--color-muted)'}}>
              {posterPreview
                ? <img src={posterPreview} alt="Preview" className="absolute inset-0 w-full h-full object-cover rounded-2xl"/>
                : <div className="flex flex-col items-center gap-3" style={{color:'var(--color-subtle)'}}>
                    <ImagePlus className="w-10 h-10"/>
                    <span className="text-sm font-semibold">Click to upload a poster</span>
                    <span className="text-xs" style={{color:'var(--color-faint)'}}>JPG, PNG or WEBP · max 10 MB</span>
                  </div>
              }
              <input type="file" accept="image/*" className="sr-only" onChange={handlePosterChange}/>
            </label>
          </div>

          {/* Name */}
          <div>
            <label className="input-label">Camp Name</label>
            <input required type="text" className="input-field mt-1" placeholder="e.g. Free Health Checkup Camp" value={formData.name} onChange={set('name')}/>
          </div>

          {/* Description */}
          <div>
            <label className="input-label">Description</label>
            <textarea required rows={3} className="input-field mt-1 resize-none" placeholder="Brief overview of the camp…" value={formData.description} onChange={set('description')}/>
          </div>

          {/* Services */}
          <div>
            <label className="input-label">Services (comma separated)</label>
            <input required type="text" className="input-field mt-1" placeholder="Blood Test, Eye Exam, Dental Checkup" value={formData.services} onChange={set('services')}/>
          </div>

          {/* Dates & Times */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
            <div><label className="input-label">Start Date</label><input required type="date" className="input-field mt-1" value={formData.startDate} onChange={set('startDate')}/></div>
            <div><label className="input-label">End Date</label><input required type="date" className="input-field mt-1" value={formData.endDate} onChange={set('endDate')}/></div>
            <div><label className="input-label">Start Time</label><input required type="time" className="input-field mt-1" value={formData.startTime} onChange={set('startTime')}/></div>
            <div><label className="input-label">End Time</label><input required type="time" className="input-field mt-1" value={formData.endTime} onChange={set('endTime')}/></div>
          </div>

          {/* Map */}
          <div>
            <label className="input-label">Camp Location · Click to drop pin</label>
            <div className="mt-2 rounded-2xl overflow-hidden h-72 shadow-sm" style={{border:'1px solid var(--color-border)'}}>
              <MapContainer center={position} zoom={5} style={{height:'100%',width:'100%'}}>
                <TileLayer url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"/>
                <LocationPicker position={position} setPosition={setPosition}/>
              </MapContainer>
            </div>
            <p className="text-xs font-mono mt-2" style={{color:'var(--color-faint)'}}>
              📍 {position[0].toFixed(5)}, {position[1].toFixed(5)}
            </p>
          </div>

          <button type="submit" disabled={isSubmitting} className="btn-primary w-full py-4 text-base">
            {isSubmitting ? 'Publishing…' : 'Publish Camp'}
          </button>
        </form>
      </div>
    </div>
  );
}
