import React, { useRef, ReactNode } from 'react';
import { 
  View, 
  Animated, 
  StyleSheet, 
  Dimensions,
  Platform,
} from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

const { width: SCREEN_WIDTH, height: SCREEN_HEIGHT } = Dimensions.get('window');
const HEADER_HEIGHT = SCREEN_HEIGHT * 0.45;
const HEADER_MIN_HEIGHT = 100;

interface ParallaxHeaderProps {
  imageUrl?: string;
  scrollY: Animated.Value;
  children?: ReactNode;
  overlayGradient?: boolean;
  minHeight?: number;
  maxHeight?: number;
}

export function ParallaxHeader({
  imageUrl,
  scrollY,
  children,
  overlayGradient = true,
  minHeight = HEADER_MIN_HEIGHT,
  maxHeight = HEADER_HEIGHT,
}: ParallaxHeaderProps) {
  const insets = useSafeAreaInsets();

  // Calculate parallax and scale effects
  const headerHeight = scrollY.interpolate({
    inputRange: [-100, 0, maxHeight - minHeight],
    outputRange: [maxHeight + 100, maxHeight, minHeight],
    extrapolate: 'clamp',
  });

  const imageScale = scrollY.interpolate({
    inputRange: [-100, 0],
    outputRange: [1.5, 1],
    extrapolateRight: 'clamp',
  });

  const imageTranslateY = scrollY.interpolate({
    inputRange: [0, maxHeight - minHeight],
    outputRange: [0, (maxHeight - minHeight) / 2],
    extrapolate: 'clamp',
  });

  const imageOpacity = scrollY.interpolate({
    inputRange: [0, maxHeight - minHeight - 50, maxHeight - minHeight],
    outputRange: [1, 0.5, 0],
    extrapolate: 'clamp',
  });

  const overlayOpacity = scrollY.interpolate({
    inputRange: [0, maxHeight / 2],
    outputRange: [0.3, 0.8],
    extrapolate: 'clamp',
  });

  return (
    <Animated.View style={[styles.container, { height: headerHeight }]}>
      {imageUrl ? (
        <Animated.Image
          source={{ uri: imageUrl }}
          style={[
            styles.image,
            {
              transform: [
                { scale: imageScale },
                { translateY: imageTranslateY },
              ],
              opacity: imageOpacity,
            },
          ]}
          resizeMode="cover"
        />
      ) : (
        <View style={[styles.image, styles.placeholder]} />
      )}

      {/* Gradient Overlay */}
      {overlayGradient && (
        <Animated.View 
          style={[
            StyleSheet.absoluteFill, 
            { opacity: overlayOpacity }
          ]}
        >
          <LinearGradient
            colors={['transparent', 'rgba(0,0,0,0.7)', 'rgba(0,0,0,0.9)']}
            locations={[0, 0.6, 1]}
            style={StyleSheet.absoluteFill}
          />
        </Animated.View>
      )}

      {/* Content Overlay (title, category, etc.) */}
      {children && (
        <View style={[styles.contentOverlay, { paddingBottom: 20 }]}>
          {children}
        </View>
      )}
    </Animated.View>
  );
}

// Wrapper component for ScrollView with parallax
interface ParallaxScrollViewProps {
  imageUrl?: string;
  headerContent?: ReactNode;
  children: ReactNode;
  onScroll?: (event: any) => void;
  minHeight?: number;
  maxHeight?: number;
}

export function ParallaxScrollView({
  imageUrl,
  headerContent,
  children,
  onScroll,
  minHeight = HEADER_MIN_HEIGHT,
  maxHeight = HEADER_HEIGHT,
}: ParallaxScrollViewProps) {
  const scrollY = useRef(new Animated.Value(0)).current;
  const insets = useSafeAreaInsets();

  const handleScroll = Animated.event(
    [{ nativeEvent: { contentOffset: { y: scrollY } } }],
    { 
      useNativeDriver: false,
      listener: onScroll,
    }
  );

  return (
    <View style={styles.scrollContainer}>
      <ParallaxHeader
        imageUrl={imageUrl}
        scrollY={scrollY}
        minHeight={minHeight}
        maxHeight={maxHeight}
      >
        {headerContent}
      </ParallaxHeader>

      <Animated.ScrollView
        scrollEventThrottle={16}
        onScroll={handleScroll}
        contentContainerStyle={{
          paddingTop: maxHeight,
          paddingBottom: insets.bottom + 20,
          minHeight: SCREEN_HEIGHT + maxHeight,
        }}
        showsVerticalScrollIndicator={false}
      >
        {children}
      </Animated.ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    overflow: 'hidden',
    zIndex: 1,
  },
  scrollContainer: {
    flex: 1,
  },
  image: {
    ...StyleSheet.absoluteFillObject,
    width: SCREEN_WIDTH,
  },
  placeholder: {
    backgroundColor: '#1a2744',
  },
  contentOverlay: {
    position: 'absolute',
    bottom: 0,
    left: 0,
    right: 0,
    padding: 20,
  },
});

export default ParallaxHeader;
