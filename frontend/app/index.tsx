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
  Image,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import * as WebBrowser from 'expo-web-browser';

export default function Index() {
  const [isRedirecting, setIsRedirecting] = useState(false);
  const [countdown, setCountdown] = useState(3);

  // Auto-redirect countdown
  useEffect(() => {
    const timer = setInterval(() => {
      setCountdown((prev) => {
        if (prev <= 1) {
          clearInterval(timer);
          openAffiliateLink();
          return 0;
        }
        return prev - 1;
      });
    }, 1000);

    return () => clearInterval(timer);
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
          <Image 
            source={require('../assets/images/madmax-logo.jpg')} 
            style={styles.logoImage}
            resizeMode="contain"
          />
          <Text style={styles.titleMain}>MAD MAX WORLD</Text>
          <Text style={styles.subtitle}>Fearless Patriots Portal</Text>
          <Text style={styles.tagline}>"WE ARE NOT DESCENDED FROM FEARFUL MEN"</Text>
        </View>

        {/* Redirect Status */}
        <View style={styles.statusContainer}>
          {isRedirecting ? (
            <View style={styles.loadingContainer}>
              <ActivityIndicator size="large" color="#ff6b35" />
              <Text style={styles.redirectingText}>Redirecting to store...</Text>
            </View>
          ) : countdown > 0 ? (
            <View style={styles.countdownContainer}>
              <Text style={styles.countdownText}>Redirecting in {countdown}...</Text>
              <Text style={styles.orText}>OR TAP BUTTON BELOW</Text>
            </View>
          ) : (
            <View style={styles.readyContainer}>
              <Text style={styles.readyText}>Ready to visit the store</Text>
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
  content: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    paddingHorizontal: 32,
  },
  logoContainer: {
    alignItems: 'center',
    marginBottom: 40,
  },
  logoImage: {
    width: 120,
    height: 120,
    borderRadius: 60,
    marginBottom: 16,
  },
  titleMain: {
    fontSize: 28,
    fontWeight: '900',
    color: '#fff',
    letterSpacing: 3,
    marginTop: 16,
    textAlign: 'center',
  },
  subtitle: {
    fontSize: 16,
    color: '#ff6b35',
    marginTop: 8,
    textAlign: 'center',
    fontWeight: '600',
  },
  tagline: {
    fontSize: 12,
    color: '#ccc',
    marginTop: 8,
    textAlign: 'center',
    fontWeight: '400',
    fontStyle: 'italic',
    letterSpacing: 1,
  },
  statusContainer: {
    alignItems: 'center',
    marginBottom: 40,
    minHeight: 80,
    justifyContent: 'center',
  },
  loadingContainer: {
    alignItems: 'center',
  },
  redirectingText: {
    fontSize: 16,
    color: '#fff',
    marginTop: 16,
    fontWeight: '500',
  },
  countdownContainer: {
    alignItems: 'center',
  },
  countdownText: {
    fontSize: 18,
    color: '#fff',
    marginBottom: 12,
    fontWeight: '600',
  },
  orText: {
    fontSize: 14,
    color: '#999',
    fontWeight: '500',
  },
  readyContainer: {
    alignItems: 'center',
  },
  readyText: {
    fontSize: 16,
    color: '#ccc',
    textAlign: 'center',
  },
  storeButton: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: '#ff6b35',
    paddingVertical: 16,
    paddingHorizontal: 32,
    borderRadius: 25,
    marginBottom: 40,
    minWidth: 200,
    elevation: 8,
    shadowColor: '#ff6b35',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.3,
    shadowRadius: 8,
  },
  buttonText: {
    fontSize: 16,
    fontWeight: '700',
    color: 'white',
    marginLeft: 8,
    letterSpacing: 1,
  },
  affiliateContainer: {
    alignItems: 'center',
    paddingTop: 20,
    borderTopWidth: 1,
    borderTopColor: 'rgba(255, 255, 255, 0.1)',
  },
  affiliateLabel: {
    fontSize: 12,
    color: '#999',
    marginBottom: 4,
  },
  affiliateLink: {
    fontSize: 14,
    color: '#ff6b35',
    fontWeight: '600',
    textAlign: 'center',
  },
});