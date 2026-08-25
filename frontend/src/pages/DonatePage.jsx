import { useState } from "react";
import {
  Heart,
  Loader2,
  CreditCard,
  Gift,
  Coffee,
  DollarSign,
} from "lucide-react";
import { useAuth } from "../context/AuthContext";
import api from "../api/axios";

const DONATION_PRESETS = [
  {
    amount: 10,
    label: "10 Birr",
    icon: Coffee,
    description: "Buy us a coffee",
  },
  { amount: 50, label: "50 Birr", icon: Gift, description: "Small support" },
  {
    amount: 100,
    label: "100 Birr",
    icon: Heart,
    description: "Show some love",
  },
  {
    amount: 500,
    label: "500 Birr",
    icon: DollarSign,
    description: "Big supporter",
  },
];

const DonatePage = () => {
  const { isAuthenticated } = useAuth();
  const [amount, setAmount] = useState("");
  const [selectedPreset, setSelectedPreset] = useState(null);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState("");

  const handlePresetClick = (preset) => {
    setSelectedPreset(preset.amount);
    setAmount(preset.amount.toString());
  };

  const handleCustomAmount = (e) => {
    const value = e.target.value;
    setAmount(value);
    setSelectedPreset(null);
  };

  const handleDonate = async () => {
    const donationAmount = parseFloat(amount);

    if (!donationAmount || donationAmount < 1) {
      setError("Please enter a valid amount (minimum 1 Birr)");
      return;
    }

    if (donationAmount > 100000) {
      setError("Maximum donation amount is 100,000 Birr");
      return;
    }

    setError("");
    setIsLoading(true);

    try {
      const response = await api.post("/api/payment/donate", {
        amount: donationAmount,
        title: "Donation to BEFA Press",
      });

      if (response.data?.toPayUrl) {
        // Redirect to Telebirr checkout
        window.location.href = response.data.toPayUrl;
      } else {
        setError("Failed to initiate payment. Please try again.");
      }
    } catch (err) {
      console.error("Donation error:", err);
      setError(
        err.response?.data?.message ||
          "Failed to process donation. Please try again.",
      );
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-primary-50 via-white to-secondary-50 py-12 px-4">
      <div className="max-w-2xl mx-auto">
        {/* Header */}
        <div className="text-center mb-10">
          <div className="inline-flex items-center justify-center w-20 h-20 bg-gradient-to-br from-primary-500 to-primary-700 rounded-full mb-6 shadow-lg">
            <Heart className="w-10 h-10 text-white" />
          </div>
          <h1 className="text-4xl font-display font-bold text-neutral-900 mb-3">
            Support BEFA Press
          </h1>
          <p className="text-lg text-neutral-600 max-w-md mx-auto">
            Your donation helps us continue delivering quality journalism and
            in-depth analysis to our readers.
          </p>
        </div>

        {/* Donation Card */}
        <div className="bg-white rounded-2xl shadow-xl p-8 border border-neutral-100">
          {/* Preset Amounts */}
          <div className="mb-8">
            <h3 className="text-sm font-semibold text-neutral-500 uppercase tracking-wider mb-4">
              Choose an amount
            </h3>
            <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
              {DONATION_PRESETS.map((preset) => (
                <button
                  key={preset.amount}
                  onClick={() => handlePresetClick(preset)}
                  className={`p-4 rounded-xl border-2 transition-all duration-200 text-center ${
                    selectedPreset === preset.amount
                      ? "border-primary-500 bg-primary-50 shadow-md"
                      : "border-neutral-200 hover:border-primary-300 hover:bg-neutral-50"
                  }`}
                >
                  <preset.icon
                    className={`w-6 h-6 mx-auto mb-2 ${
                      selectedPreset === preset.amount
                        ? "text-primary-600"
                        : "text-neutral-400"
                    }`}
                  />
                  <div
                    className={`font-bold ${
                      selectedPreset === preset.amount
                        ? "text-primary-700"
                        : "text-neutral-700"
                    }`}
                  >
                    {preset.label}
                  </div>
                  <div className="text-xs text-neutral-500 mt-1">
                    {preset.description}
                  </div>
                </button>
              ))}
            </div>
          </div>

          {/* Custom Amount */}
          <div className="mb-8">
            <h3 className="text-sm font-semibold text-neutral-500 uppercase tracking-wider mb-4">
              Or enter custom amount
            </h3>
            <div className="relative">
              <span className="absolute left-4 top-1/2 -translate-y-1/2 text-neutral-500 font-semibold">
                ETB
              </span>
              <input
                type="number"
                value={amount}
                onChange={handleCustomAmount}
                placeholder="Enter amount"
                min="1"
                max="100000"
                className="w-full pl-14 pr-4 py-4 text-xl font-semibold border-2 border-neutral-200 rounded-xl focus:border-primary-500 focus:ring-2 focus:ring-primary-200 transition-all"
              />
            </div>
          </div>

          {/* Error Message */}
          {error && (
            <div className="mb-6 p-4 bg-red-50 border border-red-200 rounded-lg text-red-700 text-sm">
              {error}
            </div>
          )}

          {/* Donate Button */}
          <button
            onClick={handleDonate}
            disabled={isLoading || !amount}
            className="w-full py-4 px-6 bg-gradient-to-r from-primary-600 to-primary-700 text-white font-bold text-lg rounded-xl shadow-lg hover:shadow-xl hover:from-primary-700 hover:to-primary-800 disabled:opacity-50 disabled:cursor-not-allowed transition-all duration-200 flex items-center justify-center gap-3"
          >
            {isLoading ? (
              <>
                <Loader2 className="w-6 h-6 animate-spin" />
                Processing...
              </>
            ) : (
              <>
                <CreditCard className="w-6 h-6" />
                Donate {amount ? `${amount} Birr` : ""} via Telebirr
              </>
            )}
          </button>

          {/* Payment Info */}
          <div className="mt-6 text-center">
            <p className="text-sm text-neutral-500">
              Secure payment powered by{" "}
              <span className="font-semibold text-green-600">Telebirr</span>
            </p>
          </div>
        </div>

        {/* Trust Badges */}
        <div className="mt-8 text-center">
          <p className="text-sm text-neutral-400">
            🔒 Your payment is secure and encrypted
          </p>
        </div>
      </div>
    </div>
  );
};

export default DonatePage;
