import React, { useState } from 'react';
import { Modal } from '../common/Modal';
import { Button } from '../common/Button';
import { Input } from '../common/Input';
import { Smartphone, CheckCircle, ShieldCheck } from 'lucide-react';
import { useAuth } from '../../context/AuthContext';

export const OtpModal = ({ isOpen, onClose, phone, onSuccess, customerName = '' }) => {
  const { verifyOtp, sendOtp } = useAuth();
  const [otp, setOtp] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [resending, setResending] = useState(false);

  const handleVerify = async (e) => {
    e.preventDefault();
    if (!otp || otp.length < 4) {
      setError('Please enter valid OTP (Use dev OTP: 123456)');
      return;
    }

    setLoading(true);
    setError('');

    try {
      const res = await verifyOtp(phone, otp, customerName);
      if (res.success) {
        onSuccess(res.user);
        onClose();
      }
    } catch (err) {
      setError(err.message || 'OTP verification failed. Please try 123456.');
    } finally {
      setLoading(false);
    }
  };

  const handleResend = async () => {
    setResending(true);
    try {
      await sendOtp(phone);
      setError('');
      alert('OTP re-sent! (Dev Fixed OTP: 123456)');
    } catch (err) {
      setError('Failed to resend OTP');
    } finally {
      setResending(false);
    }
  };

  return (
    <Modal isOpen={isOpen} onClose={onClose} title="Phone OTP Verification" maxWidth="max-w-md">
      <form onSubmit={handleVerify} className="space-y-4 text-center">
        <div className="mx-auto w-12 h-12 rounded-2xl bg-blue-50 text-blue-600 flex items-center justify-center mb-2">
          <ShieldCheck className="h-6 w-6" />
        </div>

        <div>
          <h4 className="text-sm font-semibold text-gray-900">Verify Your Phone Number</h4>
          <p className="text-xs text-gray-500 mt-1">
            An authentication code was sent to <span className="font-semibold text-gray-800">+91 {phone}</span>
          </p>
        </div>

        {/* Development Fixed OTP Alert */}
        <div className="bg-amber-50 border border-amber-200 text-amber-800 text-xs p-3 rounded-xl flex items-center gap-2 text-left">
          <CheckCircle className="h-4 w-4 text-amber-600 shrink-0" />
          <span>Development Fixed OTP: <strong className="font-mono text-sm tracking-wider">123456</strong></span>
        </div>

        <Input
          label="Enter 6-Digit OTP"
          type="text"
          maxLength={6}
          placeholder="123456"
          value={otp}
          onChange={(e) => setOtp(e.target.value)}
          error={error}
          required
          className="text-center font-mono text-lg tracking-widest"
        />

        <div className="flex justify-between items-center text-xs">
          <span className="text-gray-400">Didn't receive code?</span>
          <button
            type="button"
            disabled={resending}
            onClick={handleResend}
            className="text-blue-600 hover:underline font-medium"
          >
            {resending ? 'Sending...' : 'Resend OTP'}
          </button>
        </div>

        <div className="pt-3">
          <Button type="submit" variant="primary" loading={loading} className="w-full">
            Verify & Confirm Booking
          </Button>
        </div>
      </form>
    </Modal>
  );
};
