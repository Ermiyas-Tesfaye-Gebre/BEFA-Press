import { View, Text, ActivityIndicator, TouchableOpacity } from 'react-native';
import { Ionicons } from '@expo/vector-icons';

export function LoadingState({ message = 'Loading...' }: { message?: string }) {
  return (
    <View className="flex-1 items-center justify-center bg-gray-50 p-8">
      <ActivityIndicator size="large" color="#3b82f6" />
      <Text className="text-gray-500 mt-4">{message}</Text>
    </View>
  );
}

interface ErrorStateProps {
  message?: string;
  onRetry?: () => void;
}

export function ErrorState({ 
  message = 'Something went wrong', 
  onRetry 
}: ErrorStateProps) {
  return (
    <View className="flex-1 items-center justify-center bg-gray-50 p-8">
      <Ionicons name="alert-circle-outline" size={64} color="#ef4444" />
      <Text className="text-gray-700 text-lg font-semibold mt-4 text-center">
        {message}
      </Text>
      {onRetry && (
        <TouchableOpacity 
          onPress={onRetry}
          className="mt-4 bg-primary-600 px-6 py-3 rounded-full"
        >
          <Text className="text-white font-semibold">Try Again</Text>
        </TouchableOpacity>
      )}
    </View>
  );
}

export function EmptyState({ 
  icon = 'newspaper-outline',
  title = 'No content yet',
  message = 'Check back later for updates'
}: { 
  icon?: keyof typeof Ionicons.glyphMap;
  title?: string;
  message?: string;
}) {
  return (
    <View className="flex-1 items-center justify-center bg-gray-50 p-8">
      <Ionicons name={icon} size={64} color="#9ca3af" />
      <Text className="text-gray-700 text-lg font-semibold mt-4">{title}</Text>
      <Text className="text-gray-500 text-center mt-2">{message}</Text>
    </View>
  );
}
