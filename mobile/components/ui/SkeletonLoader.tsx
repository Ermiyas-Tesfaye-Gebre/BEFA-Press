import { View, Platform } from 'react-native';
import Animated, {
  useSharedValue,
  useAnimatedStyle,
  withRepeat,
  withTiming,
  withDelay,
  Easing,
} from 'react-native-reanimated';
import { useEffect } from 'react';
import { LinearGradient } from 'expo-linear-gradient';

// Animated shimmer bar
function ShimmerBlock({ width, height, borderRadius = 8, style = {} }: {
  width: number | string;
  height: number;
  borderRadius?: number;
  style?: any;
}) {
  const opacity = useSharedValue(0.3);

  useEffect(() => {
    opacity.value = withRepeat(
      withTiming(1, { duration: 800, easing: Easing.inOut(Easing.ease) }),
      -1,
      true
    );
  }, []);

  const animatedStyle = useAnimatedStyle(() => ({
    opacity: opacity.value,
  }));

  return (
    <Animated.View
      style={[
        {
          width: width as any,
          height,
          borderRadius,
          backgroundColor: '#e5e7eb',
          overflow: 'hidden',
        },
        style,
        animatedStyle,
      ]}
    />
  );
}

// Hero card skeleton
function HeroSkeleton() {
  return (
    <View style={{
      height: 260,
      borderRadius: 24,
      backgroundColor: '#e5e7eb',
      overflow: 'hidden',
      marginBottom: 20,
    }}>
      {/* Image area */}
      <ShimmerBlock width="100%" height={260} borderRadius={0} />
      {/* Overlay content */}
      <View style={{
        position: 'absolute',
        bottom: 20,
        left: 20,
        right: 20,
      }}>
        <ShimmerBlock width={80} height={20} borderRadius={6} style={{ marginBottom: 10, backgroundColor: 'rgba(255,255,255,0.15)' }} />
        <ShimmerBlock width="90%" height={18} borderRadius={4} style={{ marginBottom: 6, backgroundColor: 'rgba(255,255,255,0.15)' }} />
        <ShimmerBlock width="60%" height={18} borderRadius={4} style={{ backgroundColor: 'rgba(255,255,255,0.15)' }} />
      </View>
    </View>
  );
}

// Compact card skeleton (sidebar/compact variant)
function CompactSkeleton({ delay = 0 }: { delay?: number }) {
  const opacity = useSharedValue(0.3);

  useEffect(() => {
    opacity.value = withDelay(
      delay,
      withRepeat(
        withTiming(1, { duration: 800, easing: Easing.inOut(Easing.ease) }),
        -1,
        true
      )
    );
  }, [delay]);

  const animatedStyle = useAnimatedStyle(() => ({
    opacity: opacity.value,
  }));

  return (
    <Animated.View style={[{ flexDirection: 'row', paddingVertical: 14, borderBottomWidth: 1, borderBottomColor: '#f3f4f6' }, animatedStyle]}>
      <View style={{ width: 100, height: 76, borderRadius: 14, backgroundColor: '#e5e7eb', marginRight: 14 }} />
      <View style={{ flex: 1, justifyContent: 'center' }}>
        <View style={{ width: 60, height: 10, borderRadius: 4, backgroundColor: '#e5e7eb', marginBottom: 8 }} />
        <View style={{ width: '90%', height: 14, borderRadius: 4, backgroundColor: '#e5e7eb', marginBottom: 6 }} />
        <View style={{ width: '60%', height: 14, borderRadius: 4, backgroundColor: '#e5e7eb', marginBottom: 6 }} />
        <View style={{ width: 50, height: 10, borderRadius: 4, backgroundColor: '#e5e7eb' }} />
      </View>
    </Animated.View>
  );
}

// Featured card skeleton
function FeaturedSkeleton({ delay = 0 }: { delay?: number }) {
  const opacity = useSharedValue(0.3);

  useEffect(() => {
    opacity.value = withDelay(
      delay,
      withRepeat(
        withTiming(1, { duration: 800, easing: Easing.inOut(Easing.ease) }),
        -1,
        true
      )
    );
  }, [delay]);

  const animatedStyle = useAnimatedStyle(() => ({
    opacity: opacity.value,
  }));

  return (
    <Animated.View style={[{
      backgroundColor: '#fff',
      borderRadius: 20,
      overflow: 'hidden',
      marginBottom: 16,
      shadowColor: '#000',
      shadowOffset: { width: 0, height: 2 },
      shadowOpacity: 0.04,
      shadowRadius: 8,
      elevation: 1,
    }, animatedStyle]}>
      <View style={{ width: '100%', height: 200, backgroundColor: '#e5e7eb' }} />
      <View style={{ padding: 16 }}>
        <View style={{ flexDirection: 'row', marginBottom: 10 }}>
          <View style={{ width: 70, height: 18, borderRadius: 8, backgroundColor: '#e5e7eb', marginRight: 8 }} />
          <View style={{ width: 50, height: 18, borderRadius: 8, backgroundColor: '#e5e7eb' }} />
        </View>
        <View style={{ width: '95%', height: 16, borderRadius: 4, backgroundColor: '#e5e7eb', marginBottom: 6 }} />
        <View style={{ width: '75%', height: 16, borderRadius: 4, backgroundColor: '#e5e7eb', marginBottom: 8 }} />
        <View style={{ width: '90%', height: 12, borderRadius: 4, backgroundColor: '#f3f4f6' }} />
      </View>
    </Animated.View>
  );
}

// Section header skeleton
function SectionHeaderSkeleton() {
  return (
    <View style={{ flexDirection: 'row', alignItems: 'center', marginBottom: 16 }}>
      <View style={{ width: 4, height: 24, backgroundColor: '#e5e7eb', borderRadius: 2, marginRight: 10 }} />
      <ShimmerBlock width={120} height={22} borderRadius={6} />
    </View>
  );
}

// Main SkeletonCard export (kept for backward compat)
export function SkeletonCard({ style }: { style?: any }) {
  return (
    <View style={style}>
      <FeaturedSkeleton />
    </View>
  );
}

// Full home screen skeleton
export function HomeScreenSkeleton() {
  return (
    <View style={{ padding: 16 }}>
      <HeroSkeleton />
      <SectionHeaderSkeleton />
      <CompactSkeleton delay={0} />
      <CompactSkeleton delay={100} />
      <CompactSkeleton delay={200} />
      <View style={{ height: 20 }} />
      <SectionHeaderSkeleton />
      <FeaturedSkeleton delay={300} />
      <FeaturedSkeleton delay={400} />
    </View>
  );
}

// Trending carousel skeleton
export function TrendingCarouselSkeleton() {
  return (
    <View style={{ flexDirection: 'row', paddingHorizontal: 16, marginBottom: 28 }}>
      {[0, 1].map((i) => (
        <View
          key={i}
          style={{
            width: 250,
            height: 200,
            borderRadius: 20,
            backgroundColor: '#e5e7eb',
            marginRight: 14,
          }}
        >
          <ShimmerBlock width="100%" height={200} borderRadius={20} />
        </View>
      ))}
    </View>
  );
}

export default SkeletonCard;
