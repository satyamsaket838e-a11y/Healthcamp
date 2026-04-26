import React, { useEffect, useRef } from 'react';
import { motion, useInView } from 'framer-motion';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import {
  Activity, Heart, ShieldPlus, Users, MapPin, CalendarDays,
  BarChart2, CheckCircle2, Clock, ArrowRight, Star, Stethoscope,
  Building2, Zap, LayoutDashboard, LogOut
} from 'lucide-react';

// ── Animation variants ────────────────────────────────────────────────────────
const fadeUp = {
  hidden: { opacity: 0, y: 32 },
  visible: (i = 0) => ({ opacity: 1, y: 0, transition: { delay: i * 0.12, duration: 0.55, ease: 'easeOut' } })
};

const fadeIn = {
  hidden: { opacity: 0 },
  visible: (i = 0) => ({ opacity: 1, transition: { delay: i * 0.1, duration: 0.5 } })
};

// ── Animated counter ──────────────────────────────────────────────────────────
function Counter({ to, suffix = '' }) {
  const ref = useRef(null);
  const isInView = useInView(ref, { once: true });
  const [count, setCount] = React.useState(0);

  useEffect(() => {
    if (!isInView) return;
    let start = 0;
    const step = Math.ceil(to / 60);
    const timer = setInterval(() => {
      start = Math.min(start + step, to);
      setCount(start);
      if (start >= to) clearInterval(timer);
    }, 20);
    return () => clearInterval(timer);
  }, [isInView, to]);

  return <span ref={ref}>{count.toLocaleString()}{suffix}</span>;
}

// ── Section wrapper ───────────────────────────────────────────────────────────
function Section({ children, className = '' }) {
  const ref = useRef(null);
  const isInView = useInView(ref, { once: true, margin: '-80px' });
  return (
    <motion.section
      ref={ref}
      initial="hidden"
      animate={isInView ? 'visible' : 'hidden'}
      className={className}
    >
      {children}
    </motion.section>
  );
}

// ── Feature card ─────────────────────────────────────────────────────────────
function FeatureCard({ icon, title, desc, delay }) {
  return (
    <motion.div
      variants={fadeUp} custom={delay}
      className="p-6 rounded-3xl flex flex-col gap-4 transition-all duration-300 hover:-translate-y-1"
      style={{ background: 'var(--color-surface)', border: '1px solid var(--color-border)', boxShadow: '0 2px 16px rgba(0,0,0,0.05)' }}
    >
      <div className="w-12 h-12 rounded-2xl flex items-center justify-center" style={{ background: 'rgba(74,158,138,0.12)' }}>
        {icon}
      </div>
      <div>
        <h3 className="font-bold text-base mb-1.5" style={{ color: 'var(--color-dark)' }}>{title}</h3>
        <p className="text-sm leading-relaxed" style={{ color: 'var(--color-subtle)' }}>{desc}</p>
      </div>
    </motion.div>
  );
}

// ── Step ─────────────────────────────────────────────────────────────────────
function Step({ num, title, desc, delay }) {
  return (
    <motion.div variants={fadeUp} custom={delay} className="flex gap-5 items-start">
      <div
        className="w-11 h-11 rounded-2xl flex items-center justify-center text-white font-extrabold text-lg shrink-0 shadow-md"
        style={{ background: 'linear-gradient(135deg,#4a9e8a,#3a8a78)' }}
      >
        {num}
      </div>
      <div>
        <h4 className="font-bold text-base mb-1" style={{ color: 'var(--color-dark)' }}>{title}</h4>
        <p className="text-sm leading-relaxed" style={{ color: 'var(--color-subtle)' }}>{desc}</p>
      </div>
    </motion.div>
  );
}

// ── Main Component ────────────────────────────────────────────────────────────
export default function LandingPage() {
  const navigate = useNavigate();
  const { user, logout } = useAuth();

  const dashPath = user ? `/${user.role === 'hospital' ? 'hospital' : 'user'}/dashboard` : '/login';
  const handlePatient  = () => navigate(user ? dashPath : '/register');
  const handleHospital = () => navigate(user ? dashPath : '/register');

  return (
    <div className="min-h-screen overflow-x-hidden" style={{ background: 'var(--color-bg)', color: 'var(--color-dark)' }}>

      {/* ── Navbar — shown only when NOT logged in (global Navbar handles logged-in state) ── */}
      {!user && (
        <nav className="glass-nav w-full sticky top-0 z-50">
          <div className="max-w-7xl mx-auto px-5 sm:px-8 h-16 flex justify-between items-center">
            <div className="flex items-center gap-2.5">
              <div className="w-9 h-9 rounded-xl flex items-center justify-center shadow-sm" style={{ background: 'linear-gradient(135deg,#4a9e8a,#3a8a78)' }}>
                <Activity className="w-5 h-5 text-white" />
              </div>
              <span className="text-lg font-extrabold tracking-tight" style={{ color: 'var(--color-dark)' }}>
                health<span style={{ color: '#4a9e8a' }}>camp</span>
              </span>
            </div>
            <div className="flex items-center gap-3">
              <button
                onClick={() => navigate('/login')}
                className="px-4 py-2 rounded-xl text-sm font-semibold cursor-pointer transition"
                style={{ color: 'var(--color-subtle)' }}
              >
                Login
              </button>
              <button
                onClick={() => navigate('/register')}
                className="btn-primary px-5 py-2 text-sm"
              >
                Get Started
              </button>
            </div>
          </div>
        </nav>
      )}

      {/* ── Hero ────────────────────────────────────────────────────────────── */}
      <div className="relative overflow-hidden">
        {/* Soft background blobs */}
        <div className="pointer-events-none absolute inset-0 overflow-hidden">
          <div style={{ position:'absolute', top:'-15%', left:'-10%', width:'55%', height:'55%', borderRadius:'50%', background:'rgba(74,158,138,0.10)', filter:'blur(100px)' }}/>
          <div style={{ position:'absolute', bottom:'-10%', right:'-10%', width:'45%', height:'45%', borderRadius:'50%', background:'rgba(110,151,200,0.10)', filter:'blur(90px)' }}/>
          <div style={{ position:'absolute', top:'40%', right:'15%', width:'30%', height:'30%', borderRadius:'50%', background:'rgba(201,149,108,0.08)', filter:'blur(70px)' }}/>
        </div>

        <div className="relative max-w-7xl mx-auto px-5 sm:px-8 pt-20 pb-28 flex flex-col lg:flex-row items-center gap-16">

          {/* Left text */}
          <div className="flex-1 text-center lg:text-left space-y-8">

            {/* Badge */}
            <motion.div variants={fadeUp} custom={0} initial="hidden" animate="visible"
              className="inline-flex items-center gap-2 px-4 py-2 rounded-full text-sm font-semibold"
              style={{ background: 'rgba(74,158,138,0.12)', color: '#2d7a6a', border: '1px solid rgba(74,158,138,0.25)' }}
            >
              <Zap className="w-3.5 h-3.5" />
              India's Community Health Network
            </motion.div>

            {/* Headline */}
            <motion.h1 variants={fadeUp} custom={1} initial="hidden" animate="visible"
              className="text-5xl sm:text-6xl lg:text-7xl font-extrabold leading-[1.05] tracking-tight"
            >
              Find Health Camps
              <br />
              <span style={{
                background: 'linear-gradient(135deg,#4a9e8a 0%,#6e97c8 100%)',
                WebkitBackgroundClip: 'text',
                WebkitTextFillColor: 'transparent',
                backgroundClip: 'text'
              }}>
                Near You.
              </span>
            </motion.h1>

            {/* Sub */}
            <motion.p variants={fadeUp} custom={2} initial="hidden" animate="visible"
              className="text-lg sm:text-xl leading-relaxed max-w-lg mx-auto lg:mx-0"
              style={{ color: 'var(--color-subtle)' }}
            >
              healthcamp connects patients with nearby health camps — from blood tests to eye exams. Hospitals publish camps; patients discover, book, and attend with one tap.
            </motion.p>

            {/* CTA Buttons */}
            <motion.div variants={fadeUp} custom={3} initial="hidden" animate="visible"
              className="flex flex-col sm:flex-row gap-4 justify-center lg:justify-start"
            >
              {user ? (
                // Logged in — go to dashboard
                <button
                  onClick={() => navigate(dashPath)}
                  className="btn-primary px-8 py-4 text-base flex items-center justify-center gap-2"
                >
                  <LayoutDashboard className="w-5 h-5" /> Go to Dashboard
                  <ArrowRight className="w-4 h-4" />
                </button>
              ) : (
                // Not logged in — show role CTAs
                <>
                  <button
                    onClick={handlePatient}
                    className="btn-primary px-8 py-4 text-base flex items-center justify-center gap-2"
                  >
                    <Users className="w-5 h-5" /> I'm a Patient
                    <ArrowRight className="w-4 h-4" />
                  </button>
                  <button
                    onClick={handleHospital}
                    className="btn-ghost px-8 py-4 text-base flex items-center justify-center gap-2"
                    style={{ borderRadius: '14px' }}
                  >
                    <Building2 className="w-5 h-5" style={{ color: '#4a9e8a' }} /> I'm a Hospital
                  </button>
                </>
              )}
            </motion.div>

            {/* Social proof */}
            <motion.div variants={fadeIn} custom={4} initial="hidden" animate="visible"
              className="flex items-center gap-4 justify-center lg:justify-start"
            >
              <div className="flex -space-x-2">
                {['#d4ede6','#d9e8f5','#faebd0','#efe9de'].map((bg, i) => (
                  <div key={i} className="w-8 h-8 rounded-full border-2 flex items-center justify-center text-xs font-bold"
                    style={{ background: bg, borderColor: 'var(--color-bg)', color: 'var(--color-dark)' }}>
                    {['S','R','A','M'][i]}
                  </div>
                ))}
              </div>
              <div className="flex items-center gap-1.5 text-sm" style={{ color: 'var(--color-subtle)' }}>
                <div className="flex">
                  {[1,2,3,4,5].map(i => <Star key={i} className="w-3.5 h-3.5 fill-current" style={{ color: '#c9956c' }}/>)}
                </div>
                <span className="font-semibold">4.9</span> · Loved by 2,000+ users
              </div>
            </motion.div>
          </div>

          {/* Right floating UI mockup */}
          <div className="flex-1 w-full relative h-[520px] hidden lg:block">

            {/* Main card */}
            <motion.div
              animate={{ y: [0, -14, 0] }}
              transition={{ duration: 5, repeat: Infinity, ease: 'easeInOut' }}
              className="absolute top-[5%] right-[5%] w-[320px] rounded-3xl overflow-hidden shadow-2xl"
              style={{ background: 'var(--color-surface)', border: '1px solid var(--color-border)' }}
            >
              {/* Mock poster */}
              <div className="h-44 flex items-center justify-center relative overflow-hidden"
                style={{ background: 'linear-gradient(135deg,rgba(74,158,138,0.2),rgba(110,151,200,0.2))' }}>
                <Stethoscope className="w-16 h-16 opacity-20" style={{ color: '#4a9e8a' }}/>
                <div className="absolute top-3 left-3 px-3 py-1 rounded-full text-xs font-bold"
                  style={{ background: '#d4ede6', color: '#1e6652' }}>
                  Active
                </div>
              </div>
              <div className="p-5">
                <h4 className="font-bold text-base mb-1" style={{ color: 'var(--color-dark)' }}>Free Health Checkup</h4>
                <p className="text-xs mb-3" style={{ color: 'var(--color-subtle)' }}>City General Hospital · Nagpur</p>
                <div className="flex gap-2 mb-4">
                  <span className="pill pill-blue"><CalendarDays className="w-3 h-3"/> May 10 → 12</span>
                  <span className="pill pill-blue"><Clock className="w-3 h-3"/> 9:00 – 17:00</span>
                </div>
                <div className="w-full py-2.5 rounded-xl text-sm font-bold text-center"
                  style={{ background: 'linear-gradient(135deg,#4a9e8a,#3a8a78)', color: '#fff' }}>
                  View & Register
                </div>
              </div>
            </motion.div>

            {/* Stats badge */}
            <motion.div
              animate={{ y: [0, 12, 0] }}
              transition={{ duration: 4.5, repeat: Infinity, ease: 'easeInOut', delay: 0.8 }}
              className="absolute bottom-[28%] left-[-2%] rounded-2xl px-5 py-4 shadow-xl flex items-center gap-4"
              style={{ background: 'var(--color-surface)', border: '1px solid var(--color-border)' }}
            >
              <div className="w-10 h-10 rounded-2xl flex items-center justify-center" style={{ background: 'rgba(74,158,138,0.12)' }}>
                <BarChart2 className="w-5 h-5" style={{ color: '#4a9e8a' }}/>
              </div>
              <div>
                <p className="text-xs font-bold" style={{ color: 'var(--color-subtle)' }}>Total Registrations</p>
                <p className="text-2xl font-extrabold" style={{ color: 'var(--color-dark)' }}>2,847</p>
              </div>
            </motion.div>

            {/* Check badge */}
            <motion.div
              animate={{ y: [0, -10, 0] }}
              transition={{ duration: 6, repeat: Infinity, ease: 'easeInOut', delay: 1.5 }}
              className="absolute top-[55%] right-[-4%] rounded-2xl px-4 py-3 shadow-xl flex items-center gap-3"
              style={{ background: 'var(--color-surface)', border: '1px solid var(--color-border)' }}
            >
              <CheckCircle2 className="w-5 h-5" style={{ color: '#4a9e8a' }}/>
              <p className="text-sm font-bold" style={{ color: 'var(--color-dark)' }}>Registered! 🎉</p>
            </motion.div>

            {/* Map pin badge */}
            <motion.div
              animate={{ y: [0, 8, 0] }}
              transition={{ duration: 5.5, repeat: Infinity, ease: 'easeInOut', delay: 2 }}
              className="absolute bottom-[10%] right-[20%] rounded-2xl px-4 py-3 shadow-xl flex items-center gap-3"
              style={{ background: 'var(--color-surface)', border: '1px solid var(--color-border)' }}
            >
              <MapPin className="w-4 h-4" style={{ color: '#4a9e8a' }}/>
              <p className="text-xs font-bold" style={{ color: 'var(--color-subtle)' }}>3 camps within 5 km</p>
            </motion.div>
          </div>
        </div>
      </div>

      {/* ── Stats Bar ────────────────────────────────────────────────────────── */}
      <Section className="py-14 px-5 sm:px-8" style={{ borderTop: '1px solid var(--color-border)', borderBottom: '1px solid var(--color-border)', background: 'var(--color-surface)' }}>
        <div className="max-w-5xl mx-auto grid grid-cols-2 sm:grid-cols-4 gap-8 text-center">
          {[
            { val: 120,  suf: '+', label: 'Hospitals Onboarded' },
            { val: 5000, suf: '+', label: 'Patients Registered' },
            { val: 340,  suf: '+', label: 'Camps Organised' },
            { val: 28,   suf: '',  label: 'Cities Covered' },
          ].map((s, i) => (
            <motion.div key={i} variants={fadeUp} custom={i}>
              <p className="text-4xl font-extrabold" style={{ color: 'var(--color-dark)' }}>
                <Counter to={s.val} suffix={s.suf}/>
              </p>
              <p className="text-sm font-semibold mt-1" style={{ color: 'var(--color-subtle)' }}>{s.label}</p>
            </motion.div>
          ))}
        </div>
      </Section>

      {/* ── Features ─────────────────────────────────────────────────────────── */}
      <Section className="py-24 px-5 sm:px-8">
        <div className="max-w-6xl mx-auto">
          <motion.div variants={fadeUp} custom={0} className="text-center mb-14">
            <p className="text-sm font-bold uppercase tracking-widest mb-3" style={{ color: '#4a9e8a' }}>What We Offer</p>
            <h2 className="text-4xl sm:text-5xl font-extrabold tracking-tight" style={{ color: 'var(--color-dark)' }}>
              Everything You Need,<br/>In One Place
            </h2>
            <p className="text-base mt-4 max-w-xl mx-auto" style={{ color: 'var(--color-subtle)' }}>
              From discovering local health services to managing hospital operations — healthcamp handles it all.
            </p>
          </motion.div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
            {[
              { icon: <MapPin className="w-6 h-6" style={{color:'#4a9e8a'}}/>, title: 'Location-Based Discovery', desc: 'Instantly find health camps within 50 km of your current location using our smart geolocation engine.' },
              { icon: <CalendarDays className="w-6 h-6" style={{color:'#4a9e8a'}}/>, title: 'Date-Specific Booking', desc: 'Choose the exact day you want to attend. Reschedule or cancel with a single tap — no friction.' },
              { icon: <ShieldPlus className="w-6 h-6" style={{color:'#4a9e8a'}}/>, title: 'Verified Health Providers', desc: 'Every hospital on our platform is verified. You can trust the services listed are real and available.' },
              { icon: <BarChart2 className="w-6 h-6" style={{color:'#6e97c8'}}/>, title: 'Hospital Analytics', desc: 'Hospitals get real-time dashboards with per-day attendance, cancellation rates, and reschedule counts.' },
              { icon: <Heart className="w-6 h-6" style={{color:'#c9956c'}}/>, title: 'Multiple Services', desc: 'Blood tests, eye exams, dental checks, vaccinations — filter camps by the specific service you need.' },
              { icon: <Zap className="w-6 h-6" style={{color:'#4a9e8a'}}/>, title: 'Instant Registration', desc: 'Register for a camp in under 30 seconds. Receive confirmation immediately with all camp details.' },
            ].map((f, i) => (
              <FeatureCard key={i} {...f} delay={i} />
            ))}
          </div>
        </div>
      </Section>

      {/* ── How it Works ─────────────────────────────────────────────────────── */}
      <Section className="py-24 px-5 sm:px-8" style={{ background: 'var(--color-surface)', borderTop: '1px solid var(--color-border)', borderBottom: '1px solid var(--color-border)' }}>
        <div className="max-w-5xl mx-auto">
          <motion.div variants={fadeUp} custom={0} className="text-center mb-14">
            <p className="text-sm font-bold uppercase tracking-widest mb-3" style={{ color: '#4a9e8a' }}>Simple Process</p>
            <h2 className="text-4xl sm:text-5xl font-extrabold tracking-tight" style={{ color: 'var(--color-dark)' }}>Get Care in 3 Steps</h2>
          </motion.div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-16 items-center">
            {/* For Patients */}
            <div className="space-y-8">
              <motion.p variants={fadeUp} custom={0} className="text-xs font-bold uppercase tracking-widest" style={{ color: '#6e97c8' }}>
                For Patients
              </motion.p>
              <Step num="1" title="Sign up as a Patient" desc="Create a free account in 30 seconds. No forms, no hassle." delay={1}/>
              <Step num="2" title="Discover Nearby Camps" desc="Set your location and see all active health camps within 50 km, updated live." delay={2}/>
              <Step num="3" title="Pick a Date & Register" desc="Choose any available day, confirm your booking, and attend. You can reschedule anytime." delay={3}/>
            </div>

            {/* For Hospitals */}
            <div className="space-y-8">
              <motion.p variants={fadeUp} custom={0} className="text-xs font-bold uppercase tracking-widest" style={{ color: '#4a9e8a' }}>
                For Hospitals
              </motion.p>
              <Step num="1" title="Register Your Hospital" desc="Sign up as a Hospital and verify your account. Get instant access to the dashboard." delay={1}/>
              <Step num="2" title="Publish a Camp" desc="Add your camp's details, schedule, poster, and services. It's live in seconds." delay={2}/>
              <Step num="3" title="Track & Manage" desc="Monitor registrations per day, view analytics, cancel or update camps from your dashboard." delay={3}/>
            </div>
          </div>
        </div>
      </Section>

      {/* ── Final CTA ─────────────────────────────────────────────────────────── */}
      <Section className="py-28 px-5 sm:px-8">
        <div className="max-w-3xl mx-auto text-center">
          <motion.div variants={fadeUp} custom={0}
            className="inline-flex items-center gap-2 px-4 py-2 rounded-full text-sm font-semibold mb-6"
            style={{ background: 'rgba(74,158,138,0.12)', color: '#2d7a6a', border: '1px solid rgba(74,158,138,0.25)' }}
          >
            <CheckCircle2 className="w-4 h-4"/> Free to join · No credit card required
          </motion.div>

          <motion.h2 variants={fadeUp} custom={1}
            className="text-4xl sm:text-5xl font-extrabold tracking-tight mb-6"
            style={{ color: 'var(--color-dark)' }}
          >
            Ready to Take Charge of Your Health?
          </motion.h2>

          <motion.p variants={fadeUp} custom={2}
            className="text-lg mb-10 max-w-xl mx-auto"
            style={{ color: 'var(--color-subtle)' }}
          >
            Join thousands of patients discovering free and subsidised health camps every day across India.
          </motion.p>

          <motion.div variants={fadeUp} custom={3} className="flex flex-col sm:flex-row gap-4 justify-center">
            {user ? (
              <button
                onClick={() => navigate(dashPath)}
                className="btn-primary px-10 py-4 text-base flex items-center justify-center gap-2"
              >
                <LayoutDashboard className="w-5 h-5"/> Go to Dashboard <ArrowRight className="w-4 h-4"/>
              </button>
            ) : (
              <>
                <button
                  onClick={() => navigate('/register')}
                  className="btn-primary px-10 py-4 text-base flex items-center justify-center gap-2"
                >
                  <Users className="w-5 h-5"/> Join as Patient <ArrowRight className="w-4 h-4"/>
                </button>
                <button
                  onClick={() => navigate('/register')}
                  className="btn-ghost px-10 py-4 text-base flex items-center justify-center gap-2"
                  style={{ borderRadius: '14px' }}
                >
                  <Building2 className="w-5 h-5" style={{ color: '#4a9e8a' }}/> Join as Hospital
                </button>
              </>
            )}
          </motion.div>
        </div>
      </Section>

      {/* ── Footer ────────────────────────────────────────────────────────────── */}
      <footer style={{ borderTop: '1px solid var(--color-border)', background: 'var(--color-surface)' }}>
        <div className="max-w-7xl mx-auto px-5 sm:px-8 py-10 flex flex-col sm:flex-row items-center justify-between gap-4">
          <div className="flex items-center gap-2.5">
            <div className="w-8 h-8 rounded-xl flex items-center justify-center" style={{ background: 'linear-gradient(135deg,#4a9e8a,#3a8a78)' }}>
              <Activity className="w-4 h-4 text-white"/>
            </div>
            <span className="font-extrabold tracking-tight" style={{ color: 'var(--color-dark)' }}>
              health<span style={{ color: '#4a9e8a' }}>camp</span>
            </span>
          </div>
          <p className="text-sm" style={{ color: 'var(--color-subtle)' }}>
            © {new Date().getFullYear()} healthcamp. Bringing healthcare closer to everyone.
          </p>
          <div className="flex gap-4">
            <button onClick={() => navigate('/login')} className="text-sm font-semibold cursor-pointer" style={{ color: 'var(--color-subtle)' }}>Login</button>
            <button onClick={() => navigate('/register')} className="text-sm font-semibold cursor-pointer" style={{ color: '#4a9e8a' }}>Get Started</button>
          </div>
        </div>
      </footer>

    </div>
  );
}
