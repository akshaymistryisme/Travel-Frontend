import React, { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import { Input } from '../../components/common/Input';
import { Button } from '../../components/common/Button';
import { Bus, Smartphone, Lock, ShieldCheck, CheckCircle } from 'lucide-react';

export const Login = () => {
  const navigate = useNavigate();
  const { loginWithPassword, sendOtp, verifyOtp } = useAuth();

  const [activeTab, setActiveTab] = useState('otp'); // 'otp' or 'password'

  // OTP Form State
  const [phone, setPhone] = useState('9876543210');
  const [otpSent, setOtpSent] = useState(false);
  const [otp, setOtp] = useState('123456');

  // Password Form State
  const [passPhone, setPassPhone] = useState('9876543210');
  const [password, setPassword] = useState('Admin@123');

  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const handleSendOtp = async (e) => {
    e.preventDefault();
    if (!phone || phone.length < 10) {
      setError('Please enter valid 10-digit mobile number');
      return;
    }
    setLoading(true);
    setError('');

    try {
      await sendOtp(phone);
      setOtpSent(true);
    } catch (err) {
      setError(err.message || 'Failed to send OTP');
    } finally {
      setLoading(false);
    }
  };

  const handleVerifyOtp = async (e) => {
    e.preventDefault();
    setLoading(true);
    setError('');

    try {
      const res = await verifyOtp(phone, otp);
      if (res.success) {
        navigate('/dashboard');
      }
    } catch (err) {
      setError(err.message || 'Invalid OTP. Please enter 123456.');
    } finally {
      setLoading(false);
    }
  };

  const handlePasswordLogin = async (e) => {
    e.preventDefault();
    setLoading(true);
    setError('');

    try {
      const res = await loginWithPassword(passPhone, password);
      if (res.success) {
        navigate('/dashboard');
      }
    } catch (err) {
      setError(err.message || 'Login failed');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-gray-50 flex items-center justify-center p-4">
      <div className="max-w-md w-full bg-white rounded-3xl border border-gray-200 shadow-xl overflow-hidden">
        {/* Header */}
        <div className="bg-gradient-to-r from-blue-700 to-indigo-800 text-white p-6 text-center">
          <div className="w-12 h-12 rounded-2xl bg-white/10 text-white flex items-center justify-center mx-auto mb-2 border border-white/20">
            <Bus className="h-6 w-6" />
          </div>
          <h2 className="text-xl font-extrabold">Travelia Tour Operations</h2>
          <p className="text-xs text-blue-200 mt-1">Admin & Staff Management Portal</p>
        </div>

        {/* Navigation Tabs */}
        <div className="flex border-b border-gray-200 bg-gray-50/80">
          <button
            type="button"
            onClick={() => {
              setActiveTab('otp');
              setError('');
            }}
            className={`flex-1 py-3 text-xs font-semibold text-center transition-colors border-b-2 ${
              activeTab === 'otp'
                ? 'border-blue-600 text-blue-600 bg-white'
                : 'border-transparent text-gray-500 hover:text-gray-700'
            }`}
          >
            Phone OTP Login
          </button>
          <button
            type="button"
            onClick={() => {
              setActiveTab('password');
              setError('');
            }}
            className={`flex-1 py-3 text-xs font-semibold text-center transition-colors border-b-2 ${
              activeTab === 'password'
                ? 'border-blue-600 text-blue-600 bg-white'
                : 'border-transparent text-gray-500 hover:text-gray-700'
            }`}
          >
            Admin Password Login
          </button>
        </div>

        <div className="p-6">
          {/* Dev Hint Box */}
          <div className="bg-blue-50 border border-blue-200 text-blue-800 text-xs p-3 rounded-xl mb-4 space-y-1">
            <div className="font-bold flex items-center gap-1">
              <CheckCircle className="h-4 w-4 text-blue-600" /> Development Login Credentials:
            </div>
            <div>Admin Phone: <strong className="font-mono">9876543210</strong></div>
            <div>Development Fixed OTP: <strong className="font-mono">123456</strong></div>
            <div>Admin Password: <strong className="font-mono">Admin@123</strong></div>
          </div>

          {error && <div className="bg-rose-50 border border-rose-200 text-rose-700 text-xs p-3 rounded-xl mb-4">{error}</div>}

          {/* TAB 1: PHONE OTP LOGIN */}
          {activeTab === 'otp' && (
            <div>
              {!otpSent ? (
                <form onSubmit={handleSendOtp} className="space-y-4">
                  <Input
                    label="Mobile Phone Number"
                    placeholder="9876543210"
                    value={phone}
                    onChange={(e) => setPhone(e.target.value)}
                    icon={Smartphone}
                    required
                  />
                  <Button type="submit" variant="primary" loading={loading} className="w-full">
                    Send OTP Code
                  </Button>
                </form>
              ) : (
                <form onSubmit={handleVerifyOtp} className="space-y-4">
                  <p className="text-xs text-gray-500 text-center">
                    OTP Code sent to <strong className="text-gray-800">+91 {phone}</strong>
                  </p>
                  <Input
                    label="Enter 6-Digit OTP"
                    placeholder="123456"
                    value={otp}
                    onChange={(e) => setOtp(e.target.value)}
                    icon={ShieldCheck}
                    required
                  />
                  <Button type="submit" variant="primary" loading={loading} className="w-full">
                    Verify & Login
                  </Button>
                  <button
                    type="button"
                    onClick={() => setOtpSent(false)}
                    className="w-full text-center text-xs text-blue-600 hover:underline pt-2"
                  >
                    Change Phone Number
                  </button>
                </form>
              )}
            </div>
          )}

          {/* TAB 2: STAFF PASSWORD LOGIN */}
          {activeTab === 'password' && (
            <form onSubmit={handlePasswordLogin} className="space-y-4">
              <Input
                label="Staff Phone Number"
                placeholder="9876543210"
                value={passPhone}
                onChange={(e) => setPassPhone(e.target.value)}
                icon={Smartphone}
                required
              />
              <Input
                label="Password"
                type="password"
                placeholder="••••••••"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                icon={Lock}
                required
              />
              <Button type="submit" variant="primary" loading={loading} className="w-full">
                Login to Dashboard
              </Button>
            </form>
          )}

          <div className="mt-6 text-center border-t border-gray-100 pt-4">
            <Link to="/" className="text-xs text-gray-500 hover:text-blue-600">
              ← Return to Customer Website
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
};
