import { useState, useEffect, useCallback } from 'react';
import { useNavigate, useLocation, Link } from 'react-router-dom';
import { ArrowLeft, ArrowRight, GraduationCap, Store } from 'lucide-react';
import api from '../api/axios';
import { useAuth, roleHomePath } from '../context/AuthContext';
import { useLocationContext } from '../context/LocationContext';
import ThemeToggle from '../components/ThemeToggle';
import { getBusinessType, vendorDashboardPath } from '../utils/constants';

/**
 * LoginPage — Dark Copper Luxury (Student) / Emerald Craft (Vendor) two-step passwordless Email OTP login.
 */
export default function LoginPage() {
  const { sendOtp, verifyOtp, user } = useAuth();
  const { detectGps } = useLocationContext();
  const navigate = useNavigate();
  const location = useLocation();
  const redirectTarget = location.state?.from || null;

  const resolvePostLoginPath = useCallback(async (userData) => {
    if (redirectTarget) return redirectTarget;
    if (userData?.role === 'VENDOR') {
      try {
        const res = await api.get('/businesses/my');
        return vendorDashboardPath(getBusinessType(res.data));
      } catch {
        return '/vendor';
      }
    }
    return roleHomePath(userData?.role);
  }, [redirectTarget]);

  useEffect(() => {
    let active = true;
    if (user) {
      resolvePostLoginPath(user).then((target) => {
        if (active) navigate(target, { replace: true });
      });
    }
    return () => {
      active = false;
    };
  }, [user, navigate, resolvePostLoginPath]);

  const [step, setStep] = useState(1);
  const [email, setEmail] = useState('');
  const [otp, setOtp] = useState('');
  const [name, setName] = useState('');
  const [role, setRole] = useState('STUDENT');
  const [error, setError] = useState('');
  const [message, setMessage] = useState('');
  const [loading, setLoading] = useState(false);

  async function requestCode() {
    setError('');
    setMessage('');
    setLoading(true);
    try {
      const data = await sendOtp(email);
      setMessage(data.message);
      setStep(2);
    } catch (err) {
      setError(err.response?.data?.message || 'Could not send verification code. Please check your email and try again.');
    } finally {
      setLoading(false);
    }
  }

  async function handleSendOtp(e) {
    e.preventDefault();
    await requestCode();
  }

  async function handleVerifyOtp(e) {
    e.preventDefault();
    setError('');
    setLoading(true);
    try {
      const userData = await verifyOtp(email, otp, name || undefined, role);
      detectGps();
      const target = await resolvePostLoginPath(userData);
      navigate(target, { replace: true });
    } catch (err) {
      setError(err.response?.data?.message || 'That code did not match or expired. Please try again.');
    } finally {
      setLoading(false);
    }
  }

  const isVendor = role === 'VENDOR';

  return (
    <div className="relative min-h-screen flex items-center justify-center px-4 py-10 bg-copper-noir text-[#FAF7F5]">
      <div className="absolute top-5 right-5">
        <ThemeToggle />
      </div>
      <div className="w-full max-w-md animate-fade-up">
        {/* Brand Header */}
        <div className="text-center mb-7">
          <Link to="/" className="inline-flex items-center gap-3 group">
            <div className="w-10 h-10 rounded-xl font-extrabold text-sm flex items-center justify-center shadow-lg transition group-hover:scale-105 bg-gradient-to-br from-[#F97316] to-[#EA580C] text-[#110F0E]">
              NB
            </div>
            <span className="font-brand text-3xl font-bold tracking-tight text-[#FAF7F5]">
              NearBuzz
            </span>
          </Link>
          <p className="text-sm text-[#A8A29E] mt-2">
            {isVendor
              ? 'Shop Owner & Hostel Manager Studio'
              : 'Discover verified hostels, mess & study desks near campus'}
          </p>
        </div>

        {/* Main Card */}
        <div className="bg-[#181513] border border-white/12 rounded-[24px] shadow-[0_24px_60px_rgba(0,0,0,0.5)] p-6 sm:p-8">
          {step === 1 ? (
            <form onSubmit={handleSendOtp}>
              <h2 className="text-xl font-bold text-[#FAF7F5] mb-1">
                Who are you signing in as?
              </h2>
              <p className="text-xs sm:text-sm text-[#A8A29E] mb-5">
                Choose your workspace below, then verify with a 6-digit email code.
              </p>

              {/* Role Switch Cards */}
              <div className="grid grid-cols-2 gap-3 mb-6">
                <button
                  type="button"
                  onClick={() => setRole('STUDENT')}
                  className={`p-4 rounded-2xl border text-left transition cursor-pointer ${role === 'STUDENT'
                    ? 'border-[#F97316] bg-[#F97316]/15 ring-1 ring-[#F97316]/50'
                    : 'border-white/10 bg-[#14110F] hover:border-white/25'
                    }`}
                >
                  <GraduationCap
                    className={`w-6 h-6 mb-2 ${role === 'STUDENT' ? 'text-[#FB923C]' : 'text-[#A8A29E]'
                      }`}
                  />
                  <span className="block text-sm font-bold text-[#FAF7F5]">Student</span>
                  <span className="block text-xs text-[#A8A29E] mt-0.5">
                    Browse hostels, mess &amp; shops
                  </span>
                </button>

                <button
                  type="button"
                  onClick={() => setRole('VENDOR')}
                  className={`p-4 rounded-2xl border text-left transition cursor-pointer ${
                    role === 'VENDOR'
                      ? 'border-[#F97316] bg-[#F97316]/15 ring-1 ring-[#F97316]/50'
                      : 'border-white/10 bg-[#14110F] hover:border-white/25'
                  }`}
                >
                  <Store
                    className={`w-6 h-6 mb-2 ${
                      role === 'VENDOR' ? 'text-[#FB923C]' : 'text-[#A8A29E]'
                    }`}
                  />
                  <span className="block text-sm font-bold text-[#FAF7F5]">Shop Owner</span>
                  <span className="block text-xs text-[#A8A29E] mt-0.5">
                    List &amp; update my business
                  </span>
                </button>
              </div>

              <label className="block text-xs font-bold uppercase tracking-wider text-[#A8A29E] mb-2">
                Email Address
              </label>
              <input
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder={isVendor ? 'owner@gmail.com' : 'you@gmail.com'}
                required
                className="w-full px-4 py-3 text-sm sm:text-base bg-[#14110F] text-[#FAF7F5] placeholder-[#78716C] border border-white/15 rounded-xl outline-none transition mb-5 focus:ring-2 focus:ring-[#F97316] focus:border-[#F97316]"
              />

              <button
                type="submit"
                disabled={loading || !email}
                className="w-full py-3.5 rounded-xl text-sm sm:text-base font-extrabold inline-flex items-center justify-center gap-2 disabled:opacity-50 disabled:cursor-not-allowed transition cursor-pointer bg-[#F97316] hover:bg-[#FB923C] text-[#110F0E]"
              >
                <span>{loading ? 'Sending 6-digit code...' : 'Send 6-Digit Code'}</span>
                {!loading && <ArrowRight className="w-4 h-4" />}
              </button>

              <p className="text-xs text-[#78716C] text-center mt-3.5">
                Returning users automatically open their saved account.
              </p>
            </form>
          ) : (
            <form onSubmit={handleVerifyOtp}>
              <h2 className="text-xl font-bold text-[#FAF7F5] mb-1">Check Your Email</h2>
              <p className="text-sm text-[#A8A29E] mb-5">
                We sent a 6-digit code to{' '}
                <span className="font-semibold text-[#FAF7F5]">{email}</span>
              </p>

              <label className="block text-xs font-bold uppercase tracking-wider text-[#A8A29E] mb-2">
                6-Digit Verification Code
              </label>
              <input
                type="text"
                inputMode="numeric"
                autoFocus
                value={otp}
                onChange={(e) => setOtp(e.target.value.replace(/\D/g, '').slice(0, 6))}
                placeholder="123456"
                maxLength={6}
                required
                className="w-full px-4 py-3.5 bg-[#14110F] text-[#FAF7F5] placeholder-[#78716C] border border-white/15 rounded-xl outline-none transition text-center text-2xl tracking-widest font-mono mb-4 focus:ring-2 focus:ring-[#F97316] focus:border-[#F97316]"
              />

              <label className="block text-xs font-semibold text-[#A8A29E] mb-1.5">
                Your Name <span className="text-[#78716C] font-normal">(only needed first time)</span>
              </label>
              <input
                type="text"
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder={isVendor ? 'e.g. Sharma Ji / Hostel Owner' : 'e.g. Vinay Patel'}
                className="w-full px-4 py-3 bg-[#14110F] text-[#FAF7F5] placeholder-[#78716C] border border-white/15 rounded-xl outline-none transition mb-5 focus:ring-2 focus:ring-[#F97316] focus:border-[#F97316]"
              />

              <button
                type="submit"
                disabled={loading || otp.length !== 6}
                className="w-full py-3.5 rounded-xl text-sm sm:text-base font-extrabold disabled:opacity-50 disabled:cursor-not-allowed transition cursor-pointer bg-[#F97316] hover:bg-[#FB923C] text-[#110F0E]"
              >
                {loading ? 'Signing you in...' : 'Verify & Open App'}
              </button>

              <div className="flex items-center justify-between mt-4 text-sm">
                <button
                  type="button"
                  onClick={() => {
                    setStep(1);
                    setOtp('');
                    setError('');
                  }}
                  className="font-semibold inline-flex items-center gap-1 cursor-pointer text-[#FB923C] hover:underline"
                >
                  <ArrowLeft className="w-3.5 h-3.5" />
                  <span>Change email</span>
                </button>
                <button
                  type="button"
                  disabled={loading}
                  onClick={requestCode}
                  className="text-[#A8A29E] hover:text-[#FAF7F5] font-medium cursor-pointer disabled:opacity-50"
                >
                  Resend code
                </button>
              </div>
            </form>
          )}

          {error && (
            <div className="mt-4 p-3 bg-rose-950/60 border border-rose-500/40 rounded-xl">
              <p className="text-sm text-rose-200">{error}</p>
            </div>
          )}

          {message && step === 2 && (
            <div className="mt-4 p-3 bg-emerald-950/60 border border-emerald-500/40 rounded-xl">
              <p className="text-sm text-emerald-200">{message}</p>
            </div>
          )}
        </div>

        <p className="text-center text-xs text-[#78716C] mt-5">
          Passwordless 7-day session — no password to remember.
        </p>
      </div>
    </div>
  );
}
