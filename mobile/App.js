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

const WEBSITE_URL = "https://visionforge-lemon.vercel.app/?vfapp=1";

export default function App() {
  const webViewRef = useRef(null);
  const canGoBackRef = useRef(false);
  const [loading, setLoading] = useState(true);
  const [loadError, setLoadError] = useState(false);
  const [reloadKey, setReloadKey] = useState(0);

  const retry = useCallback(() => {
    setLoadError(false);
    setLoading(true);
    setReloadKey((value) => value + 1);
  }, []);

  const handleBack = useCallback(() => {
    if (canGoBackRef.current && webViewRef.current) {
      webViewRef.current.goBack();
      return true;
    }
    return false;
  }, []);

  useEffect(() => {
    const subscription = BackHandler.addEventListener(
      "hardwareBackPress",
      handleBack
    );
    return () => subscription.remove();
  }, [handleBack]);

  return (
    <SafeAreaView style={styles.safe}>
      <StatusBar
        barStyle="light-content"
        backgroundColor="#0f1115"
        translucent={false}
      />
      <View style={styles.container}>
        <WebView
          key={reloadKey}
          ref={webViewRef}
          source={{ uri: WEBSITE_URL }}
          style={styles.webview}
          containerStyle={styles.webviewContainer}
          javaScriptEnabled
          domStorageEnabled
          sharedCookiesEnabled
          thirdPartyCookiesEnabled
          setSupportMultipleWindows={false}
          startInLoadingState
          pullToRefreshEnabled
          allowsBackForwardNavigationGestures
          onLoadStart={() => {
            setLoading(true);
            setLoadError(false);
          }}
          onLoadEnd={() => setLoading(false)}
          onNavigationStateChange={(navigationState) => {
            canGoBackRef.current = navigationState.canGoBack;
          }}
          onError={() => {
            setLoading(false);
            setLoadError(true);
          }}
          onHttpError={(event) => {
            if (event.nativeEvent.statusCode >= 500) {
              setLoading(false);
              setLoadError(true);
            }
          }}
          onRenderProcessGone={() => {
            setLoading(false);
            setLoadError(true);
          }}
          onContentProcessDidTerminate={() => {
            setLoading(false);
            setLoadError(true);
          }}
          renderLoading={() => (
            <View style={styles.loading}>
              <ActivityIndicator size="large" color="#9b6cff" />
              <Text style={styles.loadingText}>Loading VISIONFORGE…</Text>
            </View>
          )}
        />
        {loading && !loadError ? (
          <View pointerEvents="none" style={styles.loadingOverlay}>
            <ActivityIndicator size="large" color="#9b6cff" />
          </View>
        ) : null}
        {loadError ? (
          <View style={styles.errorScreen}>
            <Text style={styles.brand}>VISIONFORGE</Text>
            <Text style={styles.errorTitle}>Unable to load the store</Text>
            <Text style={styles.errorMessage}>
              Check your internet connection and try again.
            </Text>
            <Pressable accessibilityRole="button" onPress={retry} style={styles.retryButton}>
              <Text style={styles.retryText}>Try Again</Text>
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
    backgroundColor: "#0f1115",
  },
  container: {
    flex: 1,
    backgroundColor: "#0f1115",
  },
  webviewContainer: {
    flex: 1,
    backgroundColor: "#0f1115",
  },
  webview: {
    flex: 1,
    backgroundColor: "#0f1115",
  },
  loading: {
    flex: 1,
    alignItems: "center",
    justifyContent: "center",
    backgroundColor: "#0f1115",
  },
  loadingOverlay: {
    ...StyleSheet.absoluteFillObject,
    alignItems: "center",
    justifyContent: "center",
    backgroundColor: "#0f1115",
  },
  loadingText: {
    color: "#f5f3ff",
    marginTop: 12,
    fontSize: 14,
  },
  errorScreen: {
    ...StyleSheet.absoluteFillObject,
    alignItems: "center",
    justifyContent: "center",
    paddingHorizontal: 28,
    backgroundColor: "#0f1115",
  },
  brand: {
    color: "#a77aff",
    fontSize: 25,
    fontWeight: "900",
    letterSpacing: 1.5,
    marginBottom: 22,
  },
  errorTitle: {
    color: "#ffffff",
    fontSize: 20,
    fontWeight: "800",
    textAlign: "center",
  },
  errorMessage: {
    color: "#c2bfd0",
    fontSize: 14,
    lineHeight: 21,
    textAlign: "center",
    marginTop: 10,
  },
  retryButton: {
    minHeight: 48,
    minWidth: 140,
    paddingHorizontal: 24,
    borderRadius: 24,
    backgroundColor: "#7438db",
    alignItems: "center",
    justifyContent: "center",
    marginTop: 24,
  },
  retryText: {
    color: "#ffffff",
    fontWeight: "800",
    fontSize: 15,
  },
});
