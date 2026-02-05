import React, { useState } from 'react';
import { useTranslation } from 'react-i18next';
import { Heart, Gift, Coffee, Star, ArrowRight, Loader2, CheckCircle, AlertCircle } from 'lucide-react';
import api from '../services/api';

const presetAmounts = [10, 25, 50, 100, 250, 500];

const DonatePage = () => {
  const { t } = useTranslation();
  const [amount, setAmount] = useState('');
  const [customAmount, setCustomAmount] = useState('');
  const [donorName, setDonorName] = useState('');
  const [donorEmail, setDonorEmail] = useState('');
  const [message, setMessage] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState(false);

  const handleAmountSelect = (value) => {
    setAmount(value);
    setCustomAmount('');
    setError('');
  };

  const handleCustomAmountChange = (e) => {
    const value = e.target.value;
    if (value === '' || /^\d+$/.test(value)) {
      setCustomAmount(value);
      setAmount('');
      setError('');
    }
  };

  const getSelectedAmount = () => {
    return customAmount || amount;
  };

  const handleDonate = async (e) => {
    e.preventDefault();
    
    const selectedAmount = getSelectedAmount();
    if (!selectedAmount || parseFloat(selectedAmount) < 1) {
      setError('Please select or enter an amount (minimum 1 ETB)');
      return;
    }

    setLoading(true);
    setError('');

    try {
      const response = await api.post('/api/payment/donate', {
        amount: parseFloat(selectedAmount),
        title: `Donation to BEFA Press${donorName ? ` from ${donorName}` : ''}`,
        donorName,
        donorEmail,
        message
      });

      if (response.data.status === 'success' && response.data.checkoutUrl) {
        // Redirect to Telebirr checkout
        window.location.href = response.data.checkoutUrl;
      } else {
        setError(response.data.message || 'Failed to initiate payment');
      }
    } catch (err) {
      console.error('Donation error:', err);
      setError(err.response?.data?.message || 'Failed to process donation. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-900 via-purple-900 to-slate-900 py-12 px-4">
      <div className="max-w-4xl mx-auto">
        {/* Header */}
        <div className="text-center mb-12">
          <div className="inline-flex items-center justify-center w-20 h-20 rounded-full bg-gradient-to-r from-pink-500 to-rose-500 mb-6">
            <Heart className="w-10 h-10 text-white" />
          </div>
          <h1 className="text-4xl md:text-5xl font-bold text-white mb-4">
            Support BEFA Press
          </h1>
          <p className="text-xl text-gray-300 max-w-2xl mx-auto">
            Your contribution helps us deliver quality Ethiopian news and opinions. 
            Every Birr makes a difference!
          </p>
        </div>

        {/* Main Card */}
        <div className="bg-white/10 backdrop-blur-lg rounded-3xl p-8 md:p-10 shadow-2xl border border-white/20">
          {success ? (
            <div className="text-center py-12">
              <CheckCircle className="w-20 h-20 text-green-400 mx-auto mb-6" />
              <h2 className="text-3xl font-bold text-white mb-4">Thank You!</h2>
              <p className="text-gray-300 text-lg">
                Your donation has been processed. We appreciate your support!
              </p>
            </div>
          ) : (
            <form onSubmit={handleDonate}>
              {/* Amount Selection */}
              <div className="mb-8">
                <label className="block text-white text-lg font-semibold mb-4">
                  Select Amount (ETB)
                </label>
                <div className="grid grid-cols-3 md:grid-cols-6 gap-3 mb-4">
                  {presetAmounts.map((preset) => (
                    <button
                      key={preset}
                      type="button"
                      onClick={() => handleAmountSelect(preset)}
                      className={`py-3 px-4 rounded-xl font-bold text-lg transition-all duration-200 ${
                        amount === preset
                          ? 'bg-gradient-to-r from-pink-500 to-rose-500 text-white shadow-lg scale-105'
                          : 'bg-white/10 text-white hover:bg-white/20 border border-white/30'
                      }`}
                    >
                      {preset}
                    </button>
                  ))}
                </div>
                
                {/* Custom Amount */}
                <div className="relative">
                  <span className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-400 font-semibold">
                    ETB
                  </span>
                  <input
                    type="text"
                    value={customAmount}
                    onChange={handleCustomAmountChange}
                    placeholder="Enter custom amount"
                    className="w-full pl-16 pr-4 py-4 rounded-xl bg-white/10 border border-white/30 text-white placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-pink-500 focus:border-transparent text-lg"
                  />
                </div>
              </div>

              {/* Donor Info (Optional) */}
              <div className="grid md:grid-cols-2 gap-4 mb-6">
                <div>
                  <label className="block text-gray-300 mb-2">Name (Optional)</label>
                  <input
                    type="text"
                    value={donorName}
                    onChange={(e) => setDonorName(e.target.value)}
                    placeholder="Your name"
                    className="w-full px-4 py-3 rounded-xl bg-white/10 border border-white/30 text-white placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-pink-500"
                  />
                </div>
                <div>
                  <label className="block text-gray-300 mb-2">Email (Optional)</label>
                  <input
                    type="email"
                    value={donorEmail}
                    onChange={(e) => setDonorEmail(e.target.value)}
                    placeholder="your@email.com"
                    className="w-full px-4 py-3 rounded-xl bg-white/10 border border-white/30 text-white placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-pink-500"
                  />
                </div>
              </div>

              {/* Message */}
              <div className="mb-6">
                <label className="block text-gray-300 mb-2">Message (Optional)</label>
                <textarea
                  value={message}
                  onChange={(e) => setMessage(e.target.value)}
                  placeholder="Leave a message of support..."
                  rows={3}
                  className="w-full px-4 py-3 rounded-xl bg-white/10 border border-white/30 text-white placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-pink-500 resize-none"
                />
              </div>

              {/* Error Message */}
              {error && (
                <div className="mb-6 p-4 rounded-xl bg-red-500/20 border border-red-500/50 flex items-center gap-3">
                  <AlertCircle className="w-5 h-5 text-red-400 flex-shrink-0" />
                  <p className="text-red-300">{error}</p>
                </div>
              )}

              {/* Submit Button */}
              <button
                type="submit"
                disabled={loading || (!amount && !customAmount)}
                className="w-full py-4 px-8 rounded-xl bg-gradient-to-r from-pink-500 to-rose-500 text-white font-bold text-xl shadow-lg hover:shadow-xl hover:scale-[1.02] transition-all duration-200 disabled:opacity-50 disabled:cursor-not-allowed disabled:hover:scale-100 flex items-center justify-center gap-3"
              >
                {loading ? (
                  <>
                    <Loader2 className="w-6 h-6 animate-spin" />
                    Processing...
                  </>
                ) : (
                  <>
                    <span>Donate {getSelectedAmount() ? `${getSelectedAmount()} ETB` : ''} with Telebirr</span>
                    <ArrowRight className="w-6 h-6" />
                  </>
                )}
              </button>

              {/* Payment Provider */}
              <p className="text-center text-gray-400 mt-4 text-sm">
                Secure payment powered by Telebirr
              </p>
            </form>
          )}
        </div>

        {/* Why Donate Section */}
        <div className="mt-12 grid md:grid-cols-3 gap-6">
          <div className="bg-white/5 backdrop-blur rounded-2xl p-6 text-center">
            <Gift className="w-10 h-10 text-pink-400 mx-auto mb-4" />
            <h3 className="text-white font-semibold text-lg mb-2">Support Quality Journalism</h3>
            <p className="text-gray-400 text-sm">
              Help us continue delivering accurate and impactful news coverage.
            </p>
          </div>
          <div className="bg-white/5 backdrop-blur rounded-2xl p-6 text-center">
            <Coffee className="w-10 h-10 text-amber-400 mx-auto mb-4" />
            <h3 className="text-white font-semibold text-lg mb-2">Keep Us Independent</h3>
            <p className="text-gray-400 text-sm">
              Your donations help maintain our editorial independence.
            </p>
          </div>
          <div className="bg-white/5 backdrop-blur rounded-2xl p-6 text-center">
            <Star className="w-10 h-10 text-yellow-400 mx-auto mb-4" />
            <h3 className="text-white font-semibold text-lg mb-2">Make an Impact</h3>
            <p className="text-gray-400 text-sm">
              Every contribution directly supports Ethiopian journalism.
            </p>
          </div>
        </div>
      </div>
    </div>
  );
};

export default DonatePage;
