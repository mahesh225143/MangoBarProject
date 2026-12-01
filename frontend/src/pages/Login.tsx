import { useEffect, useState } from 'react';
import { useNavigate, useSearchParams } from 'react-router-dom';
import { ArrowRight, KeyRound, ShieldCheck, Smartphone, UserPlus } from 'lucide-react';
import { useAuth } from '../context/AuthContext';

export function Login() {
  const { user, skipOnboarding, requestOtp, verifyOtp } = useAuth();
  const [searchParams] = useSearchParams();
  const navigate = useNavigate();
  const redirectTarget = searchParams.get('redirect') || '/';
  const isCheckoutForced = searchParams.get('required') === '1' || redirectTarget === '/cart';

  const [mode, setMode] = useState<'register' | 'login'>('register');
  const [step, setStep] = useState<'details' | 'otp'>('details');
  const [firstName, setFirstName] = useState('');
  const [lastName, setLastName] = useState('');
  const [phoneNumber, setPhoneNumber] = useState('');
  const [email, setEmail] = useState('');
  const [loginIdentifier, setLoginIdentifier] = useState('');
  const [otpCode, setOtpCode] = useState('');
  const [demoOtp, setDemoOtp] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [infoNote, setInfoNote] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    document.title = 'Register / Login with OTP | MANGO BAR';
  }, []);

  useEffect(() => {
    if (user) {
      navigate(redirectTarget, { replace: true });
    }
  }, [user, redirectTarget, navigate]);

  const switchMode = (nextMode: 'register' | 'login') => {
    setMode(nextMode);
    setStep('details');
    setOtpCode('');
    setDemoOtp(null);
    setError(null);
    setInfoNote(null);
  };

  const handleSkipBrowse = () => {
    skipOnboarding();
    navigate('/', { replace: true });
  };

  const activeIdentifier = mode === 'register' ? phoneNumber.trim() : loginIdentifier.trim();

  const handleRequestOtp = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setInfoNote(null);

    if (mode === 'register') {
      const digits = phoneNumber.replace(/\D/g, '');
      if (!firstName.trim() || !lastName.trim()) {
        setError('Please enter both your First Name and Last Name.');
        return;
      }
      if (digits.length < 10 || digits.length > 15) {
        setError('Please enter a valid 10-digit Mobile Number.');
        return;
      }
      if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim())) {
        setError('Please enter a valid Email Address.');
        return;
      }
    } else if (!loginIdentifier.trim()) {
      setError('Please enter your Mobile Number or Email Address.');
      return;
    }

    setSubmitting(true);
    try {
      const res = await requestOtp(
        mode === 'register'
          ? {
              mode: 'register',
              firstName: firstName.trim(),
              lastName: lastName.trim(),
              phoneNumber: phoneNumber.trim(),
              email: email.trim(),
            }
          : {
              mode: 'login',
              identifier: loginIdentifier.trim(),
            }
      );
      setDemoOtp(res.demoOtp ?? null);
      setStep('otp');
    } catch (err) {
      const msg = err instanceof Error ? err.message : 'Unable to send OTP right now.';
      if (mode === 'login' && msg.toLowerCase().includes('no account found')) {
        const typed = loginIdentifier.trim();
        if (typed.includes('@')) {
          setEmail(typed);
        } else {
          setPhoneNumber(typed);
        }
        setMode('register');
        setStep('details');
        setInfoNote('No existing account matched — please Sign Up as a new user below.');
      } else {
        setError(msg);
      }
    } finally {
      setSubmitting(false);
    }
  };

  const handleVerifyOtp = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);

    if (!/^\d{6}$/.test(otpCode.trim())) {
      setError('Please enter the 6-digit OTP.');
      return;
    }

    setSubmitting(true);
    try {
      await verifyOtp(activeIdentifier, otpCode.trim());
      navigate(redirectTarget, { replace: true });
    } catch (err) {
      setError(err instanceof Error ? err.message : 'OTP verification failed.');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <section className="menu-gradient min-h-[76vh] px-5 pt-10 pb-24 sm:px-10">
      <div className="mx-auto max-w-md rounded-[28px] border border-[#f2e4b7] bg-[#fffdf6] p-6 shadow-xl sm:p-8">
        <div className="inline-flex items-center gap-1.5 rounded-full bg-[#ecfdf3] px-3 py-1 text-[11px] font-black text-[#075b35]">
          <ShieldCheck className="h-3.5 w-3.5" aria-hidden="true" />
          {isCheckoutForced ? 'LOGIN OR SIGN UP REQUIRED FOR CART' : 'PASSWORDLESS OTP ACCESS'}
        </div>

        <h1 className="font-display mt-3 text-3xl font-black text-[#075b35]">
          WELCOME TO THE MANGO BAR 🥭
        </h1>
        <p className="mt-1 text-xs font-bold text-[#526454]">
          {isCheckoutForced
            ? 'To proceed with your cart order, existing customers log in with OTP and new customers create an account below.'
            : 'Existing customers log in via Mobile Number or Email + OTP. New visitors sign up with First Name, Last Name, Mobile & Email.'}
        </p>

        <div className="mt-5 grid grid-cols-2 gap-2 rounded-2xl bg-[#fff3c7] p-1">
          <button
            type="button"
            onClick={() => switchMode('register')}
            className={`cursor-pointer rounded-xl py-2 text-xs font-black transition ${
              mode === 'register'
                ? 'bg-[#075b35] text-white shadow'
                : 'text-[#075b35] hover:bg-[#ffe9a3]'
            }`}
          >
            Sign Up
          </button>
          <button
            type="button"
            onClick={() => switchMode('login')}
            className={`cursor-pointer rounded-xl py-2 text-xs font-black transition ${
              mode === 'login'
                ? 'bg-[#075b35] text-white shadow'
                : 'text-[#075b35] hover:bg-[#ffe9a3]'
            }`}
          >
            Login with OTP
          </button>
        </div>

        {infoNote && (
          <div
            role="status"
            className="mt-4 rounded-xl border border-[#f1d26b] bg-[#fff9e5] p-3 text-xs font-extrabold text-[#7c4a03]"
          >
            {infoNote}
          </div>
        )}

        {step === 'details' ? (
          <form className="mt-5 space-y-3.5" onSubmit={handleRequestOtp} noValidate>
            {mode === 'register' ? (
              <>
                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <label htmlFor="auth-first-name" className="block text-xs font-extrabold text-[#173b27]">
                      First Name <span className="text-[#dc2626]">*</span>
                    </label>
                    <input
                      id="auth-first-name"
                      type="text"
                      placeholder="First name"
                      value={firstName}
                      onChange={(e) => setFirstName(e.target.value)}
                      className="mt-1 w-full rounded-xl border border-[#e7d9a7] bg-white px-3.5 py-2.5 text-sm font-bold text-[#173b27]"
                    />
                  </div>
                  <div>
                    <label htmlFor="auth-last-name" className="block text-xs font-extrabold text-[#173b27]">
                      Last Name <span className="text-[#dc2626]">*</span>
                    </label>
                    <input
                      id="auth-last-name"
                      type="text"
                      placeholder="Last name"
                      value={lastName}
                      onChange={(e) => setLastName(e.target.value)}
                      className="mt-1 w-full rounded-xl border border-[#e7d9a7] bg-white px-3.5 py-2.5 text-sm font-bold text-[#173b27]"
                    />
                  </div>
                </div>

                <div>
                  <label htmlFor="auth-phone" className="block text-xs font-extrabold text-[#173b27]">
                    Mobile Number <span className="text-[#dc2626]">*</span>
                  </label>
                  <input
                    id="auth-phone"
                    type="tel"
                    inputMode="tel"
                    placeholder="e.g. 9876543210"
                    value={phoneNumber}
                    onChange={(e) => setPhoneNumber(e.target.value)}
                    className="mt-1 w-full rounded-xl border border-[#e7d9a7] bg-white px-3.5 py-2.5 text-sm font-bold text-[#173b27]"
                  />
                </div>

                <div>
                  <label htmlFor="auth-email" className="block text-xs font-extrabold text-[#173b27]">
                    Email Address <span className="text-[#dc2626]">*</span>
                  </label>
                  <input
                    id="auth-email"
                    type="email"
                    placeholder="you@example.com"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    className="mt-1 w-full rounded-xl border border-[#e7d9a7] bg-white px-3.5 py-2.5 text-sm font-bold text-[#173b27]"
                  />
                </div>
              </>
            ) : (
              <div>
                <label htmlFor="auth-identifier" className="block text-xs font-extrabold text-[#173b27]">
                  Mobile Number or Email Address <span className="text-[#dc2626]">*</span>
                </label>
                <input
                  id="auth-identifier"
                  type="text"
                  placeholder="9876543210 or you@example.com"
                  value={loginIdentifier}
                  onChange={(e) => setLoginIdentifier(e.target.value)}
                  className="mt-1 w-full rounded-xl border border-[#e7d9a7] bg-white px-3.5 py-2.5 text-sm font-bold text-[#173b27]"
                />
              </div>
            )}

            {error && (
              <div
                role="alert"
                className="rounded-xl border border-[#f15a24]/30 bg-[#f15a24]/10 p-3 text-xs font-extrabold text-[#f15a24]"
              >
                {error}
              </div>
            )}

            <button
              type="submit"
              disabled={submitting}
              className="mt-2 inline-flex w-full cursor-pointer items-center justify-center gap-2 rounded-full bg-[#075b35] px-5 py-3 text-sm font-black text-white shadow transition hover:bg-[#097243] disabled:opacity-60"
            >
              {mode === 'register' ? (
                <UserPlus className="h-4 w-4" aria-hidden="true" />
              ) : (
                <Smartphone className="h-4 w-4" aria-hidden="true" />
              )}
              {submitting ? 'Sending OTP...' : 'SEND 6-DIGIT OTP'}
            </button>
          </form>
        ) : (
          <form className="mt-5 space-y-3.5" onSubmit={handleVerifyOtp} noValidate>
            <div className="rounded-2xl border border-[#f1d26b] bg-[#fff9e5] p-3 text-xs font-bold text-[#7c4a03]">
              OTP requested for <strong>{activeIdentifier}</strong>.
              {demoOtp && (
                <div className="mt-1.5 rounded-lg bg-white px-2.5 py-1.5 font-mono text-sm font-black text-[#075b35]">
                  Sandbox Demo OTP: {demoOtp}
                </div>
              )}
            </div>

            <div>
              <label htmlFor="auth-otp" className="block text-xs font-extrabold text-[#173b27]">
                Enter 6-Digit OTP <span className="text-[#dc2626]">*</span>
              </label>
              <input
                id="auth-otp"
                type="text"
                inputMode="numeric"
                maxLength={6}
                placeholder="6-digit OTP"
                value={otpCode}
                onChange={(e) => setOtpCode(e.target.value.replace(/\D/g, '').slice(0, 6))}
                className="mt-1 w-full rounded-xl border border-[#e7d9a7] bg-white px-3.5 py-2.5 text-center font-mono text-lg font-black tracking-[0.35em] text-[#173b27]"
              />
            </div>

            {error && (
              <div
                role="alert"
                className="rounded-xl border border-[#f15a24]/30 bg-[#f15a24]/10 p-3 text-xs font-extrabold text-[#f15a24]"
              >
                {error}
              </div>
            )}

            <button
              type="submit"
              disabled={submitting}
              className="mt-2 inline-flex w-full cursor-pointer items-center justify-center gap-2 rounded-full bg-[#16a45c] px-5 py-3 text-sm font-black text-white shadow transition hover:bg-[#13834c] disabled:opacity-60"
            >
              <KeyRound className="h-4 w-4" aria-hidden="true" />
              {submitting ? 'Verifying...' : 'VERIFY OTP & ENTER STORE'}
            </button>

            <button
              type="button"
              onClick={() => {
                setStep('details');
                setOtpCode('');
                setError(null);
              }}
              className="w-full cursor-pointer text-center text-xs font-bold text-[#526454] hover:text-[#075b35]"
            >
              ← Change Details / Resend OTP
            </button>
          </form>
        )}

        {!isCheckoutForced && (
          <div className="mt-5 border-t border-[#f2e4b7] pt-4 text-center">
            <button
              type="button"
              onClick={handleSkipBrowse}
              className="inline-flex cursor-pointer items-center gap-1.5 text-xs font-extrabold text-[#f15a24] hover:underline"
            >
              Skip for now &amp; Browse Menu
              <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
            </button>
          </div>
        )}
      </div>
    </section>
  );
}
