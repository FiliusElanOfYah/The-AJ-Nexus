import React, { useState } from 'react';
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
  Platform,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import * as WebBrowser from 'expo-web-browser';
import * as Haptics from 'expo-haptics';

const { height, width } = Dimensions.get('window');

export default function Index() {
  const [isRedirectingTop, setIsRedirectingTop] = useState(false);
  const [isRedirectingBottom, setIsRedirectingBottom] = useState(false);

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
      <StatusBar barStyle="light-content" backgroundColor="#0f1f4d" />
      
      <View style={styles.content}>
        {/* Top Section - Truth Above Polls - 2/5 down (40%) */}
        <View style={[styles.sectionContainer, { top: height * 0.12 }]}>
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
                <View style={styles.loadingDot} />
                <Text style={styles.loadingText}>Opening banned.video...</Text>
              </View>
            )}
          </TouchableOpacity>
        </View>

        {/* Bottom Section - Nutritional Wholes - 4/5 down (80%) */}
        <View style={[styles.sectionContainer, { top: height * 0.55 }]}>
          <Text style={styles.headerText}>NUTRITIONAL WHOLES</Text>
          <TouchableOpacity 
            style={[
              styles.logoContainerBottom,
              isRedirectingBottom && styles.logoContainerBottomActive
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
              <View style={styles.loadingOverlayBottom}>
                <View style={styles.loadingDot} />
                <Text style={styles.loadingText}>Opening store...</Text>
              </View>
            )}
          </TouchableOpacity>
        </View>
      </View>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#0f1f4d', // Deeper, Darker Navy Blue
  },
  content: {
    flex: 1,
    position: 'relative',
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
    color: '#660000', // Darker, More Electric Red
    letterSpacing: 3,
    textAlign: 'center',
    marginBottom: 24,
    textShadowColor: 'rgba(102, 0, 0, 0.6)',
    textShadowOffset: { width: 0, height: 2 },
    textShadowRadius: 8,
  },
  logoContainer: {
    backgroundColor: 'rgba(255, 255, 255, 0.08)',
    borderRadius: 24,
    padding: 24,
    borderWidth: 3,
    borderColor: '#660000', // Darker, More Electric Red
    shadowColor: '#660000',
    shadowOffset: { width: 0, height: 8 },
    shadowOpacity: 0.4,
    shadowRadius: 12,
    elevation: 12,
    position: 'relative',
  },
  logoContainerActive: {
    borderColor: '#990000', // Even more electric when active
    shadowOpacity: 0.6,
    shadowRadius: 16,
  },
  logoContainerBottom: {
    backgroundColor: '#000000', // Jet Black Background
    borderRadius: 24,
    padding: 24,
    borderWidth: 3,
    borderColor: '#660000', // Darker, More Electric Red
    shadowColor: '#660000',
    shadowOffset: { width: 0, height: 8 },
    shadowOpacity: 0.4,
    shadowRadius: 12,
    elevation: 12,
    position: 'relative',
  },
  logoContainerBottomActive: {
    borderColor: '#990000', // Even more electric when active
    backgroundColor: '#000000', // Keep jet black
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
    backgroundColor: 'rgba(102, 0, 0, 0.9)',
    borderRadius: 21,
    justifyContent: 'center',
    alignItems: 'center',
  },
  loadingOverlayBottom: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
    backgroundColor: 'rgba(102, 0, 0, 0.9)',
    borderRadius: 21,
    justifyContent: 'center',
    alignItems: 'center',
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
});