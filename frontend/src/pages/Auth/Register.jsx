import React, { useState } from 'react';
import { useNavigate, useSearchParams } from 'react-router-dom';
import { motion } from 'framer-motion';
import { Activity, Mail, Lock, User, MapPin } from 'lucide-react';
import axios from 'axios';
import { useAuth } from '../../context/AuthContext';

export default function Register() {
  const [searchParams] = useSearchParams();
  const defaultRole = searchParams.get('role') || 'user';
  
  const navigate = useNavigate();
  const { login } = useAuth();
  
  const [formData, setFormData] = useState({
    name: '',
    email: '',
    password: '',
    role: defaultRole
  });
  const [location, setLocation] = useState(null);
  const [error, setError] = useState('');

  const getLocation = () => {
    if (navigator.geolocation) {
      navigator.geolocation.getCurrentPosition(
        (position) => {
          setLocation({
            longitude: position.coords.longitude,
            latitude: position.coords.latitude
          });
        },
        (err) => {
          setError("Geolocation failed. Please allow location access.");
        }
      );
    } else {
      setError("Geolocation is not supported by this browser.");
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (formData.role === 'user' && !location) {
      setError("Please allow location access so we can find nearby camps.");
      return;
    }
    
    try {
      const payload = { ...formData, ...location };
      const res = await axios.post('/api/auth/register', payload);
      login(res.data);
      if (res.data.role === 'hospital') {
        navigate('/hospital/dashboard');
      } else {
        navigate('/user/dashboard');
      }
    } catch (err) {
      setError(err.response?.data?.message || err.message);
    }
  };

  return (
    <div className="min-h-screen bg-light flex items-center justify-center p-4 relative overflow-hidden">
      <div className="absolute top-1/4 left-1/4 w-96 h-96 bg-primary/20 rounded-full blur-[100px]" />
      <div className="absolute bottom-1/4 right-1/4 w-96 h-96 bg-secondary/20 rounded-full blur-[100px]" />

      <motion.div 
        initial={{ y: 20, opacity: 0 }}
        animate={{ y: 0, opacity: 1 }}
        className="w-full max-w-md glass p-8 rounded-3xl relative z-10"
      >
        <div className="flex justify-center mb-6">
          <Activity className="w-12 h-12 text-primary" />
        </div>
        <h2 className="text-3xl font-bold text-center mb-8 text-dark">Join healthcamp</h2>
        
        {error && (
          <div className="bg-red-100 text-red-600 p-3 rounded-xl mb-4 text-sm text-center">
            {error}
          </div>
        )}

        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="flex bg-white/50 rounded-xl p-1 border border-slate-200">
            <button
              type="button"
              className={`flex-1 py-2 rounded-lg font-medium transition-colors ${formData.role === 'user' ? 'bg-primary text-white shadow' : 'text-slate-600'}`}
              onClick={() => setFormData({...formData, role: 'user'})}
            >
              Patient
            </button>
            <button
              type="button"
              className={`flex-1 py-2 rounded-lg font-medium transition-colors ${formData.role === 'hospital' ? 'bg-secondary text-white shadow' : 'text-slate-600'}`}
              onClick={() => setFormData({...formData, role: 'hospital'})}
            >
              Hospital
            </button>
          </div>

          <div className="relative">
            <User className="absolute left-3 top-3 w-5 h-5 text-slate-400" />
            <input 
              type="text" 
              placeholder="Full Name"
              required
              className="w-full pl-10 pr-4 py-3 rounded-xl border border-slate-200 bg-white/50 focus:bg-white focus:outline-none focus:ring-2 focus:ring-primary/50 transition-all"
              value={formData.name}
              onChange={(e) => setFormData({...formData, name: e.target.value})}
            />
          </div>

          <div className="relative">
            <Mail className="absolute left-3 top-3 w-5 h-5 text-slate-400" />
            <input 
              type="email" 
              placeholder="Email Address"
              required
              className="w-full pl-10 pr-4 py-3 rounded-xl border border-slate-200 bg-white/50 focus:bg-white focus:outline-none focus:ring-2 focus:ring-primary/50 transition-all"
              value={formData.email}
              onChange={(e) => setFormData({...formData, email: e.target.value})}
            />
          </div>

          <div className="relative">
            <Lock className="absolute left-3 top-3 w-5 h-5 text-slate-400" />
            <input 
              type="password" 
              placeholder="Password"
              required
              className="w-full pl-10 pr-4 py-3 rounded-xl border border-slate-200 bg-white/50 focus:bg-white focus:outline-none focus:ring-2 focus:ring-primary/50 transition-all"
              value={formData.password}
              onChange={(e) => setFormData({...formData, password: e.target.value})}
            />
          </div>

          {formData.role === 'user' && (
            <div className="p-4 bg-blue-50 border border-blue-100 rounded-xl flex items-center justify-between">
              <div className="flex items-center gap-2">
                 <MapPin className="text-secondary w-5 h-5" />
                 <span className="text-sm font-medium text-slate-700">
                    {location ? "Location tracked!" : "Geo-Location required"}
                 </span>
              </div>
              {!location && (
                <button type="button" onClick={getLocation} className="text-xs bg-secondary text-white px-3 py-1 rounded shadow cursor-pointer">
                  Allow
                </button>
              )}
            </div>
          )}

          <button 
            type="submit" 
            className="w-full py-3 bg-dark text-white rounded-xl font-bold shadow-lg hover:shadow-xl hover:bg-slate-800 transition-all cursor-pointer"
          >
            Create Account
          </button>
          
          <p className="text-center text-sm text-slate-600">
            Already have an account? <span onClick={() => navigate('/login')} className="text-primary font-bold cursor-pointer">Login</span>
          </p>
        </form>
      </motion.div>
    </div>
  );
}
