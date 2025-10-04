import React, { useState, useEffect } from 'react';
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
  Share,
  ActionSheetIOS,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import * as WebBrowser from 'expo-web-browser';
import * as Haptics from 'expo-haptics';
import NetInfo from '@react-native-community/netinfo';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { Ionicons } from '@expo/vector-icons';
import Clipboard from '@react-native-clipboard/clipboard';

const { height, width } = Dimensions.get('window');

export default function Index() {
  const [isRedirectingTop, setIsRedirectingTop] = useState(false);
  const [isRedirectingBottom, setIsRedirectingBottom] = useState(false);
  const [isConnected, setIsConnected] = useState(true);
  const [appLaunches, setAppLaunches] = useState(0);

  // Connection monitoring
  useEffect(() => {
    const unsubscribe = NetInfo.addEventListener(state => {
      setIsConnected(state.isConnected ?? false);
    });
    return unsubscribe;
  }, []);

  // App launch counter for performance tracking
  useEffect(() => {
    const trackAppLaunch = async () => {
      try {
        const launches = await AsyncStorage.getItem('appLaunches');
        const count = launches ? parseInt(launches) + 1 : 1;
        await AsyncStorage.setItem('appLaunches', count.toString());
        setAppLaunches(count);
      } catch (error) {
        console.log('Error tracking launches:', error);
      }
    };
    trackAppLaunch();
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

  const shareApp = async () => {
    // Haptic feedback for button press
    if (Platform.OS !== 'web') {
      await Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);
    }
    
    try {
      const result = await Share.share({
        message: 'Check out THE AJ NEXUS! 🔥 Official portal to InfoWars & Alex Jones Store. Truth Above Polls! Download now: https://thealexjonesstore.com/madmaxworld',
        title: 'THE AJ NEXUS - Truth Above Polls',
        ...(Platform.OS === 'ios' && {
          url: 'https://thealexjonesstore.com/madmaxworld'
        })
      });

      if (result.action === Share.sharedAction) {
        console.log('Successfully shared THE AJ NEXUS!');
      }
    } catch (error) {
      console.log('Share error:', error);
      // Fallback for web or if share fails
      Alert.alert(
        'Share THE AJ NEXUS',
        'Copy this link to share: https://thealexjonesstore.com/madmaxworld',
        [
          { text: 'Cancel', style: 'cancel' },
          { 
            text: 'Copy Link', 
            onPress: () => {
              if (Platform.OS !== 'web' && navigator.clipboard) {
                navigator.clipboard.writeText('https://thealexjonesstore.com/madmaxworld');
              }
            }
          }
        ]
      );
    }
  };

  const showLinkContextMenu = async (linkType: 'banned_video' | 'alex_jones_store' | 'infowars_store') => {
    if (Platform.OS !== 'web') {
      await Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
    }

    const linkData = {
      banned_video: {
        url: 'https://banned.video/',
        title: 'TRUTH ABOVE POLLS',
        message: 'Check out TRUTH ABOVE POLLS on banned.video 🔥'
      },
      alex_jones_store: {
        url: 'https://thealexjonesstore.com/madmaxworld',
        title: 'NUTRITIONAL WHOLES',
        message: 'Check out NUTRITIONAL WHOLES at The Alex Jones Store 🔥'
      },
      infowars_store: {
        url: 'https://www.infowarsstore.com/',
        title: 'InfoWars Store',
        message: 'Check out the InfoWars Store 🔥'
      }
    };

    const { url, title, message } = linkData[linkType];

    const options = [
      'Share Link',
      'Copy Link Text',
      'Copy Link Address', 
      'Open in Browser',
      'Cancel'
    ];

    if (Platform.OS === 'ios') {
      ActionSheetIOS.showActionSheetWithOptions(
        {
          options,
          cancelButtonIndex: 4,
          title: title,
        },
        async (buttonIndex) => {
          switch (buttonIndex) {
            case 0: // Share Link
              try {
                await Share.share({ message, url });
              } catch (error) {
                console.log('Share failed:', error);
              }
              break;
            case 1: // Copy Link Text
              Clipboard.setString(title);
              Alert.alert('Copied!', `"${title}" copied to clipboard`);
              break;
            case 2: // Copy Link Address
              Clipboard.setString(url);
              Alert.alert('Copied!', 'Link address copied to clipboard');
              break;
            case 3: // Open in Browser
              try {
                await WebBrowser.openBrowserAsync(url, {
                  presentationStyle: WebBrowser.WebBrowserPresentationStyle.FULL_SCREEN,
                  controlsColor: '#CC0000',
                });
              } catch (error) {
                await Linking.openURL(url);
              }
              break;
          }
        }
      );
    } else {
      // Android Alert
      Alert.alert(
        title,
        'Choose an action:',
        [
          { 
            text: 'Share Link', 
            onPress: async () => {
              try {
                await Share.share({ message, url });
              } catch (error) {
                console.log('Share failed:', error);
              }
            }
          },
          { 
            text: 'Copy Text', 
            onPress: () => {
              Clipboard.setString(title);
              Alert.alert('Copied!', `"${title}" copied to clipboard`);
            }
          },
          { 
            text: 'Copy URL', 
            onPress: () => {
              Clipboard.setString(url);
              Alert.alert('Copied!', 'Link address copied to clipboard');
            }
          },
          { 
            text: 'Open Browser', 
            onPress: async () => {
              try {
                await WebBrowser.openBrowserAsync(url, {
                  presentationStyle: WebBrowser.WebBrowserPresentationStyle.FULL_SCREEN,
                  controlsColor: '#CC0000',
                });
              } catch (error) {
                await Linking.openURL(url);
              }
            }
          },
          { text: 'Cancel', style: 'cancel' }
        ]
      );
    }
  };

  return (
    <SafeAreaView style={styles.container}>
      <StatusBar barStyle="light-content" backgroundColor="#0a1a47" />
      
      <View style={styles.content}>
        {/* Status Indicators */}
        <View style={styles.statusIndicators}>
          {/* Connection Status Dot - Top Left */}
          <View style={[styles.connectionDot, { backgroundColor: isConnected ? '#00ff00' : '#ff4444' }]} />
          
          {/* Share Button - Top Right */}
          <TouchableOpacity style={styles.shareButton} onPress={shareApp} activeOpacity={0.7}>
            <Ionicons name="share-outline" size={20} color="#CC0000" />
          </TouchableOpacity>
        </View>

        {/* Top T-Shaped Section - Self-Contained */}
        <View style={styles.topSection}>
          <TouchableOpacity 
            style={[
              styles.topTShape,
              isRedirectingTop && styles.topTShapeActive
            ]}
            onPress={openTopLink}
            onLongPress={() => showLinkContextMenu('banned_video')}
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
            onLongPress={() => showLinkContextMenu('alex_jones_store')}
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

        {/* InfoWars Store Link - 2/3 from bottom logo to window bottom */}
        <View style={styles.infowarsLinkSection}>
          <TouchableOpacity 
            onPress={() => handlePress('https://www.infowarsstore.com/', 'infowars_store')}
            onLongPress={() => showLinkContextMenu('infowars_store')}
            activeOpacity={0.7}
          >
            <Text style={styles.infowarsLinkText}>infowarsstore.com</Text>
          </TouchableOpacity>
        </View>
      </View>
    </SafeAreaView>
  );
}

// PERFECT EQUAL SPACING SYSTEM - All 3 X distances equal!
const GREEN_X_SPACING = 16; // Green Xs - header to logo (both equal)
const EQUAL_X_DISTANCE = height * 0.1; // All 3 X distances exactly equal
const YELLOW_X_SPACING = EQUAL_X_DISTANCE; // Yellow X (top) 
const PURPLE_X_SPACING = EQUAL_X_DISTANCE; // Purple X (middle)
const BOTTOM_YELLOW_X_SPACING = EQUAL_X_DISTANCE; // Yellow X (bottom)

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
  
  // STATUS INDICATORS
  statusIndicators: {
    position: 'absolute',
    top: 20,
    left: 0,
    right: 0,
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: 20,
    zIndex: 1000,
  },
  connectionDot: {
    width: 12,
    height: 12,
    borderRadius: 6,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.3,
    shadowRadius: 4,
    elevation: 5,
  },
  shareButton: {
    backgroundColor: 'rgba(255, 255, 255, 0.1)',
    borderRadius: 20,
    padding: 8,
    borderWidth: 1,
    borderColor: '#CC0000',
    shadowColor: '#CC0000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.3,
    shadowRadius: 4,
    elevation: 5,
  },
  
  // STATUS INDICATORS
  statusIndicators: {
    position: 'absolute',
    top: 20,
    left: 0,
    right: 0,
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: 20,
    zIndex: 1000,
  },
  connectionDot: {
    width: 12,
    height: 12,
    borderRadius: 6,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.3,
    shadowRadius: 4,
    elevation: 5,
  },
  shareButton: {
    backgroundColor: 'rgba(255, 255, 255, 0.1)',
    borderRadius: 20,
    padding: 8,
    borderWidth: 1,
    borderColor: '#CC0000',
    shadowColor: '#CC0000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.3,
    shadowRadius: 4,
    elevation: 5,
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

  // BOTTOM SECTION - Fine-tuned positioning (moved back down halfway)
  bottomSection: {
    position: 'absolute',
    // Split the difference - moved back down by half the previous adjustment
    top: YELLOW_X_SPACING + 35 + GREEN_X_SPACING + 140 + (PURPLE_X_SPACING * 0.835),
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
    marginBottom: GREEN_X_SPACING, // Green X: Same as top header (consistent)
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

  // INFOWARS STORE LINK SECTION
  infowarsLinkSection: {
    position: 'absolute',
    // Halfway between bottom of VIP Club logo and window edge
    top: height * 0.91,
    width: '100%',
    alignItems: 'center',
  },
  infowarsLinkText: {
    fontSize: width > 768 ? 28 : 22,
    fontFamily: Platform.OS === 'ios' ? 'Times New Roman' : 'serif',
    fontWeight: 'bold',
    color: '#CC0000', // Same red as headers
    letterSpacing: 3,
    textAlign: 'center',
    textShadowColor: 'rgba(204, 0, 0, 0.6)',
    textShadowOffset: { width: 0, height: 2 },
    textShadowRadius: 8,
    backgroundColor: 'rgba(255, 255, 255, 0.1)', // Subtle background to make it visible
    paddingVertical: 8,
    paddingHorizontal: 16,
    borderRadius: 8,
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