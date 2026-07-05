import React, { useState } from 'react';
import { Shield, Sparkles, Wind, Heart, Eye, ArrowRight, User, Mail, Lock } from 'lucide-react';

interface OnboardingProps {
  onComplete: (user: { name: string; email: string }) => void;
}

export default function Onboarding({ onComplete }: OnboardingProps) {
  const [step, setStep] = useState<'welcome' | 'features' | 'auth'>('welcome');
  const [authMode, setAuthMode] = useState<'login' | 'register' | 'forgot'>('login');
  
  // Form states
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [forgotSuccess, setForgotSuccess] = useState(false);

  const [activeSlide, setActiveSlide] = useState(0);

  const slides = [
    {
      title: "Real-time AI Micro-Climate Sentinel",
      desc: "Connects with low-cost ESP32 BLE hardware to evaluate particle deposits right in your immediate airspace, blending satellite coordinates with government statistics.",
      icon: Wind,
      color: "from-teal-400 to-emerald-500",
    },
    {
      title: "Cleanest Route Planner",
      desc: "Plots your commute using microclimate spatial intelligence, mapping path exposure indices to reduce particulate inhalation by up to 45%.",
      icon: Shield,
      color: "from-cyan-400 to-blue-500",
    },
    {
      title: "Personal Health Passport",
      desc: "Select tailored modes for asthma, allergies, pregnancy, senior citizens, and children. Track cumulative daily exposure profiles using elegant data matrices.",
      icon: Heart,
      color: "from-pink-400 to-rose-500",
    }
  ];

  const handleNext = () => {
    if (step === 'welcome') {
      setStep('features');
    } else if (step === 'features') {
      if (activeSlide < slides.length - 1) {
        setActiveSlide(activeSlide + 1);
      } else {
        setStep('auth');
      }
    }
  };

  const handleSkip = () => {
    setStep('auth');
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setError('');

    if (authMode === 'login') {
      if (!email || !password) {
        setError('Please enter your email and password');
        return;
      }
      onComplete({
        name: email.split('@')[0].toUpperCase(),
        email: email
      });
    } else if (authMode === 'register') {
      if (!name || !email || !password) {
        setError('Please complete all registration fields');
        return;
      }
      onComplete({ name, email });
    } else {
      if (!email) {
        setError('Please enter your email address');
        return;
      }
      setForgotSuccess(true);
      setTimeout(() => {
        setForgotSuccess(false);
        setAuthMode('login');
      }, 3000);
    }
  };

  const handleGoogleLogin = () => {
    onComplete({
      name: "Alex Rivera",
      email: "alex.rivera@gmail.com"
    });
  };

  return (
    <div className="min-h-screen bg-slate-950 text-slate-100 flex items-center justify-center p-4 relative overflow-hidden font-sans">
      {/* Background glowing decorations */}
      <div className="absolute top-1/4 left-1/4 w-96 h-96 bg-emerald-500/10 rounded-full blur-3xl animate-pulse"></div>
      <div className="absolute bottom-1/4 right-1/4 w-96 h-96 bg-cyan-500/10 rounded-full blur-3xl animate-pulse"></div>

      <div className="max-w-md w-full bg-slate-900/80 backdrop-blur-xl border border-slate-800/80 rounded-3xl overflow-hidden shadow-2xl relative z-10 p-8">
        
        {/* LOGO */}
        <div className="flex items-center justify-center gap-2 mb-8">
          <div className="w-12 h-12 bg-gradient-to-tr from-emerald-400 via-cyan-400 to-indigo-500 rounded-2xl flex items-center justify-center shadow-lg shadow-emerald-500/20">
            <Wind className="w-6 h-6 text-slate-950 animate-bounce" />
          </div>
          <div>
            <h1 className="text-2xl font-black tracking-tight bg-gradient-to-r from-emerald-400 via-cyan-300 to-indigo-400 bg-clip-text text-transparent">
              CleanAir Guardian
            </h1>
            <p className="text-[10px] font-mono tracking-widest text-emerald-400 uppercase">Environmental AI Sentinel</p>
          </div>
        </div>

        {/* STEP 1: WELCOME SCREEN */}
        {step === 'welcome' && (
          <div className="text-center space-y-6">
            <div className="relative inline-block">
              <span className="absolute -inset-1 rounded-full bg-gradient-to-r from-emerald-400 to-cyan-400 blur opacity-30 animate-pulse"></span>
              <div className="relative w-24 h-24 bg-slate-850 border border-slate-750 rounded-full flex items-center justify-center mx-auto text-emerald-400">
                <Sparkles className="w-10 h-10 animate-spin-slow" />
              </div>
            </div>

            <div className="space-y-3">
              <h2 className="text-3xl font-bold tracking-tight text-white">Breathe Safer.</h2>
              <p className="text-slate-400 text-sm leading-relaxed">
                Empowering individuals with hyper-local IoT air quality metrics and AI spatial intelligence, while aiding municipal action grids.
              </p>
            </div>

            <button
              onClick={handleNext}
              className="w-full bg-gradient-to-r from-emerald-400 via-cyan-400 to-indigo-500 hover:opacity-90 text-slate-950 font-bold py-4 px-6 rounded-2xl transition duration-300 flex items-center justify-center gap-2 group shadow-xl shadow-emerald-500/10"
            >
              Get Started
              <ArrowRight className="w-5 h-5 group-hover:translate-x-1 transition-transform" />
            </button>
          </div>
        )}

        {/* STEP 2: ONBOARDING CAROUSEL */}
        {step === 'features' && (
          <div className="space-y-8">
            <div className="flex justify-between items-center">
              <span className="text-xs font-mono text-slate-500">FEATURE {activeSlide + 1} OF {slides.length}</span>
              <button onClick={handleSkip} className="text-xs font-semibold text-cyan-400 hover:underline">
                Skip
              </button>
            </div>

            {/* Slide Details */}
            <div className="space-y-6 text-center">
              <div className="mx-auto w-20 h-20 bg-slate-850 border border-slate-750 rounded-2xl flex items-center justify-center">
                {React.createElement(slides[activeSlide].icon, {
                  className: "w-10 h-10 text-emerald-400 animate-pulse"
                })}
              </div>

              <div className="space-y-3">
                <h3 className="text-2xl font-extrabold text-white">{slides[activeSlide].title}</h3>
                <p className="text-slate-400 text-sm leading-relaxed min-h-[80px]">
                  {slides[activeSlide].desc}
                </p>
              </div>
            </div>

            {/* Slide Indicators */}
            <div className="flex justify-center gap-1.5">
              {slides.map((_, idx) => (
                <div
                  key={idx}
                  className={`h-1.5 rounded-full transition-all duration-300 ${
                    idx === activeSlide ? "w-8 bg-emerald-400" : "w-1.5 bg-slate-800"
                  }`}
                ></div>
              ))}
            </div>

            <button
              onClick={handleNext}
              className="w-full bg-gradient-to-r from-emerald-400 via-cyan-400 to-indigo-500 text-slate-950 font-bold py-4 px-6 rounded-2xl transition duration-300 flex items-center justify-center gap-2 shadow-xl"
            >
              Continue
              <ArrowRight className="w-5 h-5" />
            </button>
          </div>
        )}

        {/* STEP 3: AUTHENTICATION PANELS */}
        {step === 'auth' && (
          <div className="space-y-6">
            <div className="text-center">
              <h3 className="text-xl font-bold text-white">
                {authMode === 'login' ? 'Welcome Back' : authMode === 'register' ? 'Create Account' : 'Reset Password'}
              </h3>
              <p className="text-xs text-slate-500 mt-1">
                {authMode === 'login' ? 'Sign in to access environmental predictions.' : authMode === 'register' ? 'Register your personal health sensor' : 'Enter your email to retrieve access.'}
              </p>
            </div>

            {error && (
              <div className="p-3 bg-red-950/50 border border-red-900/60 text-red-300 text-xs rounded-xl text-center">
                {error}
              </div>
            )}

            {forgotSuccess && (
              <div className="p-3 bg-emerald-950/50 border border-emerald-900/60 text-emerald-300 text-xs rounded-xl text-center">
                Security link sent! Check your inbox.
              </div>
            )}

            <form onSubmit={handleSubmit} className="space-y-4">
              {authMode === 'register' && (
                <div className="space-y-1">
                  <label className="text-xs font-mono text-slate-400">Full Name</label>
                  <div className="relative">
                    <User className="absolute left-3.5 top-3.5 w-4 h-4 text-slate-500" />
                    <input
                      type="text"
                      placeholder="Alex Rivera"
                      value={name}
                      onChange={(e) => setName(e.target.value)}
                      className="w-full bg-slate-950/60 border border-slate-800 focus:border-emerald-500 rounded-xl py-3 pl-10 pr-4 text-sm text-white focus:outline-none focus:ring-1 focus:ring-emerald-500 placeholder-slate-600 transition"
                    />
                  </div>
                </div>
              )}

              <div className="space-y-1">
                <label className="text-xs font-mono text-slate-400">Email Address</label>
                <div className="relative">
                  <Mail className="absolute left-3.5 top-3.5 w-4 h-4 text-slate-500" />
                  <input
                    type="email"
                    placeholder="alex@gmail.com"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    className="w-full bg-slate-950/60 border border-slate-800 focus:border-emerald-500 rounded-xl py-3 pl-10 pr-4 text-sm text-white focus:outline-none focus:ring-1 focus:ring-emerald-500 placeholder-slate-600 transition"
                  />
                </div>
              </div>

              {authMode !== 'forgot' && (
                <div className="space-y-1">
                  <div className="flex justify-between">
                    <label className="text-xs font-mono text-slate-400">Password</label>
                    {authMode === 'login' && (
                      <button
                        type="button"
                        onClick={() => setAuthMode('forgot')}
                        className="text-xs text-cyan-400 hover:underline"
                      >
                        Forgot?
                      </button>
                    )}
                  </div>
                  <div className="relative">
                    <Lock className="absolute left-3.5 top-3.5 w-4 h-4 text-slate-500" />
                    <input
                      type="password"
                      placeholder="••••••••"
                      value={password}
                      onChange={(e) => setPassword(e.target.value)}
                      className="w-full bg-slate-950/60 border border-slate-800 focus:border-emerald-500 rounded-xl py-3 pl-10 pr-4 text-sm text-white focus:outline-none focus:ring-1 focus:ring-emerald-500 placeholder-slate-600 transition"
                    />
                  </div>
                </div>
              )}

              <button
                type="submit"
                className="w-full bg-gradient-to-r from-emerald-400 to-cyan-500 hover:opacity-90 text-slate-950 font-bold py-3.5 px-4 rounded-xl transition duration-300 flex items-center justify-center gap-2 shadow-lg"
              >
                {authMode === 'login' ? 'Sign In' : authMode === 'register' ? 'Create Account' : 'Send Reset Link'}
                <ArrowRight className="w-4 h-4" />
              </button>
            </form>

            {/* Social Separator */}
            {authMode !== 'forgot' && (
              <div className="space-y-4">
                <div className="flex items-center gap-3">
                  <div className="h-px bg-slate-800 flex-1"></div>
                  <span className="text-[10px] font-mono text-slate-500 uppercase tracking-widest">Or Continue With</span>
                  <div className="h-px bg-slate-800 flex-1"></div>
                </div>

                <button
                  type="button"
                  onClick={handleGoogleLogin}
                  className="w-full bg-slate-850 hover:bg-slate-800 text-slate-200 border border-slate-750 font-medium py-3 px-4 rounded-xl transition duration-200 flex items-center justify-center gap-3.5 shadow-sm"
                >
                  <svg className="w-5 h-5" viewBox="0 0 24 24">
                    <path
                      fill="currentColor"
                      d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z"
                    />
                    <path
                      fill="currentColor"
                      d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z"
                    />
                    <path
                      fill="currentColor"
                      d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.06H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.94l2.85-2.22.81-.63z"
                    />
                    <path
                      fill="currentColor"
                      d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.06l3.66 2.84c.87-2.6 3.3-4.52 6.16-4.52z"
                    />
                  </svg>
                  Login with Google
                </button>
              </div>
            )}

            {/* Mode Switcher */}
            <div className="text-center">
              {authMode === 'login' ? (
                <p className="text-xs text-slate-400">
                  Don't have an account?{' '}
                  <button onClick={() => setAuthMode('register')} className="text-emerald-400 font-bold hover:underline">
                    Sign Up Free
                  </button>
                </p>
              ) : (
                <p className="text-xs text-slate-400">
                  Already have an account?{' '}
                  <button onClick={() => setAuthMode('login')} className="text-emerald-400 font-bold hover:underline">
                    Sign In Here
                  </button>
                </p>
              )}
            </div>
          </div>
        )}

      </div>
    </div>
  );
}
