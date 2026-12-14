import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext";
import { User, Mail, Lock, Phone, Building, BookOpen, Check, Loader2, ArrowRight, Shield, FileCheck } from 'lucide-react';
import toast from "react-hot-toast";
import NationalIdUploadField from "../components/auth/NationalIdUploadField";

import { useTranslation } from 'react-i18next';

const Register = () => {
  const { t } = useTranslation();
  const [formData, setFormData] = useState({
    fullName: "",
    email: "",
    password: "",
    confirmPassword: "",
    bio: "",
    affiliation: "",
    expertiseField: "",
    phoneNumber: "",
    otpMethod: "EMAIL",
    role: "INTELLECTUAL",
  });

  const [isLoading, setIsLoading] = useState(false);
  const [nationalIdDoc, setNationalIdDoc] = useState(null);
  const [isUploadingDoc, setIsUploadingDoc] = useState(false);
  const [step, setStep] = useState(1); // Multi-step form

  const { register } = useAuth();
  const navigate = useNavigate();

  const handleChange = (e) => setFormData({ ...formData, [e.target.name]: e.target.value });

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (formData.password !== formData.confirmPassword) { toast.error("Passwords do not match"); return; }
    if (!nationalIdDoc?.publicId) { toast.error("Please upload your National ID document"); return; }

    setIsLoading(true);
    try {
      await register({
        ...formData,
        nationalIdPublicId: nationalIdDoc.publicId,
        nationalIdResourceType: nationalIdDoc.resourceType,
        nationalIdFormat: nationalIdDoc.format,
        nationalIdContentType: nationalIdDoc.contentType,
        nationalIdOriginalName: nationalIdDoc.originalName,
        nationalIdStorageType: nationalIdDoc.storageType,
      });
      toast.success("Application submitted! Please verify your OTP code.");
      navigate("/verify-otp", { state: { email: formData.email, phone: formData.phoneNumber, method: formData.otpMethod } });
    } catch (error) {
      console.error("Registration failed", error);
      let errorMsg = "Registration failed";
      if (error.response?.data) {
        if (error.response.data.message) {
          errorMsg = error.response.data.message;
        } else if (error.response.data.errors) {
          const validationErrors = Object.values(error.response.data.errors).join(", ");
          errorMsg = validationErrors || error.response.data.error || "Validation failed";
        } else if (error.response.data.error) {
          errorMsg = error.response.data.error;
        }
      } else if (error.message) {
        errorMsg = error.message;
      }
      toast.error(errorMsg);
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="min-h-screen flex">
      {/* Left Panel */}
      <div className="hidden lg:flex lg:w-2/5 bg-gradient-to-br from-neutral-900 via-neutral-800 to-blue-900 relative overflow-hidden">
        <div className="absolute inset-0 opacity-20">
          <div className="absolute top-20 left-10 w-64 h-64 bg-yellow-400 rounded-full blur-3xl"></div>
          <div className="absolute bottom-20 right-10 w-80 h-80 bg-blue-500 rounded-full blur-3xl"></div>
        </div>
        
        <div className="relative z-10 p-10 flex flex-col justify-between h-full">
          <Link to="/" className="flex flex-col">
            <span className="font-serif text-3xl font-bold tracking-tight text-white leading-none">BEFA</span>
            <div className="flex items-center">
              <span className="font-serif text-lg font-medium tracking-widest text-white/80 uppercase">Press</span>
              <div className="ml-2 h-0.5 w-6 bg-yellow-500"></div>
            </div>
          </Link>
          
          <div className="text-white">
            <h2 className="font-serif text-3xl font-bold mb-4">Become a BEFA Press Contributor</h2>
            <p className="text-neutral-300 text-lg mb-8">Share your expertise and analysis with thousands of readers across Ethiopia.</p>
            
            <div className="space-y-4">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 bg-white/10 rounded-lg flex items-center justify-center">
                  <BookOpen className="w-5 h-5 text-yellow-400" />
                </div>
                <span className="text-neutral-200">Publish opinion articles</span>
              </div>
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 bg-white/10 rounded-lg flex items-center justify-center">
                  <User className="w-5 h-5 text-yellow-400" />
                </div>
                <span className="text-neutral-200">Build your author profile</span>
              </div>
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 bg-white/10 rounded-lg flex items-center justify-center">
                  <Shield className="w-5 h-5 text-yellow-400" />
                </div>
                <span className="text-neutral-200">Verified contributor badge</span>
              </div>
            </div>
          </div>
          
          <p className="text-neutral-400 text-sm">Join 50+ verified intellectuals and experts</p>
        </div>
      </div>

      {/* Right Panel - Form */}
      <div className="w-full lg:w-3/5 bg-neutral-50 overflow-y-auto">
        <div className="max-w-xl mx-auto px-6 py-10">
          {/* Mobile Logo */}
          <div className="lg:hidden text-center mb-8">
            <Link to="/" className="inline-flex flex-col items-center">
              <span className="font-serif text-2xl font-bold tracking-tight text-blue-900 leading-none">BEFA</span>
              <div className="flex items-center">
                <span className="font-serif text-sm font-medium tracking-widest text-blue-900/80 uppercase">Press</span>
                <div className="ml-1 h-0.5 w-4 bg-yellow-500"></div>
              </div>
            </Link>
          </div>

          {/* Progress Steps */}
          <div className="flex items-center justify-center gap-2 mb-8">
            {[1, 2, 3].map((s) => (
              <div key={s} className="flex items-center">
                <div className={`w-8 h-8 rounded-full flex items-center justify-center font-medium text-sm ${step >= s ? 'bg-blue-900 text-white' : 'bg-neutral-200 text-neutral-500'}`}>
                  {step > s ? <Check className="w-4 h-4" /> : s}
                </div>
                {s < 3 && <div className={`w-12 h-1 mx-1 ${step > s ? 'bg-blue-900' : 'bg-neutral-200'}`}></div>}
              </div>
            ))}
          </div>

          <form onSubmit={handleSubmit} className="bg-white rounded-2xl shadow-lg p-8">
            <h1 className="font-serif text-2xl font-bold text-neutral-900 text-center mb-2">
              {step === 1 && t('auth.registerTitle')}
              {step === 2 && "Professional Details"}
              {step === 3 && "Identity Verification"}
            </h1>
            <p className="text-neutral-500 text-center mb-8">
              {step === 1 && t('auth.registerSubtitle')}
              {step === 2 && "Tell us about your expertise"}
              {step === 3 && "Upload your National ID for verification"}
            </p>

            {/* Step 1: Basic Info */}
            {step === 1 && (
              <div className="space-y-4">
                <div>
                  <label className="block text-sm font-medium text-neutral-700 mb-1">{t('auth.fullName')}</label>
                  <div className="relative">
                    <User className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-neutral-400" />
                    <input type="text" name="fullName" value={formData.fullName} onChange={handleChange} required className="w-full pl-11 pr-4 py-3 border border-neutral-300 rounded-xl focus:ring-2 focus:ring-blue-500 focus:border-transparent" placeholder="Dr. Abebe Bekele" />
                  </div>
                </div>
                <div>
                  <label className="block text-sm font-medium text-neutral-700 mb-1">{t('auth.email')}</label>
                  <div className="relative">
                    <Mail className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-neutral-400" />
                    <input type="email" name="email" value={formData.email} onChange={handleChange} required className="w-full pl-11 pr-4 py-3 border border-neutral-300 rounded-xl focus:ring-2 focus:ring-blue-500 focus:border-transparent" placeholder="you@example.com" />
                  </div>
                </div>
                <div>
                  <label className="block text-sm font-medium text-neutral-700 mb-1">{t('auth.phone')}</label>
                  <div className="relative">
                    <Phone className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-neutral-400" />
                    <input type="tel" name="phoneNumber" value={formData.phoneNumber} onChange={handleChange} required className="w-full pl-11 pr-4 py-3 border border-neutral-300 rounded-xl focus:ring-2 focus:ring-blue-500 focus:border-transparent" placeholder="+251 9XX XXX XXX" />
                  </div>
                </div>
                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <label className="block text-sm font-medium text-neutral-700 mb-1">Password</label>
                    <div className="relative">
                      <Lock className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-neutral-400" />
                      <input type="password" name="password" value={formData.password} onChange={handleChange} required minLength={6} className="w-full pl-11 pr-4 py-3 border border-neutral-300 rounded-xl focus:ring-2 focus:ring-blue-500 focus:border-transparent" placeholder="••••••" />
                    </div>
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-neutral-700 mb-1">Confirm</label>
                    <input type="password" name="confirmPassword" value={formData.confirmPassword} onChange={handleChange} required className="w-full px-4 py-3 border border-neutral-300 rounded-xl focus:ring-2 focus:ring-blue-500 focus:border-transparent" placeholder="••••••" />
                  </div>
                </div>
                <button type="button" onClick={() => setStep(2)} className="w-full py-3 bg-blue-900 text-white font-semibold rounded-xl hover:bg-blue-800 flex items-center justify-center gap-2">
                  Continue <ArrowRight className="w-5 h-5" />
                </button>
              </div>
            )}

            {/* Step 2: Professional Info */}
            {step === 2 && (
              <div className="space-y-4">
                <div>
                  <label className="block text-sm font-medium text-neutral-700 mb-1">Affiliation / Organization</label>
                  <div className="relative">
                    <Building className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-neutral-400" />
                    <input type="text" name="affiliation" value={formData.affiliation} onChange={handleChange} className="w-full pl-11 pr-4 py-3 border border-neutral-300 rounded-xl focus:ring-2 focus:ring-blue-500 focus:border-transparent" placeholder="Addis Ababa University" />
                  </div>
                </div>
                <div>
                  <label className="block text-sm font-medium text-neutral-700 mb-1">Field of Expertise</label>
                  <div className="relative">
                    <BookOpen className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-neutral-400" />
                    <input type="text" name="expertiseField" value={formData.expertiseField} onChange={handleChange} className="w-full pl-11 pr-4 py-3 border border-neutral-300 rounded-xl focus:ring-2 focus:ring-blue-500 focus:border-transparent" placeholder="Political Science, Economics..." />
                  </div>
                </div>
                <div>
                  <label className="block text-sm font-medium text-neutral-700 mb-1">Short Bio</label>
                  <textarea name="bio" value={formData.bio} onChange={handleChange} rows={3} className="w-full px-4 py-3 border border-neutral-300 rounded-xl focus:ring-2 focus:ring-blue-500 focus:border-transparent resize-none" placeholder="Tell readers about yourself..." />
                </div>
                <div>
                  <label className="block text-sm font-medium text-neutral-700 mb-2">Verification Method</label>
                  <div className="flex gap-4">
                    <label className={`flex-1 p-4 border rounded-xl cursor-pointer transition-colors ${formData.otpMethod === 'EMAIL' ? 'border-blue-500 bg-blue-50' : 'border-neutral-200 hover:border-neutral-300'}`}>
                      <input type="radio" name="otpMethod" value="EMAIL" checked={formData.otpMethod === "EMAIL"} onChange={handleChange} className="sr-only" />
                      <div className="flex items-center gap-2">
                        <Mail className={`w-5 h-5 ${formData.otpMethod === 'EMAIL' ? 'text-blue-600' : 'text-neutral-400'}`} />
                        <span className={formData.otpMethod === 'EMAIL' ? 'text-blue-900 font-medium' : 'text-neutral-600'}>Email</span>
                      </div>
                    </label>
                    <label className={`flex-1 p-4 border rounded-xl cursor-pointer transition-colors ${formData.otpMethod === 'SMS' ? 'border-blue-500 bg-blue-50' : 'border-neutral-200 hover:border-neutral-300'}`}>
                      <input type="radio" name="otpMethod" value="SMS" checked={formData.otpMethod === "SMS"} onChange={handleChange} className="sr-only" />
                      <div className="flex items-center gap-2">
                        <Phone className={`w-5 h-5 ${formData.otpMethod === 'SMS' ? 'text-blue-600' : 'text-neutral-400'}`} />
                        <span className={formData.otpMethod === 'SMS' ? 'text-blue-900 font-medium' : 'text-neutral-600'}>SMS</span>
                      </div>
                    </label>
                  </div>
                </div>
                <div className="flex gap-3">
                  <button type="button" onClick={() => setStep(1)} className="flex-1 py-3 border border-neutral-300 text-neutral-700 font-medium rounded-xl hover:bg-neutral-50">Back</button>
                  <button type="button" onClick={() => setStep(3)} className="flex-1 py-3 bg-blue-900 text-white font-semibold rounded-xl hover:bg-blue-800 flex items-center justify-center gap-2">
                    Continue <ArrowRight className="w-5 h-5" />
                  </button>
                </div>
              </div>
            )}

            {/* Step 3: National ID Document Verification */}
            {step === 3 && (
              <div className="space-y-6">
                <div className="text-center">
                  <div className="w-16 h-16 bg-blue-100 rounded-full flex items-center justify-center mx-auto mb-4">
                    <FileCheck className="w-8 h-8 text-blue-600" />
                  </div>
                  <p className="text-neutral-600 text-sm">
                    Upload a clear photo or PDF scan of your National ID. Our editorial team will review your document before activating contributor publishing access.
                  </p>
                </div>

                <NationalIdUploadField
                  uploadedDocument={nationalIdDoc}
                  onUploadComplete={setNationalIdDoc}
                  onClear={() => setNationalIdDoc(null)}
                  onUploadingChange={setIsUploadingDoc}
                />

                <div className="flex gap-3">
                  <button type="button" onClick={() => setStep(2)} className="flex-1 py-3 border border-neutral-300 text-neutral-700 font-medium rounded-xl hover:bg-neutral-50">Back</button>
                  <button
                    type="submit"
                    disabled={isLoading || isUploadingDoc || !nationalIdDoc?.publicId}
                    className="flex-1 py-3 bg-blue-900 text-white font-semibold rounded-xl hover:bg-blue-800 disabled:opacity-50 flex items-center justify-center gap-2"
                  >
                    {isLoading ? <><Loader2 className="w-5 h-5 animate-spin" /> Submitting...</> : <>Complete Registration</>}
                  </button>
                </div>
              </div>
            )}

            <p className="text-center text-neutral-500 mt-6 text-sm">
              Already have an account? <Link to="/login" className="text-blue-600 font-medium hover:underline">Sign in</Link>
            </p>
          </form>
        </div>
      </div>
    </div>
  );
};

export default Register;
