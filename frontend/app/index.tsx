import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  ScrollView,
  Dimensions,
  StatusBar,
  Animated,
  Linking,
  Alert,
} from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import * as WebBrowser from 'expo-web-browser';

const { width, height } = Dimensions.get('window');

export default function Index() {
  const [fadeAnim] = useState(new Animated.Value(0));
  const [slideAnim] = useState(new Animated.Value(50));

  useEffect(() => {
    Animated.parallel([
      Animated.timing(fadeAnim, {
        toValue: 1,
        duration: 1000,
        useNativeDriver: true,
      }),
      Animated.timing(slideAnim, {
        toValue: 0,
        duration: 800,
        useNativeDriver: true,
      }),
    ]).start();
  }, []);

  const openAffiliateLink = async () => {
    const affiliateUrl = 'https://thealexjonesstore.com/madmaxworld';
    
    try {
      // Try to open in web browser within the app
      await WebBrowser.openBrowserAsync(affiliateUrl, {
        presentationStyle: WebBrowser.WebBrowserPresentationStyle.FULL_SCREEN,
        controlsColor: '#ff6b35',
      });
    } catch (error) {
      // Fallback to system browser
      try {
        await Linking.openURL(affiliateUrl);
      } catch (fallbackError) {
        Alert.alert(
          'Unable to open link',
          'Please visit thealexjonesstore.com/madmaxworld manually',
          [{ text: 'OK' }]
        );
      }
    }
  };

  return (
    <SafeAreaView style={styles.container}>
      <StatusBar barStyle="light-content" backgroundColor="transparent" translucent />
      
      <LinearGradient
        colors={['#1a0808', '#330a0a', '#4d0f0f', '#1a0808']}
        style={styles.backgroundGradient}
        start={{ x: 0, y: 0 }}
        end={{ x: 1, y: 1 }}
      >
        <ScrollView 
          contentContainerStyle={styles.scrollContent}
          showsVerticalScrollIndicator={false}
        >
          <Animated.View 
            style={[
              styles.heroSection,
              {
                opacity: fadeAnim,
                transform: [{ translateY: slideAnim }],
              },
            ]}
          >
            {/* Mad Max World Branding */}
            <View style={styles.brandingContainer}>
              <Text style={styles.titleMain}>MAD MAX</Text>
              <Text style={styles.titleSub}>WORLD</Text>
              <View style={styles.dividerLine} />
              <Text style={styles.tagline}>OFFICIAL AFFILIATE PORTAL</Text>
            </View>

            {/* Features Grid */}
            <View style={styles.featuresGrid}>
              <View style={styles.featureCard}>
                <Ionicons name="storefront-outline" size={32} color="#ff6b35" />
                <Text style={styles.featureTitle}>Official Store</Text>
                <Text style={styles.featureDescription}>Authentic merchandise from The Alex Jones Store</Text>
              </View>
              
              <View style={styles.featureCard}>
                <Ionicons name="shield-checkmark-outline" size={32} color="#ff6b35" />
                <Text style={styles.featureTitle}>Verified Affiliate</Text>
                <Text style={styles.featureDescription}>Trusted partner with exclusive access</Text>
              </View>

              <View style={styles.featureCard}>
                <Ionicons name="flash-outline" size={32} color="#ff6b35" />
                <Text style={styles.featureTitle}>Quick Access</Text>
                <Text style={styles.featureDescription}>Direct tunnel to the official store</Text>
              </View>

              <View style={styles.featureCard}>
                <Ionicons name="gift-outline" size={32} color="#ff6b35" />
                <Text style={styles.featureTitle}>Special Deals</Text>
                <Text style={styles.featureDescription}>Exclusive offers through our affiliate link</Text>
              </View>
            </View>

            {/* Call to Action */}
            <View style={styles.ctaContainer}>
              <Text style={styles.ctaText}>Ready to access the official store?</Text>
              
              <TouchableOpacity 
                style={styles.mainButton}
                onPress={openAffiliateLink}
                activeOpacity={0.8}
              >
                <LinearGradient
                  colors={['#ff6b35', '#ff8c42', '#ff6b35']}
                  style={styles.buttonGradient}
                  start={{ x: 0, y: 0 }}
                  end={{ x: 1, y: 1 }}
                >
                  <Ionicons name="arrow-forward" size={24} color="white" style={styles.buttonIcon} />
                  <Text style={styles.buttonText}>ENTER THE STORE</Text>
                </LinearGradient>
              </TouchableOpacity>

              <TouchableOpacity 
                style={styles.secondaryButton}
                onPress={() => {
                  Alert.alert(
                    'Mad Max World Affiliate',
                    'This is your official affiliate portal to The Alex Jones Store. Tap "ENTER THE STORE" to access authentic merchandise through our verified affiliate link: thealexjonesstore.com/madmaxworld',
                    [{ text: 'Got it!' }]
                  );
                }}
              >
                <Text style={styles.secondaryButtonText}>Learn More About This Portal</Text>
              </TouchableOpacity>
            </View>

            {/* Footer Info */}
            <View style={styles.footerInfo}>
              <Text style={styles.affiliateInfo}>
                Affiliate Link: thealexjonesstore.com/madmaxworld
              </Text>
              <Text style={styles.disclaimer}>
                Official affiliate partner • Secure transactions • Authentic products
              </Text>
            </View>
          </Animated.View>
        </ScrollView>
      </LinearGradient>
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