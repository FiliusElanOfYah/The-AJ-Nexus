import React, { useEffect, useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  StatusBar,
  Linking,
  Alert,
  Image,
  Dimensions,
  Animated,
  Platform,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import * as WebBrowser from 'expo-web-browser';
import * as Haptics from 'expo-haptics';

const { height, width } = Dimensions.get('window');

export default function Index() {
  const [isRedirectingTop, setIsRedirectingTop] = useState(false);
  const [isRedirectingBottom, setIsRedirectingBottom] = useState(false);
  
  // Animations
  const [fadeAnim] = useState(new Animated.Value(0));
  const [slideTop] = useState(new Animated.Value(-50));
  const [slideBottom] = useState(new Animated.Value(50));
  const [pulseTop] = useState(new Animated.Value(1));
  const [pulseBottom] = useState(new Animated.Value(1));

  useEffect(() => {
    // Initial entrance animations
    Animated.parallel([
      Animated.timing(fadeAnim, {
        toValue: 1,
        duration: 1200,
        useNativeDriver: true,
      }),
      Animated.timing(slideTop, {
        toValue: 0,
        duration: 800,
        useNativeDriver: true,
      }),
      Animated.timing(slideBottom, {
        toValue: 0,
        duration: 800,
        delay: 200,
        useNativeDriver: true,
      }),
    ]).start();

    // Subtle pulsing effect for logos
    const createPulse = (animValue: Animated.Value) => {
      return Animated.loop(
        Animated.sequence([
          Animated.timing(animValue, {
            toValue: 1.05,
            duration: 2000,
            useNativeDriver: true,
          }),
          Animated.timing(animValue, {
            toValue: 1,
            duration: 2000,
            useNativeDriver: true,
          }),
        ])
      );
    };

    createPulse(pulseTop).start();
    setTimeout(() => createPulse(pulseBottom).start(), 1000);
  }, []);

  const handlePress = async (url: string, linkType: 'top' | 'bottom') => {
    // Haptic feedback
    if (Platform.OS !== 'web') {
      await Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);
    }

    const setLoading = linkType === 'top' ? setIsRedirectingTop : setIsRedirectingBottom;
    setLoading(true);

    // Track click
    try {
      const EXPO_PUBLIC_BACKEND_URL = process.env.EXPO_PUBLIC_BACKEND_URL;
      if (EXPO_PUBLIC_BACKEND_URL) {
        await fetch(`${EXPO_PUBLIC_BACKEND_URL}/api/track-click`, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            link_type: linkType === 'top' ? 'banned_video' : 'alex_jones_store',
            user_agent: navigator.userAgent,
            referrer: document.referrer,
          }),
        });
      }
    } catch (error) {
      console.log('Analytics tracking failed:', error);
    }

    // Open URL
    try {
      await Linking.openURL(url);
    } catch (error) {
      try {
        await WebBrowser.openBrowserAsync(url, {
          presentationStyle: WebBrowser.WebBrowserPresentationStyle.FULL_SCREEN,
          controlsColor: '#8B0000',
          showTitle: true,
          enableBarCollapsing: true,
        });
      } catch (fallbackError) {
        Alert.alert(
          'Link Ready',
          `Visit: ${url.replace('https://', '')}`,
          [{ text: 'Copy Link', onPress: () => navigator.clipboard?.writeText(url) }]
        );
      }
    }
    
    setLoading(false);
  };

  const openTopLink = () => handlePress('https://banned.video/', 'top');
  const openBottomLink = () => handlePress('https://thealexjonesstore.com/madmaxworld', 'bottom');

  return (
    <SafeAreaView style={styles.container}>
      <StatusBar barStyle="light-content" backgroundColor="#1e3a8a" />
      
      <Animated.View style={[styles.content, { opacity: fadeAnim }]}>
        {/* Background Pattern */}
        <View style={styles.backgroundPattern} />

        {/* Top Section - Truth Above Polls - 2/5 down (40%) */}
        <Animated.View 
          style={[
            styles.sectionContainer, 
            { 
              top: height * 0.12,
              transform: [
                { translateY: slideTop },
                { scale: pulseTop }
              ]
            }
          ]}
        >
          <Text style={styles.headerText}>TRUTH ABOVE POLLS</Text>
          <TouchableOpacity 
            style={[
              styles.logoContainer,
              isRedirectingTop && styles.logoContainerActive
            ]}
            onPress={openTopLink}
            activeOpacity={0.7}
            disabled={isRedirectingTop}
          >
            <Image 
              source={require('../assets/images/infowars-logo.jpg')} 
              style={styles.logoImage}
              resizeMode="contain"
            />
            {isRedirectingTop && (
              <View style={styles.loadingOverlay}>
                <Animated.View style={styles.loadingDot} />
                <Text style={styles.loadingText}>Opening banned.video...</Text>
              </View>
            )}
          </TouchableOpacity>
        </Animated.View>

        {/* Bottom Section - Nutritional Wholes - 4/5 down (80%) */}
        <Animated.View 
          style={[
            styles.sectionContainer, 
            { 
              top: height * 0.55,
              transform: [
                { translateY: slideBottom },
                { scale: pulseBottom }
              ]
            }
          ]}
        >
          <Text style={styles.headerText}>NUTRITIONAL WHOLES</Text>
          <TouchableOpacity 
            style={[
              styles.logoContainer,
              isRedirectingBottom && styles.logoContainerActive
            ]}
            onPress={openBottomLink}
            activeOpacity={0.7}
            disabled={isRedirectingBottom}
          >
            <Image 
              source={require('../assets/images/vip-club-logo.png')} 
              style={styles.logoImage}
              resizeMode="contain"
            />
            {isRedirectingBottom && (
              <View style={styles.loadingOverlay}>
                <Animated.View style={styles.loadingDot} />
                <Text style={styles.loadingText}>Opening store...</Text>
              </View>
            )}
          </TouchableOpacity>
        </Animated.View>

        {/* Footer Info */}
        <View style={styles.footerContainer}>
          <Text style={styles.footerText}>InfoWars Portal</Text>
          <Text style={styles.footerSubtext}>Tomorrow's News Today</Text>
          <Text style={styles.footerQuote}>"WE ARE NOT DESCENDED FROM FEARFUL MEN"</Text>
        </View>
      </Animated.View>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#1e3a8a', // Navy Blue
  },
  content: {
    flex: 1,
    position: 'relative',
  },
  backgroundPattern: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
    background: 'linear-gradient(135deg, #1e3a8a 0%, #1e40af 50%, #1e3a8a 100%)',
    opacity: 0.1,
  },
  sectionContainer: {
    position: 'absolute',
    left: 0,
    right: 0,
    alignItems: 'center',
    paddingHorizontal: 32,
  },
  headerText: {
    fontSize: width > 768 ? 32 : 24,
    fontWeight: '900',
    color: '#8B0000', // Dark Crimson Red
    letterSpacing: 3,
    textAlign: 'center',
    marginBottom: 24,
    textShadowColor: 'rgba(139, 0, 0, 0.5)',
    textShadowOffset: { width: 0, height: 2 },
    textShadowRadius: 6,
  },
  logoContainer: {
    backgroundColor: 'rgba(255, 255, 255, 0.08)',
    borderRadius: 24,
    padding: 24,
    borderWidth: 3,
    borderColor: '#8B0000',
    shadowColor: '#8B0000',
    shadowOffset: { width: 0, height: 8 },
    shadowOpacity: 0.4,
    shadowRadius: 12,
    elevation: 12,
    position: 'relative',
    backdropFilter: 'blur(10px)',
  },
  logoContainerActive: {
    borderColor: '#DC143C',
    shadowOpacity: 0.6,
    shadowRadius: 16,
  },
  logoImage: {
    width: width > 768 ? 240 : 200,
    height: width > 768 ? 120 : 100,
  },
  loadingOverlay: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
    backgroundColor: 'rgba(139, 0, 0, 0.9)',
    borderRadius: 21,
    justifyContent: 'center',
    alignItems: 'center',
    backdropFilter: 'blur(5px)',
  },
  loadingDot: {
    width: 12,
    height: 12,
    borderRadius: 6,
    backgroundColor: 'white',
    marginBottom: 12,
  },
  loadingText: {
    color: 'white',
    fontSize: 16,
    fontWeight: '600',
    letterSpacing: 1,
  },
  footerContainer: {
    position: 'absolute',
    bottom: 40,
    left: 0,
    right: 0,
    alignItems: 'center',
    paddingHorizontal: 20,
  },
  footerText: {
    fontSize: 18,
    color: '#8B0000',
    fontWeight: '800',
    letterSpacing: 2,
    marginBottom: 4,
  },
  footerSubtext: {
    fontSize: 14,
    color: '#B0C4DE', // Light Steel Blue
    fontWeight: '500',
    letterSpacing: 1,
    marginBottom: 8,
  },
  footerQuote: {
    fontSize: 10,
    color: '#8B0000',
    fontWeight: '600',
    letterSpacing: 0.5,
    textAlign: 'center',
    opacity: 0.8,
  },
});