import React, { useCallback, useEffect, useRef, useState } from "react";
import {
  ActivityIndicator,
  BackHandler,
  Pressable,
  SafeAreaView,
  StatusBar,
  StyleSheet,
  Text,
  View,
} from "react-native";
import { WebView } from "react-native-webview";

const WEBSITE_URL = "https://visionforge-lemon.vercel.app";

export default function App() {
  const webViewRef = useRef(null);
  const canGoBackRef = useRef(false);
  const [loading, setLoading] = useState(true);
  const [failed, setFailed] = useState(false);
  const [progress, setProgress] = useState(0);
  const [reloadKey, setReloadKey] = useState(0);

  const handleBack = useCallback(() => {
    if (canGoBackRef.current && webViewRef.current) {
      webViewRef.current.goBack();
      return true;
    }
    return false;
  }, []);

  useEffect(() => {
    const subscription = BackHandler.addEventListener("hardwareBackPress", handleBack);
    return () => subscription.remove();
  }, [handleBack]);

  const reload = () => {
    setFailed(false);
    setLoading(true);
    setProgress(0);
    setReloadKey((value) => value + 1);
  };

  return (
    <SafeAreaView style={styles.safe}>
      <StatusBar
        barStyle="light-content"
        backgroundColor="#0b0d12"
        translucent={false}
      />
      <View style={styles.container}>
        <WebView
          key={reloadKey}
          ref={webViewRef}
          source={{ uri: WEBSITE_URL }}
          style={styles.webview}
          javaScriptEnabled
          domStorageEnabled
          sharedCookiesEnabled
          thirdPartyCookiesEnabled
          allowsBackForwardNavigationGestures
          setSupportMultipleWindows={false}
          originWhitelist={["*"]}
          mixedContentMode="never"
          cacheEnabled
          pullToRefreshEnabled={false}
          startInLoadingState
          onLoadStart={() => {
            setLoading(true);
            setFailed(false);
          }}
          onLoadProgress={({ nativeEvent }) => setProgress(nativeEvent.progress)}
          onLoadEnd={() => setLoading(false)}
          onNavigationStateChange={(state) => {
            canGoBackRef.current = state.canGoBack;
          }}
          onError={() => {
            setLoading(false);
            setFailed(true);
          }}
          onHttpError={({ nativeEvent }) => {
            if (nativeEvent.statusCode >= 500) {
              setLoading(false);
              setFailed(true);
            }
          }}
          renderLoading={() => (
            <View style={styles.loading}>
              <Text style={styles.logo}>VISION<Text style={styles.logoAccent}>FORGE</Text></Text>
              <ActivityIndicator size="large" color="#9b8cff" />
              <Text style={styles.loadingText}>Loading your marketplace…</Text>
            </View>
          )}
        />
        {loading && !failed ? (
          <View style={styles.progressTrack}>
            <View style={[styles.progressBar, { width: `${Math.max(8, progress * 100)}%` }]} />
          </View>
        ) : null}
        {failed ? (
          <View style={styles.errorOverlay}>
            <Text style={styles.logo}>VISION<Text style={styles.logoAccent}>FORGE</Text></Text>
            <Text style={styles.errorTitle}>Couldn't load VISIONFORGE</Text>
            <Text style={styles.errorText}>Check your internet connection and try again.</Text>
            <Pressable style={styles.retryButton} onPress={reload}>
              <Text style={styles.retryText}>Try again</Text>
            </Pressable>
          </View>
        ) : null}
      </View>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: {
    flex: 1,
    backgroundColor: "#0b0d12",
  },
  container: {
    flex: 1,
    backgroundColor: "#0b0d12",
  },
  webview: {
    flex: 1,
    backgroundColor: "#0b0d12",
  },
  loading: {
    ...StyleSheet.absoluteFillObject,
    zIndex: 2,
    alignItems: "center",
    justifyContent: "center",
    backgroundColor: "#0b0d12",
    gap: 18,
  },
  logo: {
    color: "#ffffff",
    fontSize: 25,
    fontWeight: "900",
    letterSpacing: 1.2,
    marginBottom: 12,
  },
  logoAccent: {
    color: "#9b8cff",
  },
  loadingText: {
    color: "#b5b7c4",
    fontSize: 14,
  },
  progressTrack: {
    position: "absolute",
    top: 0,
    left: 0,
    right: 0,
    height: 2,
    backgroundColor: "transparent",
  },
  progressBar: {
    height: 2,
    backgroundColor: "#8b75ff",
  },
  errorOverlay: {
    ...StyleSheet.absoluteFillObject,
    zIndex: 3,
    alignItems: "center",
    justifyContent: "center",
    padding: 28,
    backgroundColor: "#0b0d12",
  },
  errorTitle: {
    color: "#ffffff",
    fontSize: 20,
    fontWeight: "800",
    textAlign: "center",
    marginTop: 10,
  },
  errorText: {
    color: "#aeb2c0",
    fontSize: 14,
    textAlign: "center",
    lineHeight: 21,
    marginTop: 10,
  },
  retryButton: {
    minHeight: 48,
    justifyContent: "center",
    alignItems: "center",
    backgroundColor: "#725ce6",
    paddingHorizontal: 28,
    borderRadius: 12,
    marginTop: 22,
  },
  retryText: {
    color: "#ffffff",
    fontSize: 15,
    fontWeight: "800",
  },
});
