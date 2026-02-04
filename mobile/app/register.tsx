import React, { useState, useRef } from 'react';
import {
  View,
  Text,
  TextInput,
  TouchableOpacity,
  ScrollView,
  ActivityIndicator,
  KeyboardAvoidingView,
  Platform,
  Image,
  Alert,
} from 'react-native';
import { useRouter, Link } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import * as ImagePicker from 'expo-image-picker';
import { api } from '../lib/api';

type Step = 1 | 2 | 3;
type OtpMethod = 'EMAIL' | 'SMS';

interface FormData {
  fullName: string;
  email: string;
  phoneNumber: string;
  password: string;
  confirmPassword: string;
  affiliation: string;
  expertiseField: string;
  bio: string;
  otpMethod: OtpMethod;
  faceImage: string | null;
}

export default function RegisterScreen() {
  const router = useRouter();
  const insets = useSafeAreaInsets();
  
  const [step, setStep] = useState<Step>(1);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState(false);
  
  const [formData, setFormData] = useState<FormData>({
    fullName: '',
    email: '',
    phoneNumber: '',
    password: '',
    confirmPassword: '',
    affiliation: '',
    expertiseField: '',
    bio: '',
    otpMethod: 'EMAIL',
    faceImage: null,
  });
  
  const [showPassword, setShowPassword] = useState(false);

  const updateField = (field: keyof FormData, value: string) => {
    setFormData(prev => ({ ...prev, [field]: value }));
    setError('');
  };

  const validateStep1 = () => {
    if (!formData.fullName.trim()) {
      setError('ሙሉ ስም ያስፈልጋል');
      return false;
    }
    if (!formData.email.trim() || !formData.email.includes('@')) {
      setError('ትክክለኛ ኢሜል ያስገቡ');
      return false;
    }
    if (!formData.phoneNumber.trim()) {
      setError('ስልክ ቁጥር ያስፈልጋል');
      return false;
    }
    if (formData.password.length < 6) {
      setError('የይለፍ ቃል ቢያንስ 6 ቁምፊዎች መሆን አለበት');
      return false;
    }
    if (formData.password !== formData.confirmPassword) {
      setError('የይለፍ ቃሎች አይመሳሰሉም');
      return false;
    }
    return true;
  };

  const validateStep2 = () => {
    if (!formData.affiliation.trim()) {
      setError('ተቋም/ድርጅት ያስገቡ');
      return false;
    }
    if (!formData.expertiseField.trim()) {
      setError('የስራ መስክ ያስገቡ');
      return false;
    }
    return true;
  };

  const handleNext = () => {
    if (step === 1 && validateStep1()) {
      setStep(2);
    } else if (step === 2 && validateStep2()) {
      setStep(3);
    }
  };

  const handleBack = () => {
    if (step > 1) {
      setStep((step - 1) as Step);
      setError('');
    } else {
      router.back();
    }
  };

  const handleSubmit = async () => {
    setLoading(true);
    setError('');

    try {
      await api.register({
        fullName: formData.fullName.trim(),
        email: formData.email.trim(),
        password: formData.password,
        phoneNumber: formData.phoneNumber.trim(),
        affiliation: formData.affiliation.trim(),
        expertiseField: formData.expertiseField.trim(),
        bio: formData.bio.trim(),
        otpMethod: formData.otpMethod,
        faceImage: formData.faceImage,
        role: 'INTELLECTUAL',
      });
      
      setSuccess(true);
    } catch (err: any) {
      console.error('Register error:', err);
      if (err.response?.status === 409) {
        setError('ይህ ኢሜል አስቀድሞ ተመዝግቧል');
      } else if (err.response?.data?.message) {
        setError(err.response.data.message);
      } else {
        setError('ምዝገባ ሳይሳካ ቀርቷል። እባክዎ እንደገና ይሞክሩ');
      }
    } finally {
      setLoading(false);
    }
  };

  // Success state
  if (success) {
    return (
      <View className="flex-1 bg-white items-center justify-center px-6">
        <View className="w-20 h-20 rounded-full bg-green-100 items-center justify-center mb-6">
          <Ionicons name="checkmark-circle" size={48} color="#16a34a" />
        </View>
        <Text className="text-2xl font-bold text-gray-900 text-center mb-2">
          ምዝገባ ተሳክቷል!
        </Text>
        <Text className="text-gray-500 text-center mb-8">
          መለያዎን ለማረጋገጥ {formData.otpMethod === 'EMAIL' ? 'ኢሜልዎን' : 'ስልክዎን'} ይፈትሹ
        </Text>
        <TouchableOpacity
          onPress={() => router.replace('/login')}
          className="bg-[#1E41EB] py-4 px-8 rounded-xl"
        >
          <Text className="text-white font-bold text-lg">ወደ መግቢያ ይሂዱ</Text>
        </TouchableOpacity>
      </View>
    );
  }

  // Step indicator
  const StepIndicator = () => (
    <View className="flex-row items-center justify-center mb-6">
      {[1, 2, 3].map((s) => (
        <View key={s} className="flex-row items-center">
          <View className={`w-8 h-8 rounded-full items-center justify-center ${
            s <= step ? 'bg-[#1E41EB]' : 'bg-gray-200'
          }`}>
            {s < step ? (
              <Ionicons name="checkmark" size={18} color="#fff" />
            ) : (
              <Text className={`font-bold ${s <= step ? 'text-white' : 'text-gray-500'}`}>{s}</Text>
            )}
          </View>
          {s < 3 && (
            <View className={`w-12 h-1 ${s < step ? 'bg-[#1E41EB]' : 'bg-gray-200'}`} />
          )}
        </View>
      ))}
    </View>
  );

  return (
    <KeyboardAvoidingView 
      behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
      className="flex-1 bg-white"
    >
      <ScrollView 
        contentContainerStyle={{ flexGrow: 1 }}
        keyboardShouldPersistTaps="handled"
      >
        <View style={{ paddingTop: insets.top }} className="flex-1 px-6">
          {/* Back Button */}
          <TouchableOpacity 
            onPress={handleBack}
            className="w-10 h-10 items-center justify-center mt-2"
          >
            <Ionicons name="arrow-back" size={24} color="#111827" />
          </TouchableOpacity>

          <StepIndicator />

          {/* Step Headers */}
          <View className="mb-6">
            {step === 1 && (
              <>
                <Text className="text-2xl font-black text-gray-900">መለያ ይፍጠሩ</Text>
                <Text className="text-gray-500 mt-1">የBEFA Press አስተዋያቂ ይሁኑ</Text>
              </>
            )}
            {step === 2 && (
              <>
                <Text className="text-2xl font-black text-gray-900">ሙያዊ መረጃ</Text>
                <Text className="text-gray-500 mt-1">ስለ ልምድዎ ይንገሩን</Text>
              </>
            )}
            {step === 3 && (
              <>
                <Text className="text-2xl font-black text-gray-900">ማንነት ማረጋገጫ</Text>
                <Text className="text-gray-500 mt-1">በፎቶ ማንነትዎን ያረጋግጡ</Text>
              </>
            )}
          </View>

          {/* Error Message */}
          {error ? (
            <View className="bg-red-50 border border-red-200 rounded-lg p-3 mb-4 flex-row items-center">
              <Ionicons name="alert-circle" size={20} color="#dc2626" />
              <Text className="text-red-600 ml-2 flex-1">{error}</Text>
            </View>
          ) : null}

          {/* Step 1: Basic Info */}
          {step === 1 && (
            <>
              <View className="mb-4">
                <Text className="text-gray-700 font-medium mb-2">ሙሉ ስም</Text>
                <View className="flex-row items-center bg-gray-100 rounded-xl px-4 py-3">
                  <Ionicons name="person-outline" size={20} color="#6b7280" />
                  <TextInput
                    placeholder="ለምሳሌ: ዶ/ር አበበ በቀለ"
                    placeholderTextColor="#9ca3af"
                    value={formData.fullName}
                    onChangeText={(v) => updateField('fullName', v)}
                    autoCapitalize="words"
                    className="flex-1 ml-3 text-gray-900"
                  />
                </View>
              </View>

              <View className="mb-4">
                <Text className="text-gray-700 font-medium mb-2">ኢሜል</Text>
                <View className="flex-row items-center bg-gray-100 rounded-xl px-4 py-3">
                  <Ionicons name="mail-outline" size={20} color="#6b7280" />
                  <TextInput
                    placeholder="you@example.com"
                    placeholderTextColor="#9ca3af"
                    value={formData.email}
                    onChangeText={(v) => updateField('email', v)}
                    keyboardType="email-address"
                    autoCapitalize="none"
                    className="flex-1 ml-3 text-gray-900"
                  />
                </View>
              </View>

              <View className="mb-4">
                <Text className="text-gray-700 font-medium mb-2">ስልክ ቁጥር</Text>
                <View className="flex-row items-center bg-gray-100 rounded-xl px-4 py-3">
                  <Ionicons name="call-outline" size={20} color="#6b7280" />
                  <TextInput
                    placeholder="+251 9XX XXX XXX"
                    placeholderTextColor="#9ca3af"
                    value={formData.phoneNumber}
                    onChangeText={(v) => updateField('phoneNumber', v)}
                    keyboardType="phone-pad"
                    className="flex-1 ml-3 text-gray-900"
                  />
                </View>
              </View>

              <View className="flex-row mb-6">
                <View className="flex-1 mr-2">
                  <Text className="text-gray-700 font-medium mb-2">የይለፍ ቃል</Text>
                  <View className="flex-row items-center bg-gray-100 rounded-xl px-4 py-3">
                    <Ionicons name="lock-closed-outline" size={20} color="#6b7280" />
                    <TextInput
                      placeholder="••••••"
                      placeholderTextColor="#9ca3af"
                      value={formData.password}
                      onChangeText={(v) => updateField('password', v)}
                      secureTextEntry={!showPassword}
                      className="flex-1 ml-2 text-gray-900"
                    />
                  </View>
                </View>
                <View className="flex-1 ml-2">
                  <Text className="text-gray-700 font-medium mb-2">ያረጋግጡ</Text>
                  <View className="flex-row items-center bg-gray-100 rounded-xl px-4 py-3">
                    <TextInput
                      placeholder="••••••"
                      placeholderTextColor="#9ca3af"
                      value={formData.confirmPassword}
                      onChangeText={(v) => updateField('confirmPassword', v)}
                      secureTextEntry={!showPassword}
                      className="flex-1 text-gray-900"
                    />
                    <TouchableOpacity onPress={() => setShowPassword(!showPassword)}>
                      <Ionicons 
                        name={showPassword ? "eye-off-outline" : "eye-outline"} 
                        size={20} 
                        color="#6b7280" 
                      />
                    </TouchableOpacity>
                  </View>
                </View>
              </View>
            </>
          )}

          {/* Step 2: Professional Details */}
          {step === 2 && (
            <>
              <View className="mb-4">
                <Text className="text-gray-700 font-medium mb-2">ተቋም / ድርጅት</Text>
                <View className="flex-row items-center bg-gray-100 rounded-xl px-4 py-3">
                  <Ionicons name="business-outline" size={20} color="#6b7280" />
                  <TextInput
                    placeholder="ለምሳሌ: አዲስ አበባ ዩኒቨርሲቲ"
                    placeholderTextColor="#9ca3af"
                    value={formData.affiliation}
                    onChangeText={(v) => updateField('affiliation', v)}
                    className="flex-1 ml-3 text-gray-900"
                  />
                </View>
              </View>

              <View className="mb-4">
                <Text className="text-gray-700 font-medium mb-2">የስራ መስክ</Text>
                <View className="flex-row items-center bg-gray-100 rounded-xl px-4 py-3">
                  <Ionicons name="briefcase-outline" size={20} color="#6b7280" />
                  <TextInput
                    placeholder="ለምሳሌ: ፖለቲካል ሳይንስ, ኢኮኖሚክስ..."
                    placeholderTextColor="#9ca3af"
                    value={formData.expertiseField}
                    onChangeText={(v) => updateField('expertiseField', v)}
                    className="flex-1 ml-3 text-gray-900"
                  />
                </View>
              </View>

              <View className="mb-4">
                <Text className="text-gray-700 font-medium mb-2">ስለራስዎ በአጭሩ</Text>
                <View className="bg-gray-100 rounded-xl px-4 py-3">
                  <TextInput
                    placeholder="ለአንባቢዎች ስለራስዎ ይንገሩ..."
                    placeholderTextColor="#9ca3af"
                    value={formData.bio}
                    onChangeText={(v) => updateField('bio', v)}
                    multiline
                    numberOfLines={4}
                    textAlignVertical="top"
                    className="text-gray-900 min-h-[100px]"
                  />
                </View>
              </View>

              <View className="mb-6">
                <Text className="text-gray-700 font-medium mb-2">የማረጋገጫ ዘዴ</Text>
                <View className="flex-row">
                  <TouchableOpacity
                    onPress={() => updateField('otpMethod', 'EMAIL')}
                    className={`flex-1 flex-row items-center justify-center py-3 rounded-xl mr-2 ${
                      formData.otpMethod === 'EMAIL' ? 'bg-[#1E41EB]' : 'bg-gray-100'
                    }`}
                  >
                    <Ionicons 
                      name="mail" 
                      size={18} 
                      color={formData.otpMethod === 'EMAIL' ? '#fff' : '#6b7280'} 
                    />
                    <Text className={`ml-2 font-medium ${
                      formData.otpMethod === 'EMAIL' ? 'text-white' : 'text-gray-600'
                    }`}>
                      ኢሜል
                    </Text>
                  </TouchableOpacity>
                  <TouchableOpacity
                    onPress={() => updateField('otpMethod', 'SMS')}
                    className={`flex-1 flex-row items-center justify-center py-3 rounded-xl ml-2 ${
                      formData.otpMethod === 'SMS' ? 'bg-[#1E41EB]' : 'bg-gray-100'
                    }`}
                  >
                    <Ionicons 
                      name="call" 
                      size={18} 
                      color={formData.otpMethod === 'SMS' ? '#fff' : '#6b7280'} 
                    />
                    <Text className={`ml-2 font-medium ${
                      formData.otpMethod === 'SMS' ? 'text-white' : 'text-gray-600'
                    }`}>
                      SMS
                    </Text>
                  </TouchableOpacity>
                </View>
              </View>
            </>
          )}

          {/* Step 3: Identity Verification */}
          {step === 3 && (
            <>
              <View className="items-center mb-6">
                <View className="w-20 h-20 rounded-full bg-gray-100 items-center justify-center mb-4">
                  <Ionicons name="camera" size={32} color="#6b7280" />
                </View>
                <Text className="text-gray-500 text-center">
                  የፊት ፎቶ ማንነትዎን ለማረጋገጥ ይረዳል.{'\n'}
                  ይህ ተደራራቢ መለያዎችን ይከላከላል።
                </Text>
              </View>

              {formData.faceImage ? (
                <View className="items-center mb-6">
                  <Image
                    source={{ uri: formData.faceImage }}
                    className="w-48 h-48 rounded-xl"
                  />
                  <TouchableOpacity
                    onPress={() => updateField('faceImage', '')}
                    className="mt-3 flex-row items-center"
                  >
                    <Ionicons name="refresh" size={18} color="#1E41EB" />
                    <Text className="text-[#1E41EB] font-medium ml-1">እንደገና አንሳ</Text>
                  </TouchableOpacity>
                </View>
              ) : (
                <TouchableOpacity
                  onPress={async () => {
                    try {
                      const { status } = await ImagePicker.requestCameraPermissionsAsync();
                      if (status !== 'granted') {
                        setError('ካሜራ ፍቃድ ያስፈልጋል');
                        return;
                      }
                      
                      const result = await ImagePicker.launchCameraAsync({
                        mediaTypes: ImagePicker.MediaTypeOptions.Images,
                        allowsEditing: true,
                        aspect: [1, 1],
                        quality: 0.8,
                        base64: true,
                        cameraType: ImagePicker.CameraType.front, // Front camera for face
                      });
                      
                      if (!result.canceled && result.assets[0]) {
                        const asset = result.assets[0];
                        updateField('faceImage', asset.uri);
                      }
                    } catch (err) {
                      console.error('Camera error:', err);
                      setError('ካሜራ መክፈት አልተቻለም');
                    }
                  }}
                  className="bg-gray-900 rounded-xl py-16 items-center justify-center mb-6"
                >
                  <View className="w-16 h-16 rounded-full bg-white/20 items-center justify-center mb-3">
                    <Ionicons name="camera" size={28} color="#fff" />
                  </View>
                  <Text className="text-white font-medium text-lg">ካሜራ ጀምር</Text>
                  <Text className="text-white/60 text-xs mt-1">የፊት ፎቶ ብቻ</Text>
                </TouchableOpacity>
              )}

              <Text className="text-gray-400 text-xs text-center mb-6">
                ፎቶ ለማስገባት ካሜራ ይጀምሩ (ከጋለሪ መምረጥ አይቻልም)
              </Text>
            </>
          )}

          {/* Navigation Buttons */}
          <View className="flex-row mt-auto mb-6">
            {step > 1 && (
              <TouchableOpacity
                onPress={handleBack}
                className="flex-1 py-4 rounded-xl items-center bg-gray-100 mr-2"
              >
                <Text className="text-gray-700 font-bold text-lg">ተመለስ</Text>
              </TouchableOpacity>
            )}
            
            {step < 3 ? (
              <TouchableOpacity
                onPress={handleNext}
                className={`py-4 rounded-xl items-center bg-[#1E41EB] ${step > 1 ? 'flex-1 ml-2' : 'flex-1'}`}
              >
                <Text className="text-white font-bold text-lg">ቀጥል →</Text>
              </TouchableOpacity>
            ) : (
              <TouchableOpacity
                onPress={handleSubmit}
                disabled={loading}
                className={`flex-1 ml-2 py-4 rounded-xl items-center ${loading ? 'bg-gray-400' : 'bg-[#1E41EB]'}`}
              >
                {loading ? (
                  <ActivityIndicator color="#fff" />
                ) : (
                  <Text className="text-white font-bold text-lg">ምዝገባ ጨርስ</Text>
                )}
              </TouchableOpacity>
            )}
          </View>

          {/* Login Link */}
          <View className="flex-row justify-center mb-8">
            <Text className="text-gray-600">መለያ አለዎት? </Text>
            <Link href="/login" asChild>
              <TouchableOpacity>
                <Text className="text-[#1E41EB] font-bold">ይግቡ</Text>
              </TouchableOpacity>
            </Link>
          </View>
        </View>
      </ScrollView>
    </KeyboardAvoidingView>
  );
}
