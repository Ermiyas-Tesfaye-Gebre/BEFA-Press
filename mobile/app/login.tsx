import React, { useState } from 'react';
import {
  View,
  Text,
  TextInput,
  TouchableOpacity,
  ScrollView,
  ActivityIndicator,
  KeyboardAvoidingView,
  Platform,
} from 'react-native';
import { useRouter, Link } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { api, authStorage } from '../lib/api';

export default function LoginScreen() {
  const router = useRouter();
  const insets = useSafeAreaInsets();
  
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const handleLogin = async () => {
    if (!email.trim() || !password.trim()) {
      setError('ኢሜል እና የይለፍ ቃል ያስገቡ');
      return;
    }

    setLoading(true);
    setError('');

    try {
      const response = await api.login(email.trim(), password);
      const { accessToken, refreshToken } = response.data;
      
      await authStorage.setTokens(accessToken, refreshToken);
      
      // Navigate to home on success
      router.replace('/');
    } catch (err: any) {
      console.error('Login error:', err);
      if (err.response?.status === 401) {
        setError('ኢሜል ወይም የይለፍ ቃል ትክክል አይደለም');
      } else if (err.response?.status === 403) {
        setError('መለያዎ ገና አልተረጋገጠም');
      } else {
        setError('ግንኙነት ሳይሳካ ቀርቷል። እባክዎ እንደገና ይሞክሩ');
      }
    } finally {
      setLoading(false);
    }
  };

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
            onPress={() => router.back()}
            className="w-10 h-10 items-center justify-center mt-2"
          >
            <Ionicons name="arrow-back" size={24} color="#111827" />
          </TouchableOpacity>

          {/* Header */}
          <View className="mt-8 mb-8">
            <Text className="text-3xl font-black text-gray-900">ወደ BEFA Press</Text>
            <Text className="text-3xl font-black text-gray-900">እንኳን ደህና መጡ</Text>
            <Text className="text-gray-500 mt-2">
              መለያዎን ያስገቡ ወይም አዲስ ይፍጠሩ
            </Text>
          </View>

          {/* Error Message */}
          {error ? (
            <View className="bg-red-50 border border-red-200 rounded-lg p-3 mb-4 flex-row items-center">
              <Ionicons name="alert-circle" size={20} color="#dc2626" />
              <Text className="text-red-600 ml-2 flex-1">{error}</Text>
            </View>
          ) : null}

          {/* Email Input */}
          <View className="mb-4">
            <Text className="text-gray-700 font-medium mb-2">ኢሜል</Text>
            <View className="flex-row items-center bg-gray-100 rounded-xl px-4 py-3">
              <Ionicons name="mail-outline" size={20} color="#6b7280" />
              <TextInput
                placeholder="example@email.com"
                placeholderTextColor="#9ca3af"
                value={email}
                onChangeText={setEmail}
                keyboardType="email-address"
                autoCapitalize="none"
                autoCorrect={false}
                className="flex-1 ml-3 text-gray-900"
              />
            </View>
          </View>

          {/* Password Input */}
          <View className="mb-6">
            <Text className="text-gray-700 font-medium mb-2">የይለፍ ቃል</Text>
            <View className="flex-row items-center bg-gray-100 rounded-xl px-4 py-3">
              <Ionicons name="lock-closed-outline" size={20} color="#6b7280" />
              <TextInput
                placeholder="••••••••"
                placeholderTextColor="#9ca3af"
                value={password}
                onChangeText={setPassword}
                secureTextEntry={!showPassword}
                className="flex-1 ml-3 text-gray-900"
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

          {/* Forgot Password */}
          <TouchableOpacity className="self-end mb-6">
            <Text className="text-[#1E41EB] font-medium">የይለፍ ቃል ረሳኸው?</Text>
          </TouchableOpacity>

          {/* Login Button */}
          <TouchableOpacity
            onPress={handleLogin}
            disabled={loading}
            className={`py-4 rounded-xl items-center ${loading ? 'bg-gray-400' : 'bg-[#1E41EB]'}`}
          >
            {loading ? (
              <ActivityIndicator color="#fff" />
            ) : (
              <Text className="text-white font-bold text-lg">ግባ</Text>
            )}
          </TouchableOpacity>

          {/* Divider */}
          <View className="flex-row items-center my-8">
            <View className="flex-1 h-px bg-gray-200" />
            <Text className="text-gray-400 mx-4">ወይም</Text>
            <View className="flex-1 h-px bg-gray-200" />
          </View>

          {/* Register Link */}
          <View className="flex-row justify-center">
            <Text className="text-gray-600">መለያ የለዎትም? </Text>
            <Link href="/register" asChild>
              <TouchableOpacity>
                <Text className="text-[#1E41EB] font-bold">ይመዝገቡ</Text>
              </TouchableOpacity>
            </Link>
          </View>

          {/* Continue as Guest */}
          <TouchableOpacity 
            onPress={() => router.replace('/')}
            className="mt-6 py-3 items-center"
          >
            <Text className="text-gray-500">እንደ እንግዳ ይቀጥሉ →</Text>
          </TouchableOpacity>
        </View>
      </ScrollView>
    </KeyboardAvoidingView>
  );
}
