import React, { useEffect, useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  StatusBar,
  Linking,
  Alert,
  ActivityIndicator,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import * as WebBrowser from 'expo-web-browser';

export default function Index() {
  const [isRedirecting, setIsRedirecting] = useState(false);

  // Auto-redirect on app launch after 2 seconds
  useEffect(() => {
    const timer = setTimeout(() => {
      openAffiliateLink();
    }, 2000);

    return () => clearTimeout(timer);
  }, []);

  const openAffiliateLink = async () => {
    setIsRedirecting(true);
    const affiliateUrl = 'https://thealexjonesstore.com/madmaxworld';
    
    try {
      // Open directly in system browser for better experience
      await Linking.openURL(affiliateUrl);
    } catch (error) {
      // Fallback to in-app browser
      try {
        await WebBrowser.openBrowserAsync(affiliateUrl, {
          presentationStyle: WebBrowser.WebBrowserPresentationStyle.FULL_SCREEN,
          controlsColor: '#ff6b35',
        });
      } catch (fallbackError) {
        Alert.alert(
          'Redirect Available',
          'Visit: thealexjonesstore.com/madmaxworld',
          [{ text: 'OK' }]
        );
      }
    }
    setIsRedirecting(false);
  };

  return (
    <SafeAreaView style={styles.container}>
      <StatusBar barStyle="light-content" backgroundColor="#1a0808" />
      
      <View style={styles.content}>
        {/* Main Logo/Branding */}
        <View style={styles.logoContainer}>
          <Ionicons name="storefront" size={80} color="#ff6b35" />
          <Text style={styles.titleMain}>MAD MAX WORLD</Text>
          <Text style={styles.subtitle}>Official Alex Jones Store Portal</Text>
        </View>

        {/* Redirect Status */}
        <View style={styles.statusContainer}>
          {isRedirecting ? (
            <View style={styles.loadingContainer}>
              <ActivityIndicator size="large" color="#ff6b35" />
              <Text style={styles.redirectingText}>Redirecting to store...</Text>
            </View>
          ) : (
            <View style={styles.readyContainer}>
              <Text style={styles.readyText}>Auto-redirecting in 2 seconds</Text>
              <Text style={styles.orText}>OR</Text>
            </View>
          )}
        </View>

        {/* Manual Button */}
        <TouchableOpacity 
          style={styles.storeButton}
          onPress={openAffiliateLink}
          activeOpacity={0.8}
        >
          <Ionicons name="arrow-forward-circle" size={24} color="white" />
          <Text style={styles.buttonText}>GO TO STORE NOW</Text>
        </TouchableOpacity>

        {/* Affiliate Info */}
        <View style={styles.affiliateContainer}>
          <Text style={styles.affiliateLabel}>Affiliate Link:</Text>
          <Text style={styles.affiliateLink}>thealexjonesstore.com/madmaxworld</Text>
        </View>
      </View>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#1a0808',
  },
  backgroundGradient: {
    flex: 1,
  },
  scrollContent: {
    flexGrow: 1,
    justifyContent: 'center',
    paddingHorizontal: 20,
    paddingVertical: 40,
  },
  heroSection: {
    alignItems: 'center',
  },
  brandingContainer: {
    alignItems: 'center',
    marginBottom: 40,
  },
  titleMain: {
    fontSize: 48,
    fontWeight: '900',
    color: '#fff',
    letterSpacing: 4,
    textShadowColor: '#ff6b35',
    textShadowOffset: { width: 0, height: 0 },
    textShadowRadius: 10,
  },
  titleSub: {
    fontSize: 36,
    fontWeight: '700',
    color: '#ff6b35',
    letterSpacing: 8,
    marginTop: -8,
  },
  dividerLine: {
    width: 80,
    height: 2,
    backgroundColor: '#ff6b35',
    marginVertical: 16,
  },
  tagline: {
    fontSize: 14,
    color: '#ccc',
    letterSpacing: 2,
    fontWeight: '500',
  },
  featuresGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'space-between',
    marginBottom: 40,
    width: '100%',
  },
  featureCard: {
    width: '48%',
    backgroundColor: 'rgba(255, 255, 255, 0.05)',
    borderRadius: 12,
    padding: 16,
    marginBottom: 16,
    alignItems: 'center',
    borderWidth: 1,
    borderColor: 'rgba(255, 107, 53, 0.2)',
  },
  featureTitle: {
    fontSize: 16,
    fontWeight: '700',
    color: '#fff',
    marginTop: 8,
    marginBottom: 4,
    textAlign: 'center',
  },
  featureDescription: {
    fontSize: 12,
    color: '#ccc',
    textAlign: 'center',
    lineHeight: 16,
  },
  ctaContainer: {
    width: '100%',
    alignItems: 'center',
    marginBottom: 32,
  },
  ctaText: {
    fontSize: 18,
    color: '#fff',
    textAlign: 'center',
    marginBottom: 24,
    fontWeight: '600',
  },
  mainButton: {
    width: '100%',
    height: 56,
    borderRadius: 28,
    overflow: 'hidden',
    elevation: 8,
    shadowColor: '#ff6b35',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.3,
    shadowRadius: 8,
    marginBottom: 16,
  },
  buttonGradient: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: 24,
  },
  buttonIcon: {
    marginRight: 8,
  },
  buttonText: {
    fontSize: 18,
    fontWeight: '700',
    color: 'white',
    letterSpacing: 1,
  },
  secondaryButton: {
    paddingVertical: 12,
    paddingHorizontal: 24,
  },
  secondaryButtonText: {
    fontSize: 14,
    color: '#ff6b35',
    textDecorationLine: 'underline',
    fontWeight: '500',
  },
  footerInfo: {
    alignItems: 'center',
    paddingTop: 20,
    borderTopWidth: 1,
    borderTopColor: 'rgba(255, 255, 255, 0.1)',
  },
  affiliateInfo: {
    fontSize: 12,
    color: '#ff6b35',
    fontWeight: '600',
    marginBottom: 8,
  },
  disclaimer: {
    fontSize: 10,
    color: '#999',
    textAlign: 'center',
    lineHeight: 14,
  },
});