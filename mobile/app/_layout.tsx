import 'react-native-reanimated';
import { useEffect, useRef } from 'react';
import { Stack, useRouter } from 'expo-router';
import { StatusBar } from 'expo-status-bar';
import { SafeAreaProvider } from 'react-native-safe-area-context';
import { LanguageProvider } from '../components';
import { AuthProvider } from '../lib/AuthContext';
import { ThemeProvider } from '../lib/ThemeContext';
import { OfflineProvider } from '../lib/OfflineContext';
import { NotificationService } from '../lib/NotificationService';
import { FontSizeProvider } from '../lib/FontSizeContext';
import { AccessibilityProvider } from '../lib/AccessibilityContext';
import '../global.css';

export default function RootLayout() {
  const router = useRouter();
  const notificationListener = useRef<{ remove: () => void } | null>(null);
  const responseListener = useRef<{ remove: () => void } | null>(null);

  useEffect(() => {
    // Listener for notifications received while app is foregrounded
    notificationListener.current = NotificationService.addNotificationReceivedListener(notification => {
      console.log('Notification received:', notification?.request?.content);
    });

    // Listener for user tapping on notification
    responseListener.current = NotificationService.addNotificationResponseListener(response => {
      const data = response?.notification?.request?.content?.data;
      console.log('Notification tapped:', data);
      
      // Handle deep linking based on notification data
      if (data?.newsSlug) {
        router.push(`/news/${data.newsSlug}` as any);
      } else if (data?.opinionSlug) {
        router.push(`/opinion/${data.opinionSlug}` as any);
      }
    });

    return () => {
      notificationListener.current?.remove();
      responseListener.current?.remove();
    };
  }, [router]);

  return (
    <SafeAreaProvider>
      <AccessibilityProvider>
        <OfflineProvider>
          <AuthProvider>
            <ThemeProvider>
              <FontSizeProvider>
                <LanguageProvider>
                  <StatusBar style="auto" />
                <Stack screenOptions={{ headerShown: false }}>
                  <Stack.Screen name="(tabs)" />
                  <Stack.Screen name="news/[slug]" options={{ presentation: 'card' }} />
                  <Stack.Screen name="search" options={{ presentation: 'modal' }} />
                  <Stack.Screen name="opinions" options={{ presentation: 'card' }} />
                  <Stack.Screen name="category/[slug]" options={{ presentation: 'card' }} />
                  <Stack.Screen name="opinion/[slug]" options={{ presentation: 'card' }} />
                  <Stack.Screen name="login" options={{ presentation: 'modal' }} />
                  <Stack.Screen name="register" options={{ presentation: 'modal' }} />
                  <Stack.Screen name="bookmarks" options={{ presentation: 'card' }} />
                </Stack>
              </LanguageProvider>
            </FontSizeProvider>
          </ThemeProvider>
        </AuthProvider>
        </OfflineProvider>
      </AccessibilityProvider>
    </SafeAreaProvider>
  );
}
