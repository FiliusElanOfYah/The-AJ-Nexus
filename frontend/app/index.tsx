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
  readyContainer: {
    alignItems: 'center',
  },
  readyText: {
    fontSize: 16,
    color: '#ccc',
    marginBottom: 16,
    textAlign: 'center',
  },
  orText: {
    fontSize: 14,
    color: '#999',
    fontWeight: '600',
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
    boxShadow: '0 4px 15px rgba(255, 107, 53, 0.3)',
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