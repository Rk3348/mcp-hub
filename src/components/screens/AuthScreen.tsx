import React, { useState, useEffect } from 'react';
import {
  Phone,
  Lock,
  User,
  Mail,
  ArrowRight,
  CheckCircle2,
  Store,
  UserCheck,
  ShieldCheck,
} from 'lucide-react';
import confetti from 'canvas-confetti';
import { UserRole } from '../../types';
import { api } from '../../services/api';

interface AuthScreenProps {
  onLoginSuccess: (role: UserRole, fullName?: string) => void;
}

export const AuthScreen: React.FC<AuthScreenProps> = ({ onLoginSuccess }) => {
  const [isRegistering, setIsRegistering] = useState(false);
  const [authRole, setAuthRole] = useState<'farmer' | 'buyer'>('farmer');
  const [fullName, setFullName] = useState('');
  const [phone, setPhone] = useState('9823145678');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('agri1234');
  const [district] = useState('Nashik');
  const [agreedTerms, setAgreedTerms] = useState(true);
  const [step, setStep] = useState<'form' | 'otp'>('form');
  const [otp, setOtp] = useState(['', '', '', '', '', '']);
  const [timer, setTimer] = useState(300); // 5 minutes countdown
  const [isLoading, setIsLoading] = useState(false);
  const [errorMessage, setErrorMessage] = useState('');
  const [devOtpCode, setDevOtpCode] = useState('');

  useEffect(() => {
    let interval: any;
    if (step === 'otp' && timer > 0) {
      interval = setInterval(() => setTimer((t) => t - 1), 1000);
    }
    return () => clearInterval(interval);
  }, [step, timer]);

  const handleGetOtp = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMessage('');
    if (!phone || phone.length < 10) {
      setErrorMessage('Please enter a valid 10-digit mobile number');
      return;
    }
    if (isRegistering && !fullName) {
      setErrorMessage('Full name is required for registration');
      return;
    }

    setIsLoading(true);
    try {
      const res = await api.sendOtp({ phone });
      if (res.devOtp) {
        setDevOtpCode(res.devOtp);
        setOtp(res.devOtp.split(''));
      }
      setStep('otp');
      setTimer(300);
    } catch (err: any) {
      setErrorMessage(err.message || 'Failed to send OTP. Please try again.');
    } finally {
      setIsLoading(false);
    }
  };

  const handleVerifyOtp = async () => {
    setErrorMessage('');
    const code = otp.join('');
    if (code.length < 6) {
      setErrorMessage('Please enter the complete 6-digit verification code');
      return;
    }

    setIsLoading(true);
    try {
      await api.verifyOtp({ phone, otp: code });

      const authResult = isRegistering
        ? await api.register({
          fullName,
          phone,
          email: email || `${phone}@mcphub.in`,
          password,
          role: authRole,
          district,
        })
        : await api.login({
          phone,
          password,
          role: authRole,
        });

      confetti({ particleCount: 90, spread: 70, origin: { y: 0.6 } });
      onLoginSuccess(authRole, authResult.user?.fullName);
    } catch (err: any) {
      setErrorMessage(err.message || 'Verification or authentication failed.');
    } finally {
      setIsLoading(false);
    }
  };

  const handleQuickLogin = async (selectedRole: UserRole) => {
    setIsLoading(true);
    try {
      const authResult = await api.login({
        email: selectedRole === 'farmer' ? 'sunil.pawar@agri.in' : 'buyer@freshfoods.in',
        password: selectedRole === 'farmer' ? 'farmer123' : 'password123',
        role: selectedRole,
      });
      confetti({ particleCount: 80, spread: 60, origin: { y: 0.6 } });
      onLoginSuccess(selectedRole, authResult.user?.fullName);
    } catch (err: any) {
      setErrorMessage(err.message || 'Quick login failed');
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-[#f6f7f1] flex items-center justify-center p-4">
      <div className="surface-card rounded-3xl max-w-md w-full p-6 sm:p-8 shadow-[0_16px_48px_rgba(16,43,34,0.09)] space-y-6 animate-in fade-in zoom-in-95">
        
        {/* Header Branding */}
        <div className="text-center space-y-2">
          <div className="w-16 h-16 rounded-2xl bg-[#173c2f] border border-[#315b45] mx-auto flex items-center justify-center text-3xl shadow-sm text-[#d3e795]">
            🌾
          </div>
          <h1 className="text-2xl font-bold text-[#173c2f] tracking-tight">
            AgriConnect MCP Hub
          </h1>
          <p className="text-xs text-[#64748b] font-medium">
            Ministry of Agriculture & Farmers Welfare • Government of India
          </p>
        </div>

        {/* Role Segment Tabs */}
        <div className="flex bg-[#f2f4ed] p-1 rounded-xl text-xs font-bold border border-[#e8ebe2]">
          <button
            type="button"
            onClick={() => setAuthRole('farmer')}
            className={`flex-1 py-2.5 rounded-lg transition cursor-pointer flex items-center justify-center gap-1.5 ${
              authRole === 'farmer' ? 'bg-[#173c2f] text-white shadow-sm' : 'text-gray-600 hover:text-gray-900'
            }`}
          >
            <UserCheck className="w-4 h-4" />
            Farmer / Producer
          </button>
          <button
            type="button"
            onClick={() => setAuthRole('buyer')}
            className={`flex-1 py-2.5 rounded-lg transition cursor-pointer flex items-center justify-center gap-1.5 ${
              authRole === 'buyer' ? 'bg-[#bd9145] text-white shadow-sm' : 'text-gray-600 hover:text-gray-900'
            }`}
          >
            <Store className="w-4 h-4" />
            Institutional Buyer
          </button>
        </div>

        {errorMessage && (
          <div className="bg-red-50 border border-red-200 text-red-700 text-xs p-3 rounded-xl font-medium animate-in shake">
            {errorMessage}
          </div>
        )}

        {step === 'form' ? (
          <form onSubmit={handleGetOtp} className="space-y-4">
            <div className="flex items-center justify-between">
              <h2 className="text-base font-bold text-[#051d30]">
                {isRegistering ? `Register as ${authRole === 'farmer' ? 'Farmer' : 'Buyer'}` : 'Secure Sign In'}
              </h2>
              <button
                type="button"
                onClick={() => setIsRegistering(!isRegistering)}
                className="text-xs font-bold text-[#036c42] hover:underline cursor-pointer"
              >
                {isRegistering ? 'Existing user? Login' : 'New user? Register'}
              </button>
            </div>

            {isRegistering && (
              <div className="space-y-1">
                <label className="block text-xs font-bold text-[#475569]">Full Name</label>
                <div className="relative">
                  <User className="w-4 h-4 text-gray-400 absolute left-3.5 top-3.5" />
                  <input
                    type="text"
                    value={fullName}
                    onChange={(e) => setFullName(e.target.value)}
                    placeholder="Enter your full legal name"
                    className="w-full pl-10 pr-4 py-2.5 rounded-xl border border-[#cbd5e1] text-sm font-semibold text-[#051d30] focus:border-[#036c42] outline-none"
                    required={isRegistering}
                  />
                </div>
              </div>
            )}

            {/* Mobile Number */}
            <div className="space-y-1">
              <label className="block text-xs font-bold text-[#475569]">Mobile Number</label>
              <div className="relative">
                <div className="absolute left-3.5 top-3 flex items-center gap-1 text-gray-600 text-xs font-bold border-r pr-2">
                  <Phone className="w-3.5 h-3.5 text-[#036c42]" />
                  +91
                </div>
                <input
                  type="tel"
                  maxLength={10}
                  value={phone}
                  onChange={(e) => setPhone(e.target.value)}
                  placeholder="10-digit mobile number"
                  className="w-full pl-20 pr-4 py-2.5 rounded-xl border border-[#cbd5e1] text-sm font-semibold text-[#051d30] focus:border-[#036c42] outline-none"
                  required
                />
              </div>
            </div>

            {isRegistering && (
              <div className="space-y-1">
                <label className="block text-xs font-bold text-[#475569]">Email Address (Optional)</label>
                <div className="relative">
                  <Mail className="w-4 h-4 text-gray-400 absolute left-3.5 top-3.5" />
                  <input
                    type="email"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    placeholder="farmer@example.com"
                    className="w-full pl-10 pr-4 py-2.5 rounded-xl border border-[#cbd5e1] text-sm text-[#051d30] focus:border-[#036c42] outline-none"
                  />
                </div>
              </div>
            )}

            {/* Password */}
            <div className="space-y-1">
              <label className="block text-xs font-bold text-[#475569]">Password / Security PIN</label>
              <div className="relative">
                <Lock className="w-4 h-4 text-gray-400 absolute left-3.5 top-3.5" />
                <input
                  type="password"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="Enter secure password"
                  className="w-full pl-10 pr-4 py-2.5 rounded-xl border border-[#cbd5e1] text-sm text-[#051d30] focus:border-[#036c42] outline-none"
                  required
                />
              </div>
            </div>

            {/* Terms Checkbox */}
            <label className="flex items-start gap-2 text-[11px] text-gray-600 cursor-pointer pt-1">
              <input
                type="checkbox"
                checked={agreedTerms}
                onChange={(e) => setAgreedTerms(e.target.checked)}
                className="mt-0.5 w-4 h-4 accent-[#036c42] rounded"
                required
              />
              <span>
                I agree to APMC e-NAM terms, direct escrow settlement, and Digital India privacy policy.
              </span>
            </label>

            {/* Submit Button */}
            <button
              type="submit"
              disabled={isLoading}
              className="w-full h-12 rounded-xl bg-[#173c2f] hover:bg-[#20533d] text-white font-bold text-sm shadow-sm transition flex items-center justify-center gap-2 cursor-pointer disabled:opacity-60"
            >
              {isLoading ? 'Sending OTP...' : 'Get 6-Digit SMS OTP'}
              <ArrowRight className="w-4 h-4" />
            </button>
          </form>
        ) : (
          <div className="space-y-5 animate-in fade-in">
            <div className="text-center space-y-1.5">
              <div className="w-12 h-12 rounded-full bg-[#036c42]/10 mx-auto flex items-center justify-center text-[#036c42]">
                <ShieldCheck className="w-6 h-6" />
              </div>
              <h3 className="text-base font-bold text-[#051d30]">Verify 6-Digit OTP</h3>
              <p className="text-xs text-gray-500">
                Code sent via SMS gateway to <strong className="text-gray-900">+91 {phone}</strong>
              </p>
            </div>

            {/* 6 Digit Inputs */}
            <div className="flex justify-center gap-2">
              {otp.map((digit, i) => (
                <input
                  key={i}
                  id={`otp-input-${i}`}
                  type="text"
                  maxLength={1}
                  value={digit}
                  onChange={(e) => {
                    const val = e.target.value;
                    const newOtp = [...otp];
                    newOtp[i] = val;
                    setOtp(newOtp);
                    if (val && i < 5) {
                      const next = document.getElementById(`otp-input-${i + 1}`);
                      next?.focus();
                    }
                  }}
                  className="w-11 h-12 text-center text-xl font-bold border-2 border-[#87a943] rounded-xl outline-none bg-[#f2f5e9] text-[#315b2d] shadow-xs"
                />
              ))}
            </div>

            {devOtpCode && (
              <div className="bg-[#edf4ff] border border-[#cce5ff] p-3 rounded-xl text-center text-xs text-[#006397] space-y-0.5">
                <div>🔒 Secure Gateway SMS Code:</div>
                <div className="font-extrabold text-sm tracking-widest">{devOtpCode}</div>
              </div>
            )}

            <div className="flex items-center justify-between text-xs text-gray-500 px-1">
              <span>Expires in: <strong className="text-[#036c42]">{Math.floor(timer / 60)}:{('0' + (timer % 60)).slice(-2)}</strong></span>
              <button
                type="button"
                onClick={handleGetOtp}
                className="text-[#036c42] font-bold hover:underline cursor-pointer"
              >
                Resend OTP
              </button>
            </div>

            <button
              type="button"
              disabled={isLoading}
              onClick={handleVerifyOtp}
              className="w-full h-12 rounded-xl bg-[#173c2f] hover:bg-[#20533d] text-white font-bold text-sm shadow-sm transition flex items-center justify-center gap-2 cursor-pointer disabled:opacity-60"
            >
              <CheckCircle2 className="w-5 h-5" />
              {isLoading ? 'Verifying...' : 'Verify & Enter MCP Hub'}
            </button>

            <button
              type="button"
              onClick={() => setStep('form')}
              className="w-full text-center text-xs font-semibold text-gray-500 hover:text-gray-800"
            >
              ← Back to Login / Registration
            </button>
          </div>
        )}

        {/* Quick Demo Logins */}
        <div className="pt-3 border-t border-[#edf0e8] space-y-3">
          <div className="flex items-center gap-2">
            <div className="flex-1 h-px bg-gray-200"></div>
            <span className="text-[10px] font-bold text-gray-400 uppercase">Instant One-Click Demo</span>
            <div className="flex-1 h-px bg-gray-200"></div>
          </div>

          <div className="grid grid-cols-2 gap-2">
            <button
              type="button"
              disabled={isLoading}
              onClick={() => handleQuickLogin('farmer')}
              className="py-2.5 px-3 rounded-xl border border-[#d8e5bb] bg-[#f2f5e9] hover:bg-[#eaf0dc] text-xs font-bold text-[#315b2d] flex items-center justify-center gap-1 cursor-pointer transition"
            >
              🧑‍🌾 Farmer Demo
            </button>
            <button
              type="button"
              disabled={isLoading}
              onClick={() => handleQuickLogin('buyer')}
              className="py-2.5 px-3 rounded-xl border border-[#eadab8] bg-[#faf5e9] hover:bg-[#f4ecd8] text-xs font-bold text-[#765b2c] flex items-center justify-center gap-1 cursor-pointer transition"
            >
              🏢 Fresh Foods (Buyer)
            </button>
          </div>
        </div>

      </div>
    </div>
  );
};
