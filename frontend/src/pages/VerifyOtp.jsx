import { useState } from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import toast from 'react-hot-toast';

const VerifyOtp = () => {
  const [otp, setOtp] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const { verifyOtp, resendOtp } = useAuth();
  const location = useLocation();
  const navigate = useNavigate();
  const email = location.state?.email;
  const phone = location.state?.phone;
  const method = location.state?.method || 'EMAIL';

  const isEmail = method === 'EMAIL';
  const target = isEmail ? email : phone;

  const handleSubmit = async (e) => {
    e.preventDefault();
    setIsLoading(true);

    try {
      const data = await verifyOtp({
        email: isEmail ? email : undefined,
        phoneNumber: !isEmail ? phone : undefined,
        otpCode: otp
      });
      toast.success(`${isEmail ? 'Email' : 'Phone'} verified successfully!`);
      const u = data?.user;
      if (u?.role === 'ROLE_INTELLECTUAL' && !u?.isVerified) {
        navigate('/contributor-verification');
      } else if (['ROLE_ADMIN', 'ROLE_SUPER_ADMIN', 'ROLE_EDITOR'].includes(u?.role)) {
        navigate('/admin');
      } else {
        navigate('/');
      }
    } catch (error) {
      toast.error(error.response?.data?.message || 'Invalid OTP');
    } finally {
      setIsLoading(false);
    }
  };

  const handleResend = async () => {
    const toastId = toast.loading('Resending code...');
    try {
      const response = await resendOtp({
        email: isEmail ? email : undefined,
        phoneNumber: !isEmail ? phone : undefined
      });
      toast.success(response.message || 'Code resent successfully', { id: toastId });
    } catch (error) {
      toast.error(error.response?.data?.message || 'Failed to resend code', { id: toastId });
    }
  };

  if (!target) {
    navigate('/register');
    return null;
  }

  return (
    <div className="min-h-[80vh] flex items-center justify-center py-12 px-4">
      <div className="w-full max-w-md">
        <div className="card">
          <div className="card-body text-center">
            {/* Header */}
            <div className="w-16 h-16 ethiopian-gradient rounded-xl flex items-center justify-center mx-auto mb-4">
              <span className="text-white font-bold text-3xl">✓</span>
            </div>
            <h1 className="font-display font-bold text-2xl text-neutral-900 mb-2">
              Verify Your {isEmail ? 'Email' : 'Phone'}
            </h1>
            <p className="text-neutral-600 mb-6">
              We've sent a 6-digit code to <br />
              <span className="font-medium text-neutral-900">{target}</span>
            </p>

            {/* OTP Form */}
            <form onSubmit={handleSubmit} className="space-y-4">
              <div>
                <input
                  type="text"
                  value={otp}
                  onChange={(e) => setOtp(e.target.value.replace(/\D/g, '').slice(0, 6))}
                  required
                  maxLength={6}
                  className="input text-center text-2xl tracking-widest"
                  placeholder="------"
                />
              </div>

              <button
                type="submit"
                disabled={isLoading || otp.length !== 6}
                className="btn-primary w-full py-3"
              >
                {isLoading ? 'Verifying...' : `Verify ${isEmail ? 'Email' : 'Phone'}`}
              </button>
            </form>

            {/* Resend Link */}
            <p className="text-neutral-600 mt-6 text-sm">
              Didn't receive the code?{' '}
              <button 
                onClick={handleResend}
                className="text-primary-600 hover:text-primary-700 font-medium"
              >
                Resend
              </button>
            </p>
          </div>
        </div>
      </div>
    </div>
  );
};

export default VerifyOtp;
