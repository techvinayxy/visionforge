import React, { useEffect, useMemo, useState } from "react";
import {
  ActivityIndicator,
  Alert,
  FlatList,
  Image,
  KeyboardAvoidingView,
  Platform,
  Pressable,
  SafeAreaView,
  ScrollView,
  StatusBar,
  StyleSheet,
  Text,
  TextInput,
  View,
} from "react-native";
import * as SecureStore from "expo-secure-store";
import catalogue from "../shared/catalogue.mjs";

const API = "https://visionforge-api.vercel.app";
const CATEGORIES = ["All", "Gaming PCs", "PC Components", "Laptops", "Mobiles", "Accessories"];
const COMPONENTS = ["Graphics Cards", "Processors", "Motherboards", "RAM", "Storage"];
const money = (value) => "₹" + Number(value || 0).toLocaleString("en-IN");

export default function App() {
  const [screen, setScreen] = useState("Home");
  const [products, setProducts] = useState(catalogue);
  const [inventoryLoading, setInventoryLoading] = useState(true);
  const [inventoryError, setInventoryError] = useState("");
  const [category, setCategory] = useState("All");
  const [search, setSearch] = useState("");
  const [selected, setSelected] = useState(null);
  const [cart, setCart] = useState([]);
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [authLoading, setAuthLoading] = useState(false);
  const [user, setUser] = useState(null);
  const [token, setToken] = useState("");

  useEffect(() => {
    let active = true;
    (async () => {
      try {
        const savedToken = await SecureStore.getItemAsync("vf-token");
        const savedUser = await SecureStore.getItemAsync("vf-user");
        if (active && savedToken && savedUser) {
          setToken(savedToken);
          setUser(JSON.parse(savedUser));
        }
      } catch {
        // A corrupt or unavailable local session is treated as signed out.
      }
    })();
    return () => { active = false; };
  }, []);

  useEffect(() => {
    let active = true;
    (async () => {
      setInventoryLoading(true);
      try {
        const [stockResponse, sellerResponse] = await Promise.all([
          fetch(API + "/api/inventory"),
          fetch(API + "/api/seller-products/approved"),
        ]);
        const stockData = await stockResponse.json();
        const sellerData = await sellerResponse.json();
        if (!stockResponse.ok) throw new Error(stockData.message || "Unable to load stock.");
        if (!sellerResponse.ok) throw new Error(sellerData.message || "Unable to load seller listings.");
        const stockMap = {};
        (Array.isArray(stockData.inventory) ? stockData.inventory : []).forEach((item) => {
          stockMap[String(item.productId)] = Number(item.stock);
        });
        const sellerItems = (Array.isArray(sellerData.products) ? sellerData.products : []).map((item) => ({
          ...item,
          id: String(item.id),
          images: Array.isArray(item.images) ? item.images : [],
          stock: Number(item.stock),
        }));
        const merged = [
          ...catalogue.map((item) => ({
            ...item,
            stock: Object.prototype.hasOwnProperty.call(stockMap, String(item.id)) ? stockMap[String(item.id)] : null,
          })),
          ...sellerItems,
        ];
        if (active) {
          setProducts(merged);
          setInventoryError("");
        }
      } catch (error) {
        if (active) setInventoryError(error.message || "Live stock is unavailable.");
      } finally {
        if (active) setInventoryLoading(false);
      }
    })();
    return () => { active = false; };
  }, []);

  const visibleProducts = useMemo(() => {
    const query = search.trim().toLowerCase();
    return products.filter((item) => {
      const categoryMatch = category === "All" ||
        (category === "PC Components" && COMPONENTS.includes(item.category)) ||
        item.category === category;
      const searchMatch = !query ||
        String(item.name || "").toLowerCase().includes(query) ||
        String(item.category || "").toLowerCase().includes(query);
      return categoryMatch && searchMatch;
    });
  }, [products, category, search]);

  const cartCount = cart.reduce((sum, item) => sum + item.quantity, 0);
  const subtotal = cart.reduce((sum, item) => sum + Number(item.price) * item.quantity, 0);

  function addToCart(product) {
    if (product.stock == null || product.stock < 1) {
      Alert.alert("Stock unavailable", "Live stock is not available for this product. Please try again later.");
      return;
    }
    setCart((current) => {
      const found = current.find((item) => String(item.id) === String(product.id));
      if (found) {
        if (found.quantity >= product.stock) {
          Alert.alert("Stock limit", "You have reached the available stock quantity.");
          return current;
        }
        return current.map((item) => String(item.id) === String(product.id) ? { ...item, quantity: item.quantity + 1 } : item);
      }
      return [...current, { ...product, quantity: 1 }];
    });
    Alert.alert("Added to cart", product.name + " was added to your cart.");
  }

  function changeQuantity(id, delta) {
    setCart((current) => current
      .map((item) => String(item.id) === String(id) ? { ...item, quantity: Math.max(0, Math.min(item.stock || 0, item.quantity + delta)) } : item)
      .filter((item) => item.quantity > 0));
  }

  async function login() {
    if (!email.trim() || !password) {
      Alert.alert("Missing details", "Enter your email address and password.");
      return;
    }
    setAuthLoading(true);
    try {
      const response = await fetch(API + "/api/auth/login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email: email.trim(), password }),
      });
      const data = await response.json().catch(() => ({}));
      if (!response.ok) throw new Error(data.message || "Unable to sign in.");
      if (!data.token || !data.user) throw new Error("The server returned an invalid sign-in response.");
      await SecureStore.setItemAsync("vf-token", data.token);
      await SecureStore.setItemAsync("vf-user", JSON.stringify(data.user));
      setToken(data.token);
      setUser(data.user);
      setPassword("");
      Alert.alert("Welcome back", "You are signed in to VISIONFORGE.");
    } catch (error) {
      Alert.alert("Sign-in failed", error.message || "Please try again.");
    } finally {
      setAuthLoading(false);
    }
  }

  async function logout() {
    await SecureStore.deleteItemAsync("vf-token");
    await SecureStore.deleteItemAsync("vf-user");
    setToken("");
    setUser(null);
  }

  function openProduct(product) {
    setSelected(product);
    setScreen("Product");
  }

  function renderProduct({ item }) {
    const image = item.images?.[0] || item.image;
    return (
      <Pressable style={styles.productCard} onPress={() => openProduct(item)}>
        <View style={styles.productImageWrap}>
          {image ? <Image source={{ uri: image }} style={styles.productImage} resizeMode="contain" /> : <Text style={styles.imageFallback}>VF</Text>}
          <Text style={styles.categoryTag}>{item.category}</Text>
        </View>
        <Text style={styles.productName} numberOfLines={2}>{item.name}</Text>
        <Text style={styles.price}>{money(item.price)}</Text>
        <Text style={[styles.stock, item.stock > 0 ? styles.inStock : styles.outStock]}>
          {item.stock == null ? "Stock not confirmed" : item.stock > 0 ? "● In stock" : "Sold out"}
        </Text>
        <Pressable style={[styles.addButton, (item.stock == null || item.stock < 1) && styles.disabledButton]} disabled={item.stock == null || item.stock < 1} onPress={() => addToCart(item)}>
          <Text style={styles.addButtonText}>Add to cart</Text>
        </Pressable>
      </Pressable>
    );
  }

  function HomeScreen() {
    return (
      <>
        <View style={styles.hero}>
          <Text style={styles.eyebrow}>BUILD. POWER. CREATE.</Text>
          <Text style={styles.heroTitle}>Technology that moves you forward.</Text>
          <Text style={styles.heroCopy}>Explore gaming PCs, components, laptops, mobiles and accessories.</Text>
          <Pressable style={styles.heroButton} onPress={() => setScreen("Shop")}><Text style={styles.heroButtonText}>Explore products  →</Text></Pressable>
        </View>
        <View style={styles.sectionHeader}><Text style={styles.sectionTitle}>Shop by category</Text></View>
        <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={styles.categoryRow}>
          {CATEGORIES.slice(1).map((item) => <Pressable key={item} style={styles.categoryTile} onPress={() => { setCategory(item); setScreen("Shop"); }}><Text style={styles.categoryTileText}>{item}</Text><Text style={styles.categoryArrow}>↗</Text></Pressable>)}
        </ScrollView>
        <View style={styles.sectionHeader}><Text style={styles.sectionTitle}>Featured products</Text><Pressable onPress={() => setScreen("Shop")}><Text style={styles.linkText}>View all</Text></Pressable></View>
        <FlatList data={products.slice(0, 6)} renderItem={renderProduct} keyExtractor={(item) => String(item.id)} numColumns={2} scrollEnabled={false} columnWrapperStyle={styles.productColumns} contentContainerStyle={styles.productList} />
      </>
    );
  }

  function ShopScreen() {
    return (
      <>
        <Text style={styles.pageTitle}>Explore products</Text>
        <TextInput value={search} onChangeText={setSearch} placeholder="Search products..." placeholderTextColor="#85899a" style={styles.searchInput} />
        <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={styles.filterRow}>
          {CATEGORIES.map((item) => <Pressable key={item} onPress={() => setCategory(item)} style={[styles.filterChip, category === item && styles.filterChipActive]}><Text style={[styles.filterText, category === item && styles.filterTextActive]}>{item}</Text></Pressable>)}
        </ScrollView>
        <Text style={styles.resultCount}>{visibleProducts.length} products</Text>
        {inventoryError ? <Text style={styles.warningText}>Live stock could not be refreshed: {inventoryError}</Text> : null}
        <FlatList data={visibleProducts} renderItem={renderProduct} keyExtractor={(item) => String(item.id)} numColumns={2} columnWrapperStyle={styles.productColumns} contentContainerStyle={styles.productList} ListEmptyComponent={<Text style={styles.muted}>No products found.</Text>} />
      </>
    );
  }

  function ProductScreen() {
    if (!selected) return null;
    const image = selected.images?.[0] || selected.image;
    return (
      <View style={styles.detailWrap}>
        <Pressable onPress={() => setScreen("Shop")}><Text style={styles.backLink}>← Back to products</Text></Pressable>
        <View style={styles.detailImageWrap}>{image ? <Image source={{ uri: image }} style={styles.detailImage} resizeMode="contain" /> : <Text style={styles.imageFallback}>VF</Text>}</View>
        <Text style={styles.eyebrow}>{selected.category}</Text>
        <Text style={styles.detailTitle}>{selected.name}</Text>
        <Text style={styles.detailPrice}>{money(selected.price)}</Text>
        <Text style={[styles.stock, selected.stock > 0 ? styles.inStock : styles.outStock]}>{selected.stock == null ? "Stock not confirmed" : selected.stock > 0 ? "● In stock" : "Sold out"}</Text>
        <Text style={styles.detailDescription}>{selected.description || "Product details are available on VISIONFORGE."}</Text>
        {selected.specifications ? Object.entries(selected.specifications).slice(0, 8).map(([key, value]) => <View key={key} style={styles.specRow}><Text style={styles.specKey}>{key}</Text><Text style={styles.specValue}>{String(value)}</Text></View>) : null}
        <Pressable style={[styles.primaryButton, (selected.stock == null || selected.stock < 1) && styles.disabledButton]} disabled={selected.stock == null || selected.stock < 1} onPress={() => addToCart(selected)}><Text style={styles.primaryButtonText}>Add to cart</Text></Pressable>
      </View>
    );
  }

  function CartScreen() {
    return (
      <>
        <Text style={styles.pageTitle}>Your cart</Text>
        {cart.length === 0 ? <View style={styles.emptyState}><Text style={styles.emptyTitle}>Your cart is empty</Text><Text style={styles.muted}>Find something powerful for your setup.</Text><Pressable style={styles.primaryButton} onPress={() => setScreen("Shop")}><Text style={styles.primaryButtonText}>Start shopping</Text></Pressable></View> :
          <>
            {cart.map((item) => <View key={String(item.id)} style={styles.cartItem}>
              <View style={styles.cartImage}>{(item.images?.[0] || item.image) ? <Image source={{ uri: item.images?.[0] || item.image }} style={styles.cartProductImage} resizeMode="contain" /> : <Text style={styles.imageFallback}>VF</Text>}</View>
              <View style={styles.cartInfo}><Text style={styles.productName}>{item.name}</Text><Text style={styles.price}>{money(item.price)}</Text><View style={styles.quantityRow}><Pressable style={styles.quantityButton} onPress={() => changeQuantity(item.id, -1)}><Text style={styles.quantityText}>−</Text></Pressable><Text style={styles.quantityValue}>{item.quantity}</Text><Pressable style={styles.quantityButton} onPress={() => changeQuantity(item.id, 1)}><Text style={styles.quantityText}>+</Text></Pressable></View></View>
            </View>)}
            <View style={styles.totalRow}><Text style={styles.totalLabel}>Subtotal</Text><Text style={styles.totalValue}>{money(subtotal)}</Text></View>
            <Text style={styles.checkoutNote}>This test build covers catalogue, product details and cart. Mobile checkout and payment are not enabled in this APK yet.</Text>
            <Pressable style={styles.primaryButton} onPress={() => Alert.alert("Checkout not enabled", "Checkout and payment are not part of this test build.")}><Text style={styles.primaryButtonText}>Checkout (not enabled)</Text></Pressable>
          </>
        }
      </>
    );
  }

  function AccountScreen() {
    return (
      <KeyboardAvoidingView behavior={Platform.OS === "ios" ? "padding" : undefined}>
        <Text style={styles.pageTitle}>Your account</Text>
        {user ? <View style={styles.accountCard}><Text style={styles.eyebrow}>SIGNED IN</Text><Text style={styles.detailTitle}>{user.firstName || "VISIONFORGE customer"} {user.surname || ""}</Text><Text style={styles.muted}>{user.email}</Text><Pressable style={styles.secondaryButton} onPress={logout}><Text style={styles.secondaryButtonText}>Sign out</Text></Pressable></View> :
          <View style={styles.accountCard}>
            <Text style={styles.sectionTitle}>Welcome back</Text>
            <Text style={styles.muted}>Sign in with your existing VISIONFORGE account.</Text>
            <Text style={styles.fieldLabel}>Email address</Text>
            <TextInput value={email} onChangeText={setEmail} autoCapitalize="none" keyboardType="email-address" placeholder="you@example.com" placeholderTextColor="#85899a" style={styles.formInput} />
            <Text style={styles.fieldLabel}>Password</Text>
            <TextInput value={password} onChangeText={setPassword} secureTextEntry placeholder="Enter your password" placeholderTextColor="#85899a" style={styles.formInput} />
            <Pressable style={[styles.primaryButton, authLoading && styles.disabledButton]} disabled={authLoading} onPress={login}>{authLoading ? <ActivityIndicator color="#fff" /> : <Text style={styles.primaryButtonText}>Sign in</Text>}</Pressable>
            <Text style={styles.checkoutNote}>New account registration and email OTP verification will be added in a later mobile-app step. You can use your existing account here.</Text>
          </View>
        }
      </KeyboardAvoidingView>
    );
  }

  return (
    <SafeAreaView style={styles.safe}>
      <StatusBar barStyle="light-content" backgroundColor="#0b0d12" />
      <View style={styles.header}>
        <Pressable onPress={() => { setScreen("Home"); setSelected(null); }}><Text style={styles.brand}>VISION<Text style={styles.brandAccent}>FORGE</Text></Text></Pressable>
        <Text style={styles.tagline}>BUILD. POWER. CREATE.</Text>
      </View>
      <ScrollView style={styles.scroll} contentContainerStyle={styles.content} keyboardShouldPersistTaps="handled">
        {screen === "Home" ? <HomeScreen /> : null}
        {screen === "Shop" ? <ShopScreen /> : null}
        {screen === "Product" ? <ProductScreen /> : null}
        {screen === "Cart" ? <CartScreen /> : null}
        {screen === "Account" ? <AccountScreen /> : null}
      </ScrollView>
      <View style={styles.tabBar}>
        {["Home", "Shop", "Cart", "Account"].map((tab) => <Pressable key={tab} onPress={() => { setScreen(tab); setSelected(null); }} style={styles.tabItem}><Text style={[styles.tabIcon, screen === tab && styles.tabActive]}>{tab === "Home" ? "⌂" : tab === "Shop" ? "⌕" : tab === "Cart" ? "▣" : "◉"}</Text><Text style={[styles.tabLabel, screen === tab && styles.tabActive]}>{tab === "Cart" ? "Cart" + (cartCount ? " (" + cartCount + ")" : "") : tab}</Text></Pressable>)}
      </View>
      {inventoryLoading ? <View style={styles.loadingPill}><ActivityIndicator size="small" color="#a99cff" /><Text style={styles.loadingText}>Syncing live stock</Text></View> : null}
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: "#0b0d12" },
  header: { paddingHorizontal: 20, paddingTop: 10, paddingBottom: 14, borderBottomWidth: 1, borderBottomColor: "#252936", flexDirection: "row", alignItems: "center", justifyContent: "space-between" },
  brand: { color: "#fff", fontSize: 21, fontWeight: "900", letterSpacing: 1.2 },
  brandAccent: { color: "#9a8cff" },
  tagline: { color: "#8f93a3", fontSize: 9, letterSpacing: 1.3, fontWeight: "700" },
  scroll: { flex: 1 },
  content: { padding: 18, paddingBottom: 32 },
  hero: { backgroundColor: "#171827", borderWidth: 1, borderColor: "#393256", borderRadius: 22, padding: 22, marginBottom: 26 },
  eyebrow: { color: "#a99cff", fontSize: 10, fontWeight: "800", letterSpacing: 2, marginBottom: 10 },
  heroTitle: { color: "#fff", fontSize: 29, lineHeight: 35, fontWeight: "900", maxWidth: 320 },
  heroCopy: { color: "#b5b7c4", fontSize: 14, lineHeight: 21, marginTop: 12 },
  heroButton: { alignSelf: "flex-start", marginTop: 20, backgroundColor: "#725ce6", paddingVertical: 13, paddingHorizontal: 17, borderRadius: 12 },
  heroButtonText: { color: "#fff", fontWeight: "800", fontSize: 13 },
  sectionHeader: { flexDirection: "row", justifyContent: "space-between", alignItems: "center", marginBottom: 13, marginTop: 4 },
  sectionTitle: { color: "#fff", fontSize: 18, fontWeight: "800" },
  linkText: { color: "#a99cff", fontWeight: "700" },
  categoryRow: { paddingBottom: 24, gap: 10 },
  categoryTile: { width: 138, minHeight: 84, backgroundColor: "#171a24", borderColor: "#2a2e3b", borderWidth: 1, borderRadius: 15, padding: 13, justifyContent: "space-between" },
  categoryTileText: { color: "#e8e9f0", fontWeight: "700", fontSize: 13 },
  categoryArrow: { color: "#a99cff", fontSize: 18, textAlign: "right" },
  productList: { paddingBottom: 16 },
  productColumns: { justifyContent: "space-between", gap: 12 },
  productCard: { flex: 1, backgroundColor: "#171a24", borderRadius: 16, borderWidth: 1, borderColor: "#292e3b", padding: 10, marginBottom: 12 },
  productImageWrap: { height: 130, backgroundColor: "#10131b", borderRadius: 11, overflow: "hidden", justifyContent: "center", alignItems: "center", marginBottom: 10 },
  productImage: { width: "100%", height: "100%" },
  imageFallback: { color: "#a99cff", fontWeight: "900", fontSize: 25 },
  categoryTag: { position: "absolute", bottom: 6, left: 6, color: "#d9d4ff", backgroundColor: "#282342", paddingHorizontal: 7, paddingVertical: 4, borderRadius: 6, fontSize: 9, overflow: "hidden" },
  productName: { color: "#f2f2f7", fontSize: 12, lineHeight: 17, fontWeight: "700", minHeight: 34 },
  price: { color: "#fff", fontSize: 15, fontWeight: "900", marginTop: 7 },
  stock: { fontSize: 10, fontWeight: "700", marginTop: 6 },
  inStock: { color: "#59d6a2" },
  outStock: { color: "#f08a8a" },
  addButton: { backgroundColor: "#6955d9", borderRadius: 9, paddingVertical: 10, alignItems: "center", marginTop: 10 },
  addButtonText: { color: "#fff", fontWeight: "800", fontSize: 11 },
  disabledButton: { opacity: 0.45 },
  pageTitle: { color: "#fff", fontSize: 25, fontWeight: "900", marginBottom: 16 },
  searchInput: { backgroundColor: "#171a24", color: "#fff", borderColor: "#303545", borderWidth: 1, borderRadius: 12, paddingHorizontal: 14, paddingVertical: 13, fontSize: 14, marginBottom: 13 },
  filterRow: { gap: 8, paddingBottom: 15 },
  filterChip: { borderRadius: 20, borderWidth: 1, borderColor: "#35394a", paddingHorizontal: 12, paddingVertical: 8, backgroundColor: "#151822" },
  filterChipActive: { backgroundColor: "#30285c", borderColor: "#806df0" },
  filterText: { color: "#b8bbc8", fontSize: 11, fontWeight: "700" },
  filterTextActive: { color: "#fff" },
  resultCount: { color: "#969bab", fontSize: 12, marginBottom: 12 },
  warningText: { color: "#ffcc82", fontSize: 12, marginBottom: 10 },
  muted: { color: "#9da1af", fontSize: 13, lineHeight: 20 },
  detailWrap: { paddingBottom: 20 },
  backLink: { color: "#aaa0ff", fontSize: 13, fontWeight: "700", marginBottom: 16 },
  detailImageWrap: { height: 270, backgroundColor: "#171a24", borderRadius: 18, alignItems: "center", justifyContent: "center", marginBottom: 20 },
  detailImage: { width: "100%", height: "100%" },
  detailTitle: { color: "#fff", fontSize: 23, fontWeight: "900", lineHeight: 29 },
  detailPrice: { color: "#fff", fontSize: 25, fontWeight: "900", marginTop: 10 },
  detailDescription: { color: "#b5b8c5", fontSize: 14, lineHeight: 22, marginTop: 16, marginBottom: 16 },
  specRow: { borderBottomColor: "#292e3b", borderBottomWidth: 1, paddingVertical: 11, flexDirection: "row", justifyContent: "space-between", gap: 16 },
  specKey: { color: "#9297a7", textTransform: "capitalize", flex: 1 },
  specValue: { color: "#e8e9ef", flex: 1, textAlign: "right", fontWeight: "600" },
  primaryButton: { backgroundColor: "#725ce6", borderRadius: 12, paddingVertical: 15, alignItems: "center", marginTop: 18 },
  primaryButtonText: { color: "#fff", fontWeight: "900", fontSize: 14 },
  emptyState: { alignItems: "center", paddingVertical: 55 },
  emptyTitle: { color: "#fff", fontSize: 20, fontWeight: "900", marginBottom: 8 },
  cartItem: { flexDirection: "row", gap: 13, padding: 12, backgroundColor: "#171a24", borderRadius: 14, marginBottom: 12, borderColor: "#2b3040", borderWidth: 1 },
  cartImage: { width: 90, height: 90, backgroundColor: "#10131b", borderRadius: 10, alignItems: "center", justifyContent: "center" },
  cartProductImage: { width: "100%", height: "100%" },
  cartInfo: { flex: 1, justifyContent: "center" },
  quantityRow: { flexDirection: "row", alignItems: "center", marginTop: 10, gap: 13 },
  quantityButton: { width: 30, height: 30, borderRadius: 8, backgroundColor: "#30285c", alignItems: "center", justifyContent: "center" },
  quantityText: { color: "#fff", fontSize: 18, fontWeight: "700" },
  quantityValue: { color: "#fff", fontWeight: "800" },
  totalRow: { flexDirection: "row", justifyContent: "space-between", borderTopWidth: 1, borderColor: "#34394a", paddingTop: 18, marginTop: 12 },
  totalLabel: { color: "#b6b9c5", fontSize: 15 },
  totalValue: { color: "#fff", fontSize: 20, fontWeight: "900" },
  checkoutNote: { color: "#a2a6b4", backgroundColor: "#171a24", borderRadius: 10, padding: 12, marginTop: 14, fontSize: 12, lineHeight: 18 },
  accountCard: { backgroundColor: "#171a24", borderRadius: 16, borderColor: "#2b3040", borderWidth: 1, padding: 18 },
  fieldLabel: { color: "#e8e9ef", fontSize: 12, fontWeight: "700", marginTop: 16, marginBottom: 7 },
  formInput: { backgroundColor: "#0f121a", color: "#fff", borderColor: "#34394a", borderWidth: 1, borderRadius: 10, paddingHorizontal: 12, paddingVertical: 13 },
  secondaryButton: { borderColor: "#5c50a8", borderWidth: 1, borderRadius: 10, paddingVertical: 12, alignItems: "center", marginTop: 20 },
  secondaryButtonText: { color: "#c5bcff", fontWeight: "800" },
  tabBar: { flexDirection: "row", backgroundColor: "#11141c", borderTopColor: "#2a2e3b", borderTopWidth: 1, paddingTop: 9, paddingBottom: Platform.OS === "android" ? 10 : 18, justifyContent: "space-around" },
  tabItem: { alignItems: "center", minWidth: 65, minHeight: 42, justifyContent: "center" },
  tabIcon: { color: "#858a9b", fontSize: 19, fontWeight: "700" },
  tabLabel: { color: "#858a9b", fontSize: 10, marginTop: 2, fontWeight: "700" },
  tabActive: { color: "#a99cff" },
  loadingPill: { position: "absolute", bottom: 72, alignSelf: "center", flexDirection: "row", gap: 8, alignItems: "center", backgroundColor: "#252139", paddingVertical: 7, paddingHorizontal: 12, borderRadius: 18 },
  loadingText: { color: "#d8d2ff", fontSize: 10, fontWeight: "700" },
});