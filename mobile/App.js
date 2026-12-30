import React, { useEffect, useMemo, useState } from "react";
import {
  ActivityIndicator, BackHandler, Image, KeyboardAvoidingView, Platform, Pressable,
  SafeAreaView, ScrollView, StatusBar, StyleSheet, Text, TextInput, View
} from "react-native";
import * as SecureStore from "expo-secure-store";
import catalogue from "../shared/catalogue.mjs";

const API = "https://visionforge-api.vercel.app";
const LOGO = require("./assets/icon.png");
const CATEGORIES = ["Gaming PCs", "PC Components", "Laptops", "Mobiles", "Accessories"];
const PURPLE = "#8b45ff";
const BG = "#080916";
const PANEL = "#14152b";

async function authRequest(path, payload) {
  let response;
  try {
    response = await fetch(`${API}/api/auth/${path}`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(payload),
    });
  } catch {
    throw new Error("Unable to connect. Check your internet and try again.");
  }
  const data = await response.json().catch(() => ({}));
  if (!response.ok) {
    const error = new Error(data.message || "Something went wrong. Please try again.");
    error.status = response.status;
    error.retryAfterSeconds = data.retryAfterSeconds;
    throw error;
  }
  return data;
}

function Brand({ compact = false }) {
  return (
    <View style={styles.brand}>
      <Image source={LOGO} style={compact ? styles.brandIconSmall : styles.brandIcon} resizeMode="contain" />
      <Text style={compact ? styles.brandNameSmall : styles.brandName}>VISION<Text style={styles.brandAccent}>FORGE</Text></Text>
      {!compact && <Text style={styles.tagline}>BUILD. POWER. CREATE.</Text>}
    </View>
  );
}

function Field({ label, value, onChangeText, placeholder, secureTextEntry, keyboardType, autoCapitalize = "none", right, ...props }) {
  return (
    <View style={styles.fieldWrap}>
      <Text style={styles.label}>{label}</Text>
      <View style={styles.inputShell}>
        <TextInput
          style={styles.input}
          value={value}
          onChangeText={onChangeText}
          placeholder={placeholder}
          placeholderTextColor="#85849c"
          secureTextEntry={secureTextEntry}
          keyboardType={keyboardType}
          autoCapitalize={autoCapitalize}
          autoCorrect={false}
          selectionColor="#b58aff"
          {...props}
        />
        {right}
      </View>
    </View>
  );
}

function PrimaryButton({ title, onPress, loading, disabled }) {
  return (
    <Pressable accessibilityRole="button" disabled={disabled || loading} onPress={onPress} style={({ pressed }) => [styles.primaryButton, (disabled || loading) && styles.disabledButton, pressed && styles.pressed]}>
      {loading ? <ActivityIndicator color="#fff" /> : <Text style={styles.primaryButtonText}>{title}</Text>}
    </Pressable>
  );
}

function AuthShell({ children, onBack }) {
  return (
    <KeyboardAvoidingView style={styles.flex} behavior={Platform.OS === "ios" ? "padding" : undefined}>
      <ScrollView contentContainerStyle={styles.authScroll} keyboardShouldPersistTaps="handled">
        {onBack ? <Pressable onPress={onBack} style={styles.backButton}><Text style={styles.backText}>‹  Back</Text></Pressable> : null}
        <Brand />
        {children}
      </ScrollView>
    </KeyboardAvoidingView>
  );
}

export default function App() {
  const [screen, setScreen] = useState("welcome");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const [notice, setNotice] = useState("");
  const [user, setUser] = useState(null);
  const [token, setToken] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirm, setShowConfirm] = useState(false);
  const [cooldown, setCooldown] = useState(0);
  const [otp, setOtp] = useState("");
  const [form, setForm] = useState({ firstName: "", surname: "", email: "", password: "", confirmPassword: "" });
  const [login, setLogin] = useState({ email: "", password: "" });
  const [search, setSearch] = useState("");
  const [category, setCategory] = useState("All");
  const [tab, setTab] = useState("Home");
  const [selectedProduct, setSelectedProduct] = useState(null);
  const [inventory, setInventory] = useState({});
  const [inventoryLoading, setInventoryLoading] = useState(false);
  const [categoryImageErrors, setCategoryImageErrors] = useState({});

  const [restoringSession, setRestoringSession] = useState(true);

  useEffect(() => {
    let active = true;
    (async () => {
      try {
        const [savedToken, savedUser] = await Promise.all([
          SecureStore.getItemAsync("vf-token"),
          SecureStore.getItemAsync("vf-user"),
        ]);
        if (!active) return;
        if (!savedToken || !savedUser) return;

        let parsedUser;
        try {
          parsedUser = JSON.parse(savedUser);
        } catch {
          parsedUser = null;
        }

        const response = await fetch(`${API}/api/auth/me`, {
          method: "GET",
          headers: { Authorization: `Bearer ${savedToken}` },
        });
        const data = await response.json().catch(() => ({}));

        if (!active) return;
        if (response.ok && data.user) {
          await SecureStore.setItemAsync("vf-user", JSON.stringify(data.user));
          setToken(savedToken);
          setUser(data.user);
          setScreen("home");
        } else if (response.status === 401 || response.status === 403) {
          await Promise.all([
            SecureStore.deleteItemAsync("vf-token"),
            SecureStore.deleteItemAsync("vf-user"),
          ]);
          setNotice("Your previous session has expired. Please sign in again.");
        } else {
          setNotice("We couldn't verify your saved session. Please sign in when you're online.");
        }
      } catch {
        if (active) setNotice("We couldn't connect to verify your saved session. Please sign in when you're online.");
      } finally {
        if (active) setRestoringSession(false);
      }
    })();
    return () => { active = false; };
  }, []);

  useEffect(() => {
    const subscription = BackHandler.addEventListener("hardwareBackPress", () => {
      if (screen === "detail") { setScreen("home"); setSelectedProduct(null); return true; }
      if (screen === "builder") { setScreen("home"); setTab("Home"); return true; }
      if (screen === "login" || screen === "register") { setScreen("welcome"); return true; }
      if (screen === "otp") { setScreen("register"); return true; }
      if (tab === "Account" || tab === "Products") { setTab("Home"); return true; }
      return false;
    });
    return () => subscription.remove();
  }, [screen, tab]);

  useEffect(() => {
    if (screen !== "home") return undefined;
    let active = true;
    setInventoryLoading(true);
    fetch(`${API}/api/inventory`)
      .then(async response => {
        if (!response.ok) throw new Error("Inventory unavailable");
        return response.json();
      })
      .then(data => {
        if (!active) return;
        const next = {};
        (Array.isArray(data.inventory) ? data.inventory : []).forEach(item => {
          const id = Number(item.productId);
          if (Number.isInteger(id) && id > 0 && Number.isSafeInteger(Number(item.stock))) next[id] = Number(item.stock);
        });
        setInventory(next);
      })
      .catch(() => { if (active) setInventory({}); })
      .finally(() => { if (active) setInventoryLoading(false); });
    return () => { active = false; };
  }, [screen]);

  useEffect(() => {
    if (cooldown <= 0) return undefined;
    const timer = setTimeout(() => setCooldown(value => Math.max(0, value - 1)), 1000);
    return () => clearTimeout(timer);
  }, [cooldown]);

  const products = useMemo(() => {
    const list = Array.isArray(catalogue) ? catalogue : [];
    const term = search.trim().toLowerCase();
    return list.filter(item => {
      const componentCategories = ["Processors", "Graphics Cards", "Motherboards", "Memory", "Storage", "Power Supplies", "Cases", "Cooling", "PC Components"];
      const normalizedCategory = componentCategories.includes(item.category) ? "PC Components" : item.category;
      const matchesCategory = category === "All" || normalizedCategory === category;
      const matchesSearch = !term || String(item.name || "").toLowerCase().includes(term);
      return matchesCategory && matchesSearch;
    }).slice(0, 30);
  }, [search, category]);

  async function saveSession(data) {
    if (!data?.token || !data?.user) throw new Error("The server returned an incomplete login response.");
    await Promise.all([
      SecureStore.setItemAsync("vf-token", data.token),
      SecureStore.setItemAsync("vf-user", JSON.stringify(data.user)),
    ]);
    setToken(data.token);
    setUser(data.user);
    setError("");
    setNotice("");
    setScreen("home");
    setTab("Home");
  }

  async function handleLogin() {
    setError(""); setNotice("");
    if (!login.email.trim() || !login.password) return setError("Enter your email address and password.");
    setBusy(true);
    try {
      const data = await authRequest("login", { email: login.email.trim().toLowerCase(), password: login.password });
      await saveSession(data);
    } catch (e) { setError(e.message); }
    finally { setBusy(false); }
  }

  async function handleRegister() {
    setError(""); setNotice("");
    if (!form.firstName.trim() || !form.surname.trim()) return setError("Enter your first name and last name.");
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(form.email.trim())) return setError("Enter a valid email address.");
    if (form.password.length < 8) return setError("Password must be at least 8 characters.");
    if (form.password !== form.confirmPassword) return setError("Passwords do not match.");
    setBusy(true);
    try {
      const data = await authRequest("register", {
        firstName: form.firstName.trim(), surname: form.surname.trim(),
        email: form.email.trim().toLowerCase(), password: form.password,
      });
      setCooldown(data.resendAfterSeconds || 60);
      setOtp("");
      setNotice(data.message || "Verification code sent to your email.");
      setScreen("otp");
    } catch (e) {
      if (e.status === 429) {
        setCooldown(Math.max(0, e.retryAfterSeconds || 0));
        setNotice(e.message);
        setScreen("otp");
      } else setError(e.message);
    } finally { setBusy(false); }
  }

  async function handleVerify() {
    setError(""); setNotice("");
    if (!/^\d{6}$/.test(otp)) return setError("Enter the complete 6-digit code.");
    setBusy(true);
    try {
      const data = await authRequest("verify-otp", { email: form.email.trim().toLowerCase(), otp });
      await saveSession(data);
    } catch (e) { setError(e.message); }
    finally { setBusy(false); }
  }

  async function handleResend() {
    setError(""); setNotice(""); setBusy(true);
    try {
      const data = await authRequest("resend-otp", { email: form.email.trim().toLowerCase() });
      setCooldown(data.resendAfterSeconds || 60);
      setOtp("");
      setNotice(data.message || "A new verification code has been sent.");
    } catch (e) {
      setError(e.message);
      if (e.retryAfterSeconds) setCooldown(e.retryAfterSeconds);
    } finally { setBusy(false); }
  }

  async function logout() {
    await Promise.all([
      SecureStore.deleteItemAsync("vf-token"),
      SecureStore.deleteItemAsync("vf-user"),
    ]);
    setToken(""); setUser(null); setLogin({ email: "", password: "" });
    setScreen("welcome"); setTab("Home");
  }

  function goAuth(next) { setError(""); setNotice(""); setScreen(next); }

  if (restoringSession) {
    return (
      <SafeAreaView style={styles.safe}>
        <StatusBar barStyle="light-content" backgroundColor={BG} />
        <View style={styles.accountPanel}>
          <Brand />
          <ActivityIndicator color="#b58aff" size="large" />
          <Text style={styles.subheading}>Checking your saved session…</Text>
        </View>
      </SafeAreaView>
    );
  }

  if (screen === "welcome") {
    return (
      <SafeAreaView style={styles.safe}>
        <StatusBar barStyle="light-content" backgroundColor={BG} />
        <ScrollView contentContainerStyle={styles.welcomeScroll}>
          <View style={styles.welcomeGlow} />
          <Brand />
          <View style={styles.heroArt}>
            <Image source={LOGO} style={styles.heroLogo} resizeMode="contain" />
            <View style={styles.orbitLine} />
          </View>
          <Text style={styles.welcomeTitle}>Your Ultimate{"\n"}Technology Marketplace</Text>
          <Text style={styles.welcomeCopy}>Gaming PCs • PC Components • Laptops{"\n"}Mobiles • Accessories</Text>
          {notice ? <Text style={styles.noticeText}>{notice}</Text> : null}
          <View style={styles.welcomeActions}>
            <PrimaryButton title="Sign In" onPress={() => goAuth("login")} />
            <Pressable onPress={() => goAuth("register")} style={styles.outlineButton}><Text style={styles.outlineText}>Create Account</Text></Pressable>
          </View>
          <Text style={styles.footerHint}>Build. Power. Create.</Text>
        </ScrollView>
      </SafeAreaView>
    );
  }

  if (screen === "login") {
    return (
      <SafeAreaView style={styles.safe}>
        <StatusBar barStyle="light-content" backgroundColor={BG} />
        <AuthShell onBack={() => setScreen("welcome")}>
          <Text style={styles.heading}>Welcome Back!</Text>
          <Text style={styles.subheading}>Sign in to continue your journey</Text>
          <Field label="Email Address" value={login.email} onChangeText={v => setLogin(p => ({ ...p, email: v }))} placeholder="you@example.com" keyboardType="email-address" autoCapitalize="none" />
          <Field label="Password" value={login.password} onChangeText={v => setLogin(p => ({ ...p, password: v }))} placeholder="Enter your password" secureTextEntry={!showPassword} right={<Pressable onPress={() => setShowPassword(v => !v)} style={styles.inputAction}><Text style={styles.inputActionText}>{showPassword ? "Hide" : "Show"}</Text></Pressable>} />
          {error ? <Text style={styles.errorText}>{error}</Text> : null}
          <PrimaryButton title="Sign In" onPress={handleLogin} loading={busy} />
          <Text style={styles.switchText}>New to VISIONFORGE? <Text style={styles.linkText} onPress={() => goAuth("register")}>Create an account</Text></Text>
        </AuthShell>
      </SafeAreaView>
    );
  }

  if (screen === "register") {
    return (
      <SafeAreaView style={styles.safe}>
        <StatusBar barStyle="light-content" backgroundColor={BG} />
        <AuthShell onBack={() => setScreen("welcome")}>
          <Text style={styles.heading}>Create Account</Text>
          <Text style={styles.subheading}>Join VISIONFORGE today</Text>
          <Field label="First Name" value={form.firstName} onChangeText={v => setForm(p => ({ ...p, firstName: v }))} placeholder="Your first name" autoCapitalize="words" />
          <Field label="Last Name" value={form.surname} onChangeText={v => setForm(p => ({ ...p, surname: v }))} placeholder="Your last name" autoCapitalize="words" />
          <Field label="Email Address" value={form.email} onChangeText={v => setForm(p => ({ ...p, email: v }))} placeholder="you@example.com" keyboardType="email-address" />
          <Field label="Password" value={form.password} onChangeText={v => setForm(p => ({ ...p, password: v }))} placeholder="At least 8 characters" secureTextEntry={!showPassword} right={<Pressable onPress={() => setShowPassword(v => !v)} style={styles.inputAction}><Text style={styles.inputActionText}>{showPassword ? "Hide" : "Show"}</Text></Pressable>} />
          <Field label="Confirm Password" value={form.confirmPassword} onChangeText={v => setForm(p => ({ ...p, confirmPassword: v }))} placeholder="Re-enter password" secureTextEntry={!showConfirm} right={<Pressable onPress={() => setShowConfirm(v => !v)} style={styles.inputAction}><Text style={styles.inputActionText}>{showConfirm ? "Hide" : "Show"}</Text></Pressable>} />
          {error ? <Text style={styles.errorText}>{error}</Text> : null}
          <PrimaryButton title="Create Account" onPress={handleRegister} loading={busy} />
          <Text style={styles.switchText}>Already have an account? <Text style={styles.linkText} onPress={() => goAuth("login")}>Sign In</Text></Text>
        </AuthShell>
      </SafeAreaView>
    );
  }

  if (screen === "otp") {
    return (
      <SafeAreaView style={styles.safe}>
        <StatusBar barStyle="light-content" backgroundColor={BG} />
        <AuthShell onBack={() => setScreen("register")}>
          <View style={styles.otpIcon}><Text style={styles.otpIconText}>✉</Text></View>
          <Text style={styles.heading}>Verify Your Email</Text>
          <Text style={styles.subheading}>Enter the 6-digit code sent to{"\n"}{form.email}</Text>
          <Field label="6-digit verification code" value={otp} onChangeText={v => setOtp(v.replace(/\D/g, "").slice(0, 6))} placeholder="123456" keyboardType="number-pad" maxLength={6} />
          {notice ? <Text style={styles.noticeText}>{notice}</Text> : null}
          {error ? <Text style={styles.errorText}>{error}</Text> : null}
          <PrimaryButton title="Verify OTP" onPress={handleVerify} loading={busy} disabled={otp.length !== 6} />
          <Pressable disabled={cooldown > 0 || busy} onPress={handleResend} style={styles.resendButton}><Text style={[styles.linkText, cooldown > 0 && styles.mutedText]}>{cooldown > 0 ? `Resend OTP (${cooldown}s)` : "Resend OTP"}</Text></Pressable>
          <Text style={styles.otpHelp}>Didn't receive the code? Check your spam folder.</Text>
        </AuthShell>
      </SafeAreaView>
    );
  }

  if (screen === "detail" && selectedProduct) {
    return (
      <SafeAreaView style={styles.safe}>
        <StatusBar barStyle="light-content" backgroundColor={BG} />
        <View style={styles.homeHeader}>
          <Pressable accessibilityRole="button" onPress={() => { setScreen("home"); setSelectedProduct(null); }} style={styles.backButton}>
            <Text style={styles.backText}>‹  Back</Text>
          </Pressable>
          <Text style={styles.headerTitle}>Product Details</Text>
        </View>
        <ScrollView contentContainerStyle={styles.detailContent}>
          {selectedProduct.images?.[0] ? <Image source={{ uri: selectedProduct.images[0] }} style={styles.detailImage} resizeMode="contain" /> : <View style={styles.detailImageFallback}><Text style={styles.productFallbackText}>VISIONFORGE</Text></View>}
          <Text style={styles.heading}>{selectedProduct.name}</Text>
          <Text style={styles.productPrice}>₹{Number(selectedProduct.price || 0).toLocaleString("en-IN")}</Text>
          <Text style={styles.productCategory}>{selectedProduct.category || "Technology"}</Text>
          <Text style={styles.productCategory}>{inventory[selectedProduct.id] === undefined ? "Stock availability unavailable" : inventory[selectedProduct.id] > 0 ? `In stock: ${inventory[selectedProduct.id]}` : "Currently out of stock"}</Text>
          <Text style={styles.sectionTitle}>About this product</Text>
          <Text style={styles.promoCopy}>{selectedProduct.description || "Product description is not available."}</Text>
          {selectedProduct.specifications ? <><Text style={styles.sectionTitle}>Specifications</Text>{Object.entries(selectedProduct.specifications).map(([key, value]) => <Text key={key} style={styles.promoCopy}>{key}: {String(value)}</Text>)}</> : null}
          <Text style={styles.endNote}>Availability and seller details are subject to confirmation from the live marketplace.</Text>
        </ScrollView>
        <View style={styles.bottomNav}>
          {[
            { label: "Home", glyph: "⌂" },
            { label: "Categories", glyph: "▦" },
            { label: "PC Builder", glyph: "▣" },
            { label: "Cart", glyph: "🛒" },
            { label: "Account", glyph: "♙" },
          ].map(item => (
            <Pressable key={item.label} onPress={() => {
              setSelectedProduct(null);
              if (item.label === "Home") { setScreen("home"); setTab("Home"); setCategory("All"); }
              else if (item.label === "Categories") { setScreen("home"); setTab("Products"); setCategory("All"); }
              else if (item.label === "PC Builder") setScreen("builder");
              else if (item.label === "Account") { setScreen("home"); setTab("Account"); }
              else setNotice("Cart is not connected to checkout yet.");
            }} style={styles.navItem}>
              <Text style={[styles.navGlyph, item.label === "Home" && styles.navActive]}>{item.glyph}</Text>
              <Text style={styles.navLabel}>{item.label}</Text>
            </Pressable>
          ))}
        </View>
      </SafeAreaView>
    );
  }

  const firstName = user?.firstName || "there";
  if (tab === "Account") {
    return (
      <SafeAreaView style={styles.safe}>
        <StatusBar barStyle="light-content" backgroundColor={BG} />
        <View style={styles.homeHeader}>
          <View style={styles.headerBrand}><Image source={LOGO} style={styles.headerLogo} resizeMode="contain" /><Text style={styles.headerTitle}>Your Account</Text></View>
        </View>
        <View style={styles.accountPanel}>
          <View style={styles.profileLarge}><Text style={styles.profileLargeText}>{firstName.slice(0,1).toUpperCase()}</Text></View>
          <Text style={styles.accountName}>{user?.firstName || ""} {user?.surname || ""}</Text>
          <Text style={styles.accountEmail}>{user?.email || ""}</Text>
          <PrimaryButton title="Sign Out" onPress={logout} />
        </View>
        <View style={styles.bottomNav}>
          {["Home", "Products", "PC Builder", "Account"].map(item => <Pressable key={item} onPress={() => { if (item === "Account") setTab("Account"); else if (item === "PC Builder") setScreen("builder"); else { setTab(item); setCategory("All"); } }} style={styles.navItem}><Text style={[styles.navGlyph, tab === item && styles.navActive]}>{item === "Home" ? "⌂" : item === "Products" ? "▦" : item === "PC Builder" ? "⚙" : "◉"}</Text><Text style={[styles.navLabel, tab === item && styles.navActive]}>{item}</Text></Pressable>)}
        </View>
      </SafeAreaView>
    );
  }
  if (screen === "builder") {
    return (
      <SafeAreaView style={styles.safe}>
        <StatusBar barStyle="light-content" backgroundColor={BG} />
        <View style={styles.accountPanel}>
          <Brand compact />
          <Text style={styles.heading}>PC Builder</Text>
          <Text style={styles.subheading}>The native PC Builder is not available in this test build yet.</Text>
          <PrimaryButton title="Back to Home" onPress={() => { setScreen("home"); setTab("Home"); }} />
        </View>
      </SafeAreaView>
    );
  }
  const displayed = products.slice(0, 10);
  const categoryItems = [
    { name: "Gaming PCs", match: item => item.category === "Gaming PCs" },
    { name: "PC Components", match: item => ["Processors", "Graphics Cards", "Motherboards", "Memory", "RAM", "Storage", "Power Supplies", "Cases", "Cooling", "PC Components"].includes(item.category) },
    { name: "Laptops", match: item => item.category === "Laptops" },
    { name: "Mobiles", match: item => item.category === "Mobiles" },
    { name: "Accessories", match: item => item.category === "Accessories" },
  ];
  const heroProduct = catalogue.find(item => item.category === "Gaming PCs" && item.images?.[0]);
  return (
    <SafeAreaView style={styles.safe}>
      <StatusBar barStyle="light-content" backgroundColor={BG} />
      <ScrollView contentContainerStyle={styles.homeContent} keyboardShouldPersistTaps="handled" showsVerticalScrollIndicator={false}>
        <View style={styles.homeHeader}>
          <View style={styles.headerBrand}>
            <Image source={LOGO} style={styles.headerLogo} resizeMode="contain" />
            <View><Text style={styles.headerTitle}>VISION<Text style={styles.brandAccent}>FORGE</Text></Text><Text style={styles.headerSub}>Build. Power. Create.</Text></View>
          </View>
          <View style={styles.headerActions}>
            <Pressable accessibilityRole="button" accessibilityLabel="Notifications" onPress={() => setNotice("You're all caught up. No new notifications.")} style={styles.headerAction}><Text style={styles.actionGlyph}>♧</Text></Pressable>
            <Pressable accessibilityRole="button" accessibilityLabel="Cart" onPress={() => setNotice("Your cart screen will be connected to your marketplace cart in the next update.")} style={styles.headerAction}><Text style={styles.actionGlyph}>🛒</Text></Pressable>
          </View>
        </View>

        <Pressable accessibilityRole="button" onPress={() => setNotice("Delivery location: 400001")} style={styles.locationRow}>
          <Text style={styles.locationPin}>●</Text><Text style={styles.locationText}>Deliver to <Text style={styles.locationStrong}>400001</Text></Text><Text style={styles.locationChevron}>⌄</Text>
        </Pressable>

        <View style={styles.searchShell}>
          <Text style={styles.searchGlyph}>⌕</Text>
          <TextInput value={search} onChangeText={setSearch} placeholder="Search for Gaming PCs, Laptops, Components..." placeholderTextColor="#85849c" style={styles.searchInput} />
          <Text style={styles.scanGlyph}>▦</Text>
        </View>
        {notice ? <Pressable onPress={() => setNotice("")}><Text style={styles.noticeText}>{notice}  ×</Text></Pressable> : null}

        <View style={styles.categoryTiles}>
          {categoryItems.map(item => {
            const product = catalogue.find(item.match);
            return (
              <Pressable key={item.name} accessibilityRole="button" onPress={() => { setCategory(item.name); setTab("Products"); }} style={styles.categoryTile}>
                <View style={styles.categoryImageFrame}>
                  {product?.images?.[0] && !categoryImageErrors[item.name] ? (
                <Image
                  source={{ uri: product.images[0] }}
                  style={styles.categoryImage}
                  resizeMode="contain"
                  onError={() => setCategoryImageErrors(current => ({ ...current, [item.name]: true }))}
                />
              ) : <Text style={styles.categoryFallback}>{item.name === "Laptops" ? "LAP" : item.name === "Mobiles" ? "MOB" : item.name === "Accessories" ? "VF" : "PC"}</Text>}
                </View>
                <Text style={styles.categoryTileLabel}>{item.name === "Gaming PCs" ? "Gaming PCs" : item.name === "PC Components" ? "PC Components" : item.name}</Text>
              </Pressable>
            );
          })}
        </View>

        <Pressable accessibilityRole="button" onPress={() => { setCategory("Gaming PCs"); setTab("Products"); }} style={styles.heroBanner}>
          {heroProduct?.images?.[0] ? <Image source={{ uri: heroProduct.images[0] }} style={styles.heroProductImage} resizeMode="contain" /> : null}
          <View style={styles.heroCopy}>
            <Text style={styles.heroEyebrow}>LEVEL UP YOUR SETUP</Text>
            <Text style={styles.heroTitle}>UPGRADE YOUR{"\n"}<Text style={styles.heroTitleAccent}>GAMING SETUP</Text></Text>
            <Text style={styles.heroOffer}>Explore Gaming PCs</Text>
            <View style={styles.shopNow}><Text style={styles.shopNowText}>Shop Now  →</Text></View>
          </View>
        </Pressable>
        <View style={styles.carouselDots}><View style={styles.activeDot}/><View style={styles.dot}/><View style={styles.dot}/><View style={styles.dot}/></View>

        <View style={styles.sectionHeader}>
          <Text style={styles.recommendedTitle}>Recommended For You</Text>
          <Pressable onPress={() => { setCategory("All"); setTab("Products"); }}><Text style={styles.viewAll}>View All  →</Text></Pressable>
        </View>
        <View style={styles.productGrid}>
          {displayed.length === 0 ? <Text style={styles.endNote}>No products found. Try another search or category.</Text> : displayed.map((item, index) => (
            <Pressable accessibilityRole="button" key={String(item.id ?? index)} onPress={() => { setSelectedProduct(item); setScreen("detail"); }} style={styles.productCard}>
              <View style={styles.productImageWrap}>
                {item.images?.[0] ? <Image source={{ uri: item.images[0] }} style={styles.productImage} resizeMode="contain" /> : <View style={styles.productImageFallback}><Text style={styles.productFallbackText}>VF</Text></View>}
                <Pressable accessibilityRole="button" accessibilityLabel="Add to wishlist" onPress={() => setNotice("Wishlist will be connected to your account in the next update.")} style={styles.wishlistButton}><Text style={styles.wishlistGlyph}>♡</Text></Pressable>
              </View>
              <Text numberOfLines={2} style={styles.productName}>{item.name}</Text>
              <Text style={styles.ratingLine}>★ <Text style={styles.ratingText}>{Number(item.rating || 0).toFixed(1)}  ({item.reviews || 0} reviews)</Text></Text>
              <View style={styles.priceRow}>
                <Text style={styles.productPrice}>₹{Number(item.price || 0).toLocaleString("en-IN")}</Text>
                {item.originalPrice > item.price ? <Text style={styles.originalPrice}>₹{Number(item.originalPrice).toLocaleString("en-IN")}</Text> : null}
              </View>
              <Text style={styles.productCategory}>{inventory[item.id] === undefined ? (inventoryLoading ? "Checking stock…" : "Stock unavailable") : inventory[item.id] > 0 ? `In stock: ${inventory[item.id]}` : "Out of stock"}</Text>
            </Pressable>
          ))}
        </View>
        <Text style={styles.endNote}>Build. Power. Create.</Text>
      </ScrollView>
      <View style={styles.bottomNav}>
        {[
          { label: "Home", glyph: "⌂" },
          { label: "Categories", glyph: "▦" },
          { label: "PC Builder", glyph: "▣" },
          { label: "Cart", glyph: "🛒" },
          { label: "Account", glyph: "♙" },
        ].map(item => (
          <Pressable key={item.label} accessibilityRole="button" onPress={() => {
            if (item.label === "Home") { setTab("Home"); setCategory("All"); }
            else if (item.label === "Categories") { setTab("Products"); setCategory("All"); }
            else if (item.label === "PC Builder") { setScreen("builder"); }
            else if (item.label === "Account") { setTab("Account"); }
            else setNotice("Your cart screen will be connected in the next update.");
          }} style={styles.navItem}>
            <Text style={[styles.navGlyph, (tab === item.label || (item.label === "Categories" && tab === "Products")) && styles.navActive]}>{item.glyph}</Text>
            <Text style={[styles.navLabel, (tab === item.label || (item.label === "Categories" && tab === "Products")) && styles.navActive]}>{item.label}</Text>
          </Pressable>
        ))}
      </View>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  flex: { flex: 1 }, safe: { flex: 1, backgroundColor: BG }, welcomeScroll: { flexGrow: 1, alignItems: "center", paddingHorizontal: 25, paddingTop: 26, paddingBottom: 26, backgroundColor: BG },
  welcomeGlow: { position: "absolute", width: 320, height: 320, borderRadius: 160, backgroundColor: "#27105c", opacity: 0.35, top: 150, alignSelf: "center" },
  brand: { alignItems: "center", marginBottom: 20 }, brandIcon: { width: 118, height: 100, marginBottom: 2 }, brandIconSmall: { width: 58, height: 50 }, brandName: { color: "#fff", fontSize: 27, fontWeight: "900", letterSpacing: 1 }, brandNameSmall: { color: "#fff", fontSize: 18, fontWeight: "900" }, brandAccent: { color: "#a76aff" }, tagline: { color: "#c8c3dc", fontSize: 12, letterSpacing: 2, marginTop: 6 },
  heroArt: { height: 215, width: "100%", alignItems: "center", justifyContent: "center", marginTop: 4, marginBottom: 14 }, heroLogo: { width: 210, height: 190 }, orbitLine: { position: "absolute", width: 240, height: 240, borderWidth: 1, borderColor: "#6425c8", borderRadius: 120, opacity: 0.3 },
  welcomeTitle: { color: "#fff", fontSize: 25, lineHeight: 33, fontWeight: "900", textAlign: "center", marginTop: 5 }, welcomeCopy: { color: "#b9b6cb", fontSize: 13, lineHeight: 21, textAlign: "center", marginTop: 13 }, welcomeActions: { width: "100%", marginTop: 28, gap: 12 }, footerHint: { color: "#8d88a5", fontSize: 12, marginTop: 25, letterSpacing: 1 },
  authScroll: { flexGrow: 1, paddingHorizontal: 25, paddingTop: 14, paddingBottom: 32 }, backButton: { minHeight: 44, justifyContent: "center", marginBottom: 4 }, backText: { color: "#c7b0ff", fontSize: 16 }, heading: { color: "#fff", fontSize: 27, fontWeight: "800", marginTop: 15 }, subheading: { color: "#b8b5ca", fontSize: 14, lineHeight: 21, marginTop: 6, marginBottom: 20 },
  fieldWrap: { marginBottom: 14 }, label: { color: "#ded9f0", fontSize: 13, fontWeight: "600", marginBottom: 7 }, inputShell: { minHeight: 54, flexDirection: "row", alignItems: "center", backgroundColor: PANEL, borderColor: "#38315f", borderWidth: 1, borderRadius: 14, paddingHorizontal: 15 }, input: { flex: 1, color: "#fff", fontSize: 15, minHeight: 52, paddingVertical: 10 }, inputAction: { minWidth: 48, minHeight: 44, alignItems: "center", justifyContent: "center" }, inputActionText: { color: "#b58aff", fontWeight: "700" },
  primaryButton: { minHeight: 54, borderRadius: 16, backgroundColor: "#7628ed", alignItems: "center", justifyContent: "center", marginTop: 12, paddingHorizontal: 18 }, primaryButtonText: { color: "#fff", fontSize: 16, fontWeight: "800" }, disabledButton: { opacity: 0.55 }, pressed: { opacity: 0.85 }, outlineButton: { minHeight: 54, borderRadius: 16, borderWidth: 1, borderColor: "#8a50eb", alignItems: "center", justifyContent: "center" }, outlineText: { color: "#d8c5ff", fontSize: 15, fontWeight: "700" },
  errorText: { color: "#ff858f", fontSize: 13, lineHeight: 19, marginTop: 3 }, noticeText: { color: "#b9a0ff", fontSize: 13, lineHeight: 19, marginBottom: 8 }, switchText: { color: "#aaa6bd", textAlign: "center", marginTop: 23, fontSize: 13 }, linkText: { color: "#b58aff", fontWeight: "800" }, otpIcon: { width: 78, height: 78, borderRadius: 24, backgroundColor: "#24134b", borderWidth: 1, borderColor: "#7042c4", alignItems: "center", justifyContent: "center", alignSelf: "center", marginTop: 18 }, otpIconText: { color: "#c8a8ff", fontSize: 38 }, resendButton: { minHeight: 48, alignItems: "center", justifyContent: "center", marginTop: 8 }, mutedText: { color: "#6f6880" }, otpHelp: { color: "#918ba5", textAlign: "center", fontSize: 12, marginTop: 28 },
  accountPanel: { flex: 1, alignItems: "center", justifyContent: "center", paddingHorizontal: 28 }, profileLarge: { width: 86, height: 86, borderRadius: 43, backgroundColor: "#49218b", borderWidth: 1, borderColor: "#9560ec", alignItems: "center", justifyContent: "center", marginBottom: 16 }, profileLargeText: { color: "#fff", fontSize: 34, fontWeight: "900" }, accountName: { color: "#fff", fontSize: 22, fontWeight: "800", marginTop: 4 }, accountEmail: { color: "#aaa5bd", fontSize: 13, marginTop: 6, marginBottom: 22 },
  homeHeader: { minHeight: 66, paddingHorizontal: 2, flexDirection: "row", alignItems: "center", justifyContent: "space-between" }, headerBrand: { flexDirection: "row", alignItems: "center", gap: 8 }, headerLogo: { width: 48, height: 48 }, headerTitle: { color: "#fff", fontSize: 19, fontWeight: "900", letterSpacing: 0.4 }, headerSub: { color: "#c5bfd8", fontSize: 10, marginTop: 1, letterSpacing: 0.5 }, profileButton: { width: 42, height: 42, borderRadius: 21, backgroundColor: "#49218b", alignItems: "center", justifyContent: "center", borderWidth: 1, borderColor: "#9560ec" }, profileInitial: { color: "#fff", fontSize: 17, fontWeight: "800" },
  homeContent: { paddingHorizontal: 17, paddingTop: 8, paddingBottom: 112 }, detailContent: { paddingHorizontal: 17, paddingTop: 8, paddingBottom: 112 }, detailImage: { width: "100%", height: 250, backgroundColor: PANEL, borderRadius: 18, marginBottom: 8 }, detailImageFallback: { width: "100%", height: 220, backgroundColor: PANEL, borderRadius: 18, alignItems: "center", justifyContent: "center", marginBottom: 8 }, greeting: { color: "#b7a0e9", fontSize: 13, fontWeight: "700", marginTop: 4 }, homeTitle: { color: "#fff", fontSize: 25, fontWeight: "900", marginTop: 4, marginBottom: 16 }, searchShell: { height: 52, flexDirection: "row", alignItems: "center", backgroundColor: "#f0eff8", borderColor: "#8c76bd", borderWidth: 1, borderRadius: 28, paddingHorizontal: 15, marginTop: 14 }, searchGlyph: { color: "#17152a", fontSize: 29, marginRight: 8 }, searchInput: { flex: 1, color: "#17152a", fontSize: 13 }, promoCard: { minHeight: 155, backgroundColor: "#211044", borderColor: "#6a35b8", borderWidth: 1, borderRadius: 20, marginTop: 17, padding: 16, flexDirection: "row", overflow: "hidden", alignItems: "center" }, promoText: { flex: 1, zIndex: 1 }, promoEyebrow: { color: "#c8a5ff", fontSize: 9, fontWeight: "800", letterSpacing: 1 }, promoTitle: { color: "#fff", fontSize: 20, fontWeight: "900", marginTop: 8 }, promoCopy: { color: "#d1c7e7", fontSize: 11, lineHeight: 16, marginTop: 6 }, promoLogo: { width: 100, height: 100, marginLeft: -8 }, sectionTitle: { color: "#fff", fontSize: 17, fontWeight: "800", marginTop: 23, marginBottom: 12 }, categoryRow: { gap: 8, paddingBottom: 2 }, categoryChip: { paddingHorizontal: 14, minHeight: 39, borderRadius: 20, borderWidth: 1, borderColor: "#39334f", justifyContent: "center", backgroundColor: "#111225" }, categoryChipActive: { backgroundColor: "#5423a2", borderColor: "#9b6aff" }, categoryText: { color: "#bcb8cc", fontSize: 12, fontWeight: "600" }, categoryTextActive: { color: "#fff" }, sectionHeader: { flexDirection: "row", alignItems: "center", justifyContent: "space-between", marginTop: 22, marginBottom: 12 }, resultCount: { color: "#8e88a5", fontSize: 11 },
  productGrid: { flexDirection: "row", flexWrap: "wrap", justifyContent: "space-between", rowGap: 12 }, productCard: { width: "48.5%", minHeight: 250, backgroundColor: "#191a39", borderColor: "#40336a", borderWidth: 1, borderRadius: 16, padding: 9, overflow: "hidden" }, productImage: { width: "100%", height: 118, backgroundColor: "#111225", borderRadius: 10 }, productImageFallback: { width: "100%", height: 105, borderRadius: 10, backgroundColor: "#20103f", alignItems: "center", justifyContent: "center" }, productFallbackText: { color: "#b58aff", fontSize: 30, fontWeight: "900" }, productName: { color: "#f4f1ff", fontSize: 12, lineHeight: 17, fontWeight: "700", marginTop: 9, minHeight: 34 }, productPrice: { color: "#c49bff", fontSize: 14, fontWeight: "900", marginTop: 5 }, productCategory: { color: "#8d89a2", fontSize: 10, marginTop: 3 }, endNote: { color: "#77738b", textAlign: "center", fontSize: 11, lineHeight: 17, marginTop: 23 },
  bottomNav: { minHeight: 70, flexDirection: "row", backgroundColor: "#101123", borderTopColor: "#39305f", borderTopWidth: 1, borderRadius: 20, marginHorizontal: 7, marginBottom: 2, justifyContent: "space-around", alignItems: "center", paddingBottom: Platform.OS === "android" ? 2 : 0 }, navItem: { flex: 1, minWidth: 0, minHeight: 52, alignItems: "center", justifyContent: "center" }, navGlyph: { color: "#858099", fontSize: 19 }, navLabel: { color: "#858099", fontSize: 9, marginTop: 2 }, navActive: { color: "#b88aff" },
  headerActions: { flexDirection: "row", alignItems: "center", gap: 14 },
  headerAction: { width: 34, height: 42, alignItems: "center", justifyContent: "center" },
  actionGlyph: { color: "#fff", fontSize: 24 },
  locationRow: { flexDirection: "row", alignItems: "center", alignSelf: "flex-start", marginTop: 5, marginBottom: 4, paddingHorizontal: 12, paddingVertical: 8, borderRadius: 22, borderWidth: 1, borderColor: "#302a4b", backgroundColor: "#101123" },
  locationPin: { color: "#fff", fontSize: 13, marginRight: 7 },
  locationText: { color: "#ddd9eb", fontSize: 12 },
  locationStrong: { color: "#fff", fontWeight: "800" },
  locationChevron: { color: "#fff", fontSize: 18, marginLeft: 12 },
  scanGlyph: { color: "#17152a", fontSize: 22, marginLeft: 8 },
  categoryTiles: { flexDirection: "row", justifyContent: "space-between", marginTop: 22, marginBottom: 18 },
  categoryTile: { width: "19%", alignItems: "center" },
  categoryImageFrame: { width: "100%", aspectRatio: 1, borderRadius: 16, borderWidth: 1.5, borderColor: "#7744c9", backgroundColor: "#17152d", alignItems: "center", justifyContent: "center", padding: 4 },
  categoryImage: { width: "100%", height: "100%" },
  categoryFallback: { color: "#b58aff", fontWeight: "900", fontSize: 18 },
  categoryTileLabel: { color: "#eeeaf8", fontSize: 9, fontWeight: "700", textAlign: "center", marginTop: 7, minHeight: 26 },
  heroBanner: { minHeight: 190, borderRadius: 19, borderWidth: 1.5, borderColor: "#8c55dc", backgroundColor: "#110d28", overflow: "hidden", flexDirection: "row", alignItems: "center", padding: 14 },
  heroProductImage: { position: "absolute", right: -8, width: "58%", height: "100%", opacity: 0.9 },
  heroCopy: { width: "68%", zIndex: 1 },
  heroEyebrow: { color: "#c6a4ff", fontSize: 9, fontWeight: "900", letterSpacing: 1 },
  heroTitle: { color: "#fff", fontSize: 18, lineHeight: 23, fontWeight: "900", marginTop: 9 },
  heroTitleAccent: { color: "#a65cff" },
  heroOffer: { color: "#fff", fontSize: 14, fontWeight: "800", marginTop: 10 },
  shopNow: { alignSelf: "flex-start", backgroundColor: "#7628ed", borderRadius: 22, paddingHorizontal: 14, paddingVertical: 8, marginTop: 12 },
  shopNowText: { color: "#fff", fontSize: 11, fontWeight: "800" },
  carouselDots: { flexDirection: "row", justifyContent: "center", alignItems: "center", gap: 8, marginTop: 10 },
  activeDot: { width: 19, height: 8, borderRadius: 6, backgroundColor: "#8d42f6" },
  dot: { width: 8, height: 8, borderRadius: 4, backgroundColor: "#4a4860" },
  recommendedTitle: { color: "#fff", fontSize: 19, fontWeight: "900" },
  viewAll: { color: "#a65cff", fontSize: 12, fontWeight: "800" },
  productImageWrap: { position: "relative" },
  wishlistButton: { position: "absolute", right: 5, top: 5, width: 30, height: 30, borderRadius: 15, backgroundColor: "#101123aa", alignItems: "center", justifyContent: "center" },
  wishlistGlyph: { color: "#fff", fontSize: 23 },
  ratingLine: { color: "#ffc83d", fontSize: 12, marginTop: 5 },
  ratingText: { color: "#d7d2e5", fontSize: 10 },
  priceRow: { flexDirection: "row", alignItems: "center", flexWrap: "wrap", gap: 7 },
  originalPrice: { color: "#89839d", fontSize: 9, textDecorationLine: "line-through" },
});
