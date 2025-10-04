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
          controlsColor: '#CC0000',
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
      <StatusBar barStyle="light-content" backgroundColor="#0a1a47" />
      
      <View style={styles.content}>
        {/* Top T-Shaped Section - Self-Contained */}
        <View style={styles.topSection}>
          <TouchableOpacity 
            style={[
              styles.topTShape,
              isRedirectingTop && styles.topTShapeActive
            ]}
            onPress={openTopLink}
            activeOpacity={0.7}
            disabled={isRedirectingTop}
          >
            {/* Header at TOP of T-shape */}
            <Text style={styles.topHeaderText}>TRUTH ABOVE POLLS</Text>
            
            {/* Logo in vertical stem of T */}
            <View style={styles.topLogoContainer}>
              <Image 
                source={require('../assets/images/infowars-logo.jpg')} 
                style={styles.logoImage}
                resizeMode="contain"
              />
            </View>
            
            {isRedirectingTop && (
              <View style={styles.loadingOverlay}>
                <View style={styles.loadingDot} />
                <Text style={styles.loadingText}>Opening banned.video...</Text>
              </View>
            )}
          </TouchableOpacity>
        </View>

        {/* Bottom T-Shaped Section - Self-Contained */}
        <View style={styles.bottomSection}>
          <TouchableOpacity 
            style={[
              styles.bottomTShape,
              isRedirectingBottom && styles.bottomTShapeActive
            ]}
            onPress={openBottomLink}
            activeOpacity={0.7}
            disabled={isRedirectingBottom}
          >
            {/* Header at TOP of T-shape */}
            <Text style={styles.bottomHeaderText}>NUTRITIONAL WHOLES</Text>
            
            {/* Logo in vertical stem of T */}
            <View style={styles.bottomLogoContainer}>
              <Image 
                source={require('../assets/images/vip-club-logo.png')} 
                style={styles.logoImage}
                resizeMode="contain"
              />
            </View>
            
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

// CONSISTENT SPACING SYSTEM 
const GREEN_X_SPACING = 16; // Green Xs - header to logo (both equal)
const YELLOW_X_SPACING = height * 0.08; // Yellow Xs - window edges (both equal) 
const ESTIMATED_HEADER_HEIGHT = 30;
const ESTIMATED_LOGO_HEIGHT = 120;
const ESTIMATED_PADDING = 40;

// Calculate Purple X to fit everything without cutting off
const CONTENT_HEIGHT = (ESTIMATED_HEADER_HEIGHT + GREEN_X_SPACING + ESTIMATED_LOGO_HEIGHT + ESTIMATED_PADDING) * 2;
const AVAILABLE_MIDDLE_SPACE = height - (YELLOW_X_SPACING * 2) - CONTENT_HEIGHT;
const PURPLE_X_SPACING = Math.max(AVAILABLE_MIDDLE_SPACE, 20); // At least 20px, or whatever fits

const T_WIDTH = width * 0.85; // Clickable area width

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#0a1a47', // Darker but more electric blue
  },
  content: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'flex-start',
  },
  
  // TOP SECTION - Yellow X spacing from top
  topSection: {
    position: 'absolute',
    top: YELLOW_X_SPACING, // Yellow X: Top of window to top of header
    width: '100%',
    alignItems: 'center',
  },
  topTShape: {
    alignItems: 'center',
    paddingHorizontal: 20,
    paddingVertical: 20,
    borderRadius: 20,
    position: 'relative',
    width: T_WIDTH,
    justifyContent: 'flex-start', // Header at top, logo below
  },
  topTShapeActive: {
    backgroundColor: 'rgba(204, 0, 0, 0.1)',
  },
  topHeaderText: {
    fontSize: width > 768 ? 28 : 22,
    fontFamily: Platform.OS === 'ios' ? 'Times New Roman' : 'serif',
    fontWeight: 'bold',
    color: '#CC0000',
    letterSpacing: 3,
    textAlign: 'center',
    marginBottom: GREEN_X_SPACING, // Green X: Header to logo spacing
    textShadowColor: 'rgba(204, 0, 0, 0.6)',
    textShadowOffset: { width: 0, height: 2 },
    textShadowRadius: 8,
  },
  topLogoContainer: {
    backgroundColor: 'rgba(255, 255, 255, 0.08)',
    borderRadius: 20,
    padding: 20,
    borderWidth: 2,
    borderColor: '#CC0000',
    shadowColor: '#CC0000',
    shadowOffset: { width: 0, height: 6 },
    shadowOpacity: 0.4,
    shadowRadius: 10,
    elevation: 10,
  },

  // BOTTOM SECTION - Smart calculated positioning
  bottomSection: {
    position: 'absolute',
    // Calculate: Yellow X + top content + Purple X spacing 
    top: YELLOW_X_SPACING + ESTIMATED_HEADER_HEIGHT + GREEN_X_SPACING + ESTIMATED_LOGO_HEIGHT + ESTIMATED_PADDING + PURPLE_X_SPACING,
    width: '100%',
    alignItems: 'center',
  },
  bottomTShape: {
    alignItems: 'center',
    paddingHorizontal: 20,
    paddingVertical: 20,
    borderRadius: 20,
    position: 'relative',
    width: T_WIDTH,
    justifyContent: 'flex-start', // Header at top, logo below
  },
  bottomTShapeActive: {
    backgroundColor: 'rgba(204, 0, 0, 0.1)',
  },
  bottomHeaderText: {
    fontSize: width > 768 ? 28 : 22,
    fontFamily: Platform.OS === 'ios' ? 'Times New Roman' : 'serif',
    fontWeight: 'bold',
    color: '#CC0000',
    letterSpacing: 3,
    textAlign: 'center',
    marginBottom: BLACK_DOT_SPACING, // Small spacing before logo (same as top)
    textShadowColor: 'rgba(204, 0, 0, 0.6)',
    textShadowOffset: { width: 0, height: 2 },
    textShadowRadius: 8,
  },
  bottomLogoContainer: {
    backgroundColor: '#000000', // Jet black background for VIP Club
    borderRadius: 20,
    padding: 20,
    borderWidth: 2,
    borderColor: '#CC0000',
    shadowColor: '#CC0000',
    shadowOffset: { width: 0, height: 6 },
    shadowOpacity: 0.4,
    shadowRadius: 10,
    elevation: 10,
  },

  // SHARED STYLES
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
    backgroundColor: 'rgba(204, 0, 0, 0.9)',
    borderRadius: 18,
    justifyContent: 'center',
    alignItems: 'center',
  },
  loadingOverlayBottom: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
    backgroundColor: 'rgba(204, 0, 0, 0.9)',
    borderRadius: 18,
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
    fontFamily: Platform.OS === 'ios' ? 'Times New Roman' : 'serif',
  },
});