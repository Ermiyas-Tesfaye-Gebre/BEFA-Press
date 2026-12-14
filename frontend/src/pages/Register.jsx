import { useState, useRef, useEffect } from "react";
import { Link, useNavigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext";
import { User, Mail, Lock, Phone, Building, BookOpen, Camera, Check, Loader2, ArrowRight, Shield } from 'lucide-react';
import toast from "react-hot-toast";
import Webcam from "react-webcam";
import * as faceapi from "face-api.js";
import axios from "axios";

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
  const [modelsLoaded, setModelsLoaded] = useState(false);
  const [faceDescriptor, setFaceDescriptor] = useState(null);
  const [faceImage, setFaceImage] = useState(null);
  const [capturedImage, setCapturedImage] = useState(null);
  const [isCapturing, setIsCapturing] = useState(false);
  const [cameraActive, setCameraActive] = useState(false);
  const [step, setStep] = useState(1); // Multi-step form

  const webcamRef = useRef(null);
  const canvasRef = useRef(null);
  const detectionInterval = useRef(null);
  const latestDetectionRef = useRef(null);
  const { register } = useAuth();
  const navigate = useNavigate();

  // Load Face API Models
  useEffect(() => {
    const loadModels = async () => {
      try {
        const MODEL_URL = "/models";
        await Promise.all([
          faceapi.nets.ssdMobilenetv1.loadFromUri(MODEL_URL),
          faceapi.nets.faceLandmark68Net.loadFromUri(MODEL_URL),
          faceapi.nets.faceRecognitionNet.loadFromUri(MODEL_URL),
        ]);
        setModelsLoaded(true);
      } catch (err) {
        console.error("Error loading face models", err);
      }
    };
    loadModels();

    const startDetection = () => {
      detectionInterval.current = setInterval(async () => {
        if (!webcamRef.current?.video || !canvasRef.current) return;

        const video = webcamRef.current.video;
        if (video.readyState === 4) {
          const displaySize = { width: video.videoWidth, height: video.videoHeight };
          faceapi.matchDimensions(canvasRef.current, displaySize);

          const detections = await faceapi.detectSingleFace(
            video,
            new faceapi.SsdMobilenetv1Options({ minConfidence: 0.35 })
          );

          const canvas = canvasRef.current;
          const ctx = canvas.getContext("2d");
          ctx.clearRect(0, 0, canvas.width, canvas.height);

          if (detections) {
            const resizedDetections = faceapi.resizeResults(detections, displaySize);
            const box = resizedDetections.box;
            const faceWidthPercentage = (box.width / displaySize.width) * 100;
            const isCloseEnough = faceWidthPercentage > 25;

            const color = isCloseEnough ? "#22c55e" : "#ef4444";
            const message = isCloseEnough ? "✓ Perfect!" : "Move Closer";

            const centerX = box.x + box.width / 2;
            const centerY = box.y + box.height / 2;
            const radiusX = box.width * 0.6;
            const radiusY = box.height * 0.8;

            ctx.beginPath();
            ctx.ellipse(centerX, centerY, radiusX, radiusY, 0, 0, 2 * Math.PI);
            ctx.lineWidth = 3;
            ctx.strokeStyle = color;
            ctx.stroke();

            ctx.font = "bold 18px sans-serif";
            ctx.fillStyle = color;
            ctx.textAlign = "center";
            ctx.fillText(message, centerX, box.y - 10);
          }
        }
      }, 350);
    };

    if (modelsLoaded && cameraActive) startDetection();
    return () => { if (detectionInterval.current) clearInterval(detectionInterval.current); };
  }, [modelsLoaded, cameraActive]);

  const handleChange = (e) => setFormData({ ...formData, [e.target.name]: e.target.value });

  const capture = async () => {
    const imageSrc = webcamRef.current?.getScreenshot();
    if (!imageSrc) return;

    setCapturedImage(imageSrc);
    setIsCapturing(true);

    try {
      if (!modelsLoaded) {
        throw new Error("Face recognition models are still loading. Please wait a moment and try again.");
      }

      // Extract 128-d face descriptor in the browser using already-loaded face-api.js models
      const img = new Image();
      img.src = imageSrc;
      await new Promise((resolve, reject) => {
        img.onload = resolve;
        img.onerror = () => reject(new Error("Failed to process captured image."));
      });

      const detection = await faceapi
        .detectSingleFace(img, new faceapi.SsdMobilenetv1Options({ minConfidence: 0.35 }))
        .withFaceLandmarks()
        .withFaceDescriptor();

      if (!detection?.descriptor) {
        setCapturedImage(null);
        setFaceDescriptor(null);
        setFaceImage(null);
        toast.error("No face detected. Please position your face clearly in the frame and try again.");
        return;
      }

      const descriptorJson = JSON.stringify(Array.from(detection.descriptor));

      const res = await fetch(imageSrc);
      const blob = await res.blob();
      const file = new File([blob], "face_capture.jpg", { type: "image/jpeg" });
      const uploadData = new FormData();
      uploadData.append("file", file);
      uploadData.append("faceDescriptor", descriptorJson);

      const response = await axios.post("/api/v1/upload/face-verification", uploadData);

      setFaceImage(response.data.url);
      setFaceDescriptor(response.data.faceDescriptor || descriptorJson);
      toast.success("Face captured and verified!");
    } catch (error) {
      console.error("Face capture/verification failed", error);
      setCapturedImage(null);
      setFaceDescriptor(null);
      setFaceImage(null);
      const errorMsg = error.response?.data?.error || error.response?.data?.message || error.message || "No face detected or image quality too low. Please try again.";
      toast.error(errorMsg);
    } finally {
      setIsCapturing(false);
    }
  };

  const retake = () => { setCapturedImage(null); setFaceDescriptor(null); setFaceImage(null); };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (formData.password !== formData.confirmPassword) { toast.error("Passwords do not match"); return; }
    if (!faceDescriptor || !faceImage) { toast.error("Please complete face verification"); return; }

    setIsLoading(true);
    try {
      await register({ ...formData, faceDescriptor, faceImage });
      toast.success("Registration successful! Please verify your account.");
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
              {step === 3 && "Verify your identity with a photo"}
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

            {/* Step 3: Face Verification */}
            {step === 3 && (
              <div className="space-y-6">
                <div className="text-center">
                  <div className="w-16 h-16 bg-blue-100 rounded-full flex items-center justify-center mx-auto mb-4">
                    <Camera className="w-8 h-8 text-blue-600" />
                  </div>
                  <p className="text-neutral-600 text-sm">Take a clear photo of your face for identity verification. This helps prevent duplicate accounts.</p>
                </div>

                <div className="flex flex-col items-center">
                  {!capturedImage ? (
                    <div className="relative w-full max-w-sm aspect-[4/3] bg-neutral-900 rounded-xl overflow-hidden">
                      {!cameraActive ? (
                        <div className="absolute inset-0 flex items-center justify-center">
                          <button type="button" onClick={() => setCameraActive(true)} className="px-6 py-3 bg-white text-neutral-900 font-semibold rounded-lg hover:bg-neutral-100 flex items-center gap-2">
                            <Camera className="w-5 h-5" /> Start Camera
                          </button>
                        </div>
                      ) : modelsLoaded ? (
                        <>
                          <Webcam audio={false} ref={webcamRef} screenshotFormat="image/jpeg" className="w-full h-full object-cover" videoConstraints={{ facingMode: "user" }} />
                          <canvas ref={canvasRef} className="absolute top-0 left-0 w-full h-full" />
                        </>
                      ) : (
                        <div className="absolute inset-0 flex items-center justify-center text-white">
                          <Loader2 className="w-6 h-6 animate-spin mr-2" /> Loading camera...
                        </div>
                      )}
                    </div>
                  ) : (
                    <div className="relative w-full max-w-sm aspect-[4/3] bg-neutral-900 rounded-xl overflow-hidden">
                      <img src={capturedImage} alt="Captured" className="w-full h-full object-cover" />
                      {faceDescriptor && (
                        <div className="absolute top-3 right-3 px-3 py-1.5 bg-green-500 text-white text-sm font-medium rounded-full flex items-center gap-1">
                          <Check className="w-4 h-4" /> Verified
                        </div>
                      )}
                    </div>
                  )}

                  <div className="flex gap-3 mt-4">
                    {!capturedImage && cameraActive && (
                      <button type="button" onClick={capture} disabled={!modelsLoaded || isCapturing} className="px-6 py-2.5 bg-blue-900 text-white font-medium rounded-lg hover:bg-blue-800 disabled:opacity-50 flex items-center gap-2">
                        {isCapturing ? <><Loader2 className="w-4 h-4 animate-spin" /> Processing...</> : <><Camera className="w-4 h-4" /> Capture Photo</>}
                      </button>
                    )}
                    {capturedImage && (
                      <button type="button" onClick={retake} className="px-6 py-2.5 border border-red-300 text-red-600 font-medium rounded-lg hover:bg-red-50">Retake Photo</button>
                    )}
                  </div>
                </div>

                <div className="flex gap-3">
                  <button type="button" onClick={() => setStep(2)} className="flex-1 py-3 border border-neutral-300 text-neutral-700 font-medium rounded-xl hover:bg-neutral-50">Back</button>
                  <button type="submit" disabled={isLoading || !faceDescriptor} className="flex-1 py-3 bg-blue-900 text-white font-semibold rounded-xl hover:bg-blue-800 disabled:opacity-50 flex items-center justify-center gap-2">
                    {isLoading ? <><Loader2 className="w-5 h-5 animate-spin" /> Registering...</> : <>Complete Registration</>}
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
