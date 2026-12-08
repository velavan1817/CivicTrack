import { useState } from 'react';
import { useAuth, type UserRole } from '../context/AuthContext';
import { useNavigate, useSearchParams, useLocation } from 'react-router-dom';
import { STAKEHOLDER_ROLES } from './RoleSelection';

const Login = () => {
  const { loginDemo, loginCustom } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const [searchParams] = useSearchParams();

  const isSignup = location.pathname === '/signup';
  const paramRole = searchParams.get('role') as UserRole | null;
  const activeRole =
    STAKEHOLDER_ROLES.find((r) => r.id === paramRole) || STAKEHOLDER_ROLES[0];

  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [phone, setPhone] = useState('');
  const [ward, setWard] = useState('');
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim()) {
      setErrorMessage('Please enter your full name.');
      return;
    }
    if (!email.trim() || !email.includes('@')) {
      setErrorMessage('Please enter a valid email address.');
      return;
    }

    setErrorMessage(null);
    setSubmitting(true);
    setTimeout(() => {
      loginCustom({
        name,
        email,
        phone,
        ward,
        role: activeRole.id,
      });
      navigate(`/${activeRole.id}/dashboard`);
    }, 300);
  };

  const handleDemoFill = () => {
    setSubmitting(true);
    setTimeout(() => {
      loginDemo(activeRole.id);
      navigate(`/${activeRole.id}/dashboard`);
    }, 250);
  };

  return (
    <div className="min-h-screen bg-white text-[#1F2A28] flex flex-col justify-between py-6 px-4 sm:px-8 lg:px-12 selection:bg-[#DCEFEA] selection:text-[#176B5B]">
      {/* Top Bar / Navigation */}
      <header className="max-w-7xl w-full mx-auto flex items-center justify-between pb-4">
        <button
          onClick={() => navigate(`/roles?mode=${isSignup ? 'signup' : 'login'}`)}
          className="inline-flex items-center text-sm font-medium text-[#5C726E] hover:text-[#176B5B] transition-colors rounded-sm py-1 font-outfit cursor-pointer"
        >
          <span className="mr-1.5">←</span> Back to role selection
        </button>

        <div
          onClick={() => navigate('/')}
          className="flex items-center gap-2 cursor-pointer"
        >
          <span className="font-syne text-xl font-bold text-[#176B5B]">CivicTrack</span>
          <span className="text-xs text-[#5C726E] font-outfit hidden sm:inline">
            • {activeRole.shortName} Gateway
          </span>
        </div>
      </header>

      {/* Main 2-Column Auth Experience */}
      <main className="max-w-7xl w-full mx-auto my-auto py-4 animate-fade-in">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12 items-stretch">
          {/* Left Column: Role Story Panel */}
          <div className="lg:col-span-6 flex">
            <div className="bg-[#F7FAF9] border border-[#BFD9D2] rounded-2xl p-8 sm:p-10 lg:p-12 flex flex-col justify-between h-full w-full shadow-2xs">
              <div className="flex-1 flex flex-col">
                <div className="flex items-center gap-2 mb-4">
                  <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full text-xs font-semibold bg-white border border-[#BFD9D2] text-[#176B5B] font-outfit shadow-2xs">
                    <span className="w-2 h-2 rounded-full bg-[#176B5B]" />
                    <span>{activeRole.title} • {isSignup ? 'Registration' : 'Access'}</span>
                  </div>
                </div>

                <div className="mb-6">
                  <h2 className="font-syne text-xl sm:text-2xl font-bold tracking-tight text-[#1F2A28] leading-tight">
                    {activeRole.headline}
                  </h2>
                </div>

                {/* Clean Vector Illustration */}
                <div className="flex-1 flex items-center justify-center my-auto min-h-[260px]">
                  <svg viewBox="0 0 360 220" fill="none" xmlns="http://www.w3.org/2000/svg" className="w-full max-w-sm h-auto">
                    <rect x="20" y="25" width="320" height="170" rx="18" fill="#FFFFFF" stroke="#BFD9D2" strokeWidth="1.5" />
                    <path d="M60 110 C120 65, 160 65, 180 110 C200 155, 240 155, 300 110" stroke="#DCEFEA" strokeWidth="4" strokeLinecap="round" />
                    <path d="M60 110 C120 155, 160 155, 180 110 C200 65, 240 65, 300 110" stroke="#176B5B" strokeWidth="2.5" strokeDasharray="5 5" />
                    <circle cx="60" cy="110" r="14" fill="#DCEFEA" stroke="#176B5B" strokeWidth="2" />
                    <circle cx="60" cy="110" r="6" fill="#176B5B" />
                    <text x="60" y="142" fill="#1F2A28" fontSize="10" fontFamily="Outfit" textAnchor="middle" fontWeight="600">Report</text>

                    <circle cx="180" cy="110" r="20" fill="#176B5B" />
                    <circle cx="180" cy="110" r="8" fill="#FFFFFF" />
                    <text x="180" y="148" fill="#176B5B" fontSize="11" fontFamily="Syne" textAnchor="middle" fontWeight="700">CivicTrack</text>

                    <circle cx="300" cy="110" r="14" fill="#E07A4E" fillOpacity="0.2" stroke="#E07A4E" strokeWidth="2" />
                    <circle cx="300" cy="110" r="6" fill="#E07A4E" />
                    <text x="300" y="142" fill="#E07A4E" fontSize="10" fontFamily="Outfit" textAnchor="middle" fontWeight="600">Resolved</text>
                  </svg>
                </div>
              </div>

              <div className="mt-6 pt-4 border-t border-[#BFD9D2]/50 text-xs text-[#5C726E] font-outfit">
                {activeRole.storyText}
              </div>
            </div>
          </div>

          {/* Right Column: Focused Auth Form */}
          <div className="lg:col-span-6 flex flex-col justify-center">
            <div className="bg-linear-to-br from-[#F7FAF9] via-[#F7FAF9] to-[#DCEFEA]/30 border border-[#BFD9D2] rounded-2xl p-8 sm:p-10 lg:p-12 shadow-2xs">
              <div className="flex items-center justify-between mb-6 pb-4 border-b border-[#BFD9D2]/50">
                <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full text-xs font-semibold bg-white border border-[#BFD9D2] text-[#176B5B] font-outfit shadow-2xs">
                  <span className="w-2 h-2 rounded-full bg-[#176B5B]" />
                  <span>{activeRole.shortName} Access</span>
                </div>

                <button
                  onClick={() => navigate(`/roles?mode=${isSignup ? 'signup' : 'login'}`)}
                  className="text-xs text-[#5C726E] hover:text-[#176B5B] font-outfit underline underline-offset-2 cursor-pointer transition-colors"
                >
                  Change role
                </button>
              </div>

              <div className="mb-6">
                <h1 className="font-syne text-3xl sm:text-4xl font-bold tracking-tight text-[#1F2A28]">
                  {isSignup ? 'Create account,' : 'Welcome back,'}
                  <span className="block text-[#176B5B]">{activeRole.shortName}</span>
                </h1>
                <p className="mt-2 font-outfit text-sm text-[#5C726E]">
                  Enter your details below to launch your live {activeRole.shortName.toLowerCase()} workspace.
                </p>
              </div>

              {errorMessage && (
                <div className="mb-5 p-3.5 rounded-xl bg-red-50 border border-red-200 text-red-700 text-xs font-outfit">
                  {errorMessage}
                </div>
              )}

              <form onSubmit={handleSubmit} className="space-y-4 font-outfit">
                <div>
                  <label htmlFor="fullName" className="block text-xs font-semibold tracking-wider text-[#1F2A28] uppercase mb-1.5">
                    Full Name <span className="text-[#E07A4E]">*</span>
                  </label>
                  <input
                    id="fullName"
                    type="text"
                    required
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    placeholder="e.g. Arun Kumar"
                    className="form-input-light"
                  />
                </div>

                <div>
                  <label htmlFor="loginEmail" className="block text-xs font-semibold tracking-wider text-[#1F2A28] uppercase mb-1.5">
                    Email Address <span className="text-[#E07A4E]">*</span>
                  </label>
                  <input
                    id="loginEmail"
                    type="email"
                    required
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    placeholder="your@email.com"
                    className="form-input-light"
                  />
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
                  <div>
                    <label htmlFor="phone" className="block text-xs font-semibold tracking-wider text-[#1F2A28] uppercase mb-1.5">
                      Mobile Number
                    </label>
                    <input
                      id="phone"
                      type="tel"
                      value={phone}
                      onChange={(e) => setPhone(e.target.value)}
                      placeholder="+91 98765 43210"
                      className="form-input-light"
                    />
                  </div>
                  <div>
                    <label htmlFor="ward" className="block text-xs font-semibold tracking-wider text-[#1F2A28] uppercase mb-1.5">
                      Ward / Zone
                    </label>
                    <input
                      id="ward"
                      type="text"
                      value={ward}
                      onChange={(e) => setWard(e.target.value)}
                      placeholder="Ward 12, West Zone"
                      className="form-input-light"
                    />
                  </div>
                </div>

                <div className="pt-2 space-y-2.5">
                  <button
                    type="submit"
                    disabled={submitting}
                    className="w-full inline-flex items-center justify-center text-sm sm:text-base font-medium text-white bg-linear-to-b from-[#176B5B] to-[#125649] hover:from-[#156152] hover:to-[#0F473C] px-6 py-3.5 rounded-xl shadow-xs transition-all duration-200 cursor-pointer active:scale-[0.99] disabled:opacity-60"
                  >
                    {submitting ? 'Entering Workspace...' : `${isSignup ? 'Continue' : 'Login'} as ${activeRole.shortName}`} <span className="ml-2">→</span>
                  </button>

                  <button
                    type="button"
                    disabled={submitting}
                    onClick={handleDemoFill}
                    className="w-full inline-flex items-center justify-center text-xs font-semibold text-[#176B5B] bg-white hover:bg-[#DCEFEA]/40 border border-[#BFD9D2] px-4 py-2.5 rounded-xl transition-colors cursor-pointer"
                  >
                    Quick One-Click Demo ({activeRole.shortName})
                  </button>
                </div>
              </form>

              <div className="mt-6 pt-5 border-t border-[#BFD9D2]/50 text-center font-outfit text-sm text-[#5C726E]">
                {isSignup ? 'Already registered?' : 'New to CivicTrack?'}{' '}
                <button
                  onClick={() => navigate(`/${isSignup ? 'login' : 'signup'}?role=${activeRole.id}`)}
                  className="font-medium text-[#176B5B] hover:text-[#125649] hover:underline transition-colors cursor-pointer ml-1"
                >
                  {isSignup ? 'Sign in' : 'Create an account'}
                </button>
              </div>
            </div>
          </div>
        </div>
      </main>

      <footer className="max-w-7xl w-full mx-auto text-center text-xs text-[#5C726E] font-outfit pt-4">
        <span>CivicTrack • Societal Engagement &amp; Civic Action</span>
      </footer>
    </div>
  );
};

export default Login;
