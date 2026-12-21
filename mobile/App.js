import React, { useCallback, useEffect, useMemo, useRef, useState } from "react";
import {
  ActivityIndicator, BackHandler, Image, Pressable, SafeAreaView, ScrollView,
  StatusBar, StyleSheet, Text, TextInput, View,
} from "react-native";
import { WebView } from "react-native-webview";
import products from "../shared/catalogue.mjs";

const WEBSITE_URL = "https://visionforge-lemon.vercel.app";
const API_URL = "https://visionforge-api.vercel.app";
const C = {
  bg: "#080916", panel: "#111329", panel2: "#1a1b3b", purple: "#8b35ff",
  purple2: "#b05cff", border: "#49318c", text: "#f8f7ff", muted: "#b8b5ce",
  red: "#ff334f", gold: "#ffc629",
};
const CATEGORIES = [
  { label: "Gaming PCs", short: "Gaming\nPCs", match: ["Gaming PCs"] },
  { label: "PC Components", short: "PC\nComponents", match: ["Graphics Cards", "Processors", "Motherboards", "RAM", "Storage", "Power Supplies", "Cabinets", "Cooling"] },
  { label: "Laptops", short: "Laptops", match: ["Laptops"] },
  { label: "Mobiles", short: "Mobiles", match: ["Mobiles"] },
  { label: "Accessories", short: "Accessories", match: ["Accessories", "Keyboards", "Mice", "Headphones", "Monitors"] },
];
const money = (n) => "₹" + Number(n || 0).toLocaleString("en-IN");
const firstImage = (p) => Array.isArray(p.images) ? p.images.find(Boolean) : p.image;

function ProductCard({ item, onPress }) {
  const discount = item.originalPrice && item.originalPrice > item.price
    ? Math.round((1 - item.price / item.originalPrice) * 100) : item.discount;
  return (
    <Pressable style={styles.productCard} onPress={onPress}>
      <View style={styles.productImageWrap}>
        {firstImage(item) ? <Image source={{ uri: firstImage(item) }} style={styles.productImage} resizeMode="contain" /> : <Text style={styles.imageFallback}>VF</Text>}
        <View style={styles.heart}><Text style={styles.heartText}>♡</Text></View>
      </View>
      <View style={styles.productInfo}>
        <Text numberOfLines={2} style={styles.productName}>{item.name}</Text>
        <Text style={styles.rating}><Text style={{ color: C.gold }}>★</Text> {Number(item.rating || 4.4).toFixed(1)} <Text style={styles.reviewText}>({item.reviews || 0} reviews)</Text></Text>
        <View style={styles.priceRow}>
          <Text style={styles.price}>{money(item.price)}</Text>
          {item.originalPrice > item.price ? <Text style={styles.oldPrice}>{money(item.originalPrice)}</Text> : null}
          {discount ? <Text style={styles.discount}>{discount}% OFF</Text> : null}
        </View>
      </View>
    </Pressable>
  );
}

export default function App() {
  const webViewRef = useRef(null);
  const canGoBackRef = useRef(false);
  const [screen, setScreen] = useState("Home");
  const [webUrl, setWebUrl] = useState("");
  const [search, setSearch] = useState("");
  const [selectedCategory, setSelectedCategory] = useState("");
  const [inventory, setInventory] = useState({});
  const [loading, setLoading] = useState(false);
  const [webFailed, setWebFailed] = useState(false);
  const [bannerIndex, setBannerIndex] = useState(0);

  useEffect(() => {
    let active = true;
    fetch(API_URL + "/api/inventory")
      .then((r) => r.ok ? r.json() : Promise.reject(new Error("Inventory unavailable")))
      .then((data) => {
        if (!active) return;
        const next = {};
        (data.inventory || []).forEach((row) => { next[String(row.productId)] = row.stock; });
        setInventory(next);
      })
      .catch(() => {});
    return () => { active = false; };
  }, []);

  const visibleProducts = useMemo(() => {
    let list = products.filter((p) => {
      const category = !selectedCategory || CATEGORIES.find((c) => c.label === selectedCategory)?.match.includes(p.category);
      const query = !search.trim() || (p.name + " " + p.category).toLowerCase().includes(search.trim().toLowerCase());
      return category && query;
    });
    return list.slice(0, 12);
  }, [search, selectedCategory]);

  const openWeb = useCallback((path, tab) => {
    setWebFailed(false);
    setWebUrl(WEBSITE_URL + path);
    setScreen(tab || "Web");
  }, []);

  const handleBack = useCallback(() => {
    if (screen === "Web" && canGoBackRef.current && webViewRef.current) {
      webViewRef.current.goBack();
      return true;
    }
    if (screen !== "Home") {
      setScreen("Home");
      setWebUrl("");
      return true;
    }
    if (selectedCategory || search) {
      setSelectedCategory("");
      setSearch("");
      return true;
    }
    return false;
  }, [screen, selectedCategory, search]);

  useEffect(() => {
    const sub = BackHandler.addEventListener("hardwareBackPress", handleBack);
    return () => sub.remove();
  }, [handleBack]);

  const categoryProducts = (category) => {
    const c = CATEGORIES.find((x) => x.label === category);
    return products.filter((p) => c?.match.includes(p.category)).slice(0, 12);
  };

  const renderProductGrid = (items) => (
    <View style={styles.grid}>
      {items.map((item) => (
        <View key={item.id} style={styles.gridItem}>
          <ProductCard item={item} onPress={() => openWeb("/products/" + item.id, "Web")} />
          {inventory[String(item.id)] !== undefined ? (
            <Text style={styles.stockHint}>{inventory[String(item.id)] > 0 ? "In stock" : "Currently unavailable"}</Text>
          ) : null}
        </View>
      ))}
    </View>
  );

  const categoryImage = (category) => {
    const c = CATEGORIES.find((x) => x.label === category);
    const p = products.find((x) => c?.match.includes(x.category) && firstImage(x));
    return p ? firstImage(p) : null;
  };

  const tabs = [
    { label: "Home", icon: "⌂", action: () => { setScreen("Home"); setWebUrl(""); setSelectedCategory(""); } },
    { label: "Categories", icon: "▦", action: () => { setScreen("Categories"); setWebUrl(""); } },
    { label: "PC Builder", icon: "▤", action: () => openWeb("/builder", "Web") },
    { label: "Cart", icon: "🛒", action: () => openWeb("/cart", "Web") },
    { label: "Account", icon: "♙", action: () => openWeb("/login", "Web") },
  ];

  return (
    <SafeAreaView style={styles.safe}>
      <StatusBar barStyle="light-content" backgroundColor={C.bg} />
      {screen === "Web" ? (
        <View style={styles.webContainer}>
          <WebView ref={webViewRef} source={{ uri: webUrl }} style={styles.webview}
            javaScriptEnabled domStorageEnabled sharedCookiesEnabled thirdPartyCookiesEnabled
            onLoadStart={() => { setLoading(true); setWebFailed(false); }}
            onLoadEnd={() => setLoading(false)}
            onNavigationStateChange={(s) => { canGoBackRef.current = s.canGoBack; }}
            onError={() => { setLoading(false); setWebFailed(true); }} />
          {loading ? <View style={styles.webLoading}><ActivityIndicator color={C.purple2} size="large" /></View> : null}
          {webFailed ? <Pressable onPress={() => webViewRef.current?.reload()} style={styles.webError}><Text style={styles.sectionTitle}>Unable to load this page</Text><Text style={styles.muted}>Tap to retry</Text></Pressable> : null}
        </View>
      ) : (
        <>
          <ScrollView style={styles.page} contentContainerStyle={styles.pageContent} showsVerticalScrollIndicator={false}>
            <View style={styles.header}>
              <View style={styles.brandRow}>
                <View style={styles.brandMark}><Text style={styles.brandV}>V</Text></View>
                <View style={{ flex: 1 }}>
                  <Text style={styles.brandName}>VISIONFORGE</Text>
                  <Text style={styles.tagline}>Build. Power. Create.</Text>
                </View>
                <Pressable style={styles.headerIcon} onPress={() => openWeb("/orders", "Web")}><Text style={styles.headerGlyph}>♧</Text></Pressable>
                <Pressable style={styles.headerIcon} onPress={() => openWeb("/cart", "Web")}><Text style={styles.headerGlyph}>🛒</Text></Pressable>
              </View>
              <Pressable style={styles.delivery}><Text style={styles.pin}>●</Text><Text style={styles.deliveryText}>Deliver to 400001</Text><Text style={styles.chevron}>⌄</Text></Pressable>
            </View>

            <View style={styles.searchBar}>
              <Text style={styles.searchIcon}>⌕</Text>
              <TextInput value={search} onChangeText={setSearch} placeholder="Search for Gaming PCs, Laptops, Components..." placeholderTextColor="#77758a" style={styles.searchInput} returnKeyType="search" />
              <Pressable onPress={() => openWeb("/products", "Web")}><Text style={styles.scanIcon}>▦</Text></Pressable>
            </View>

            <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={styles.categoryRow}>
              {CATEGORIES.map((c) => (
                <Pressable key={c.label} style={styles.categoryItem} onPress={() => { setSelectedCategory(c.label); setScreen("Categories"); }}>
                  <View style={[styles.categoryImageBox, selectedCategory === c.label && styles.categorySelected]}>
                    {categoryImage(c.label) ? <Image source={{ uri: categoryImage(c.label) }} style={styles.categoryImage} resizeMode="contain" /> : <Text style={styles.categoryEmoji}>⌘</Text>}
                  </View>
                  <Text style={styles.categoryLabel}>{c.short}</Text>
                </Pressable>
              ))}
            </ScrollView>

            <Pressable style={styles.banner} onPress={() => openWeb("/products", "Web")}>
              <View style={styles.bannerCopy}>
                <Text style={styles.bannerEyebrow}>UPGRADE YOUR</Text>
                <Text style={styles.bannerHeadline}>GAMING SETUP</Text>
                <Text style={styles.bannerOffer}>Up to <Text style={styles.bannerPercent}>30%</Text> OFF</Text>
                <View style={styles.shopButton}><Text style={styles.shopText}>Shop Now  →</Text></View>
              </View>
              <Image source={{ uri: firstImage(products.find((p) => p.category === "Gaming PCs")) }} style={styles.bannerImage} resizeMode="contain" />
            </Pressable>
            <View style={styles.dots}>
              {[0, 1, 2, 3].map((n) => <Pressable key={n} onPress={() => setBannerIndex(n)} style={[styles.dot, bannerIndex === n && styles.dotActive]} />)}
            </View>

            <View style={styles.sectionHeader}>
              <Text style={styles.sectionTitle}>{selectedCategory || (search ? "Search Results" : "Recommended For You")}</Text>
              <Pressable onPress={() => openWeb("/products", "Web")}><Text style={styles.viewAll}>View All →</Text></Pressable>
            </View>
            {renderProductGrid(visibleProducts)}
            <View style={{ height: 18 }} />
          </ScrollView>
          <View style={styles.bottomNav}>
            {tabs.map((tab) => (
              <Pressable key={tab.label} style={styles.tab} onPress={tab.action}>
                <Text style={[styles.tabIcon, (screen === "Home" && tab.label === "Home") || (screen === "Categories" && tab.label === "Categories") ? styles.tabActive : null]}>{tab.icon}</Text>
                <Text style={[styles.tabLabel, (screen === "Home" && tab.label === "Home") || (screen === "Categories" && tab.label === "Categories") ? styles.tabActive : null]}>{tab.label}</Text>
              </Pressable>
            ))}
          </View>
        </>
      )}
      {screen === "Categories" ? (
        <View style={styles.categoryOverlay}>
          <View style={styles.categoryPageHeader}>
            <Pressable onPress={() => { setScreen("Home"); setSelectedCategory(""); }}><Text style={styles.backText}>‹  Home</Text></Pressable>
            <Text style={styles.sectionTitle}>Shop by Category</Text>
          </View>
          <ScrollView contentContainerStyle={{ paddingBottom: 30 }}>
            {CATEGORIES.map((c) => (
              <View key={c.label}>
                <Pressable style={styles.categoryListRow} onPress={() => setSelectedCategory(selectedCategory === c.label ? "" : c.label)}>
                  {categoryImage(c.label) ? <Image source={{ uri: categoryImage(c.label) }} style={styles.categoryListImage} /> : null}
                  <Text style={styles.categoryListText}>{c.label}</Text><Text style={styles.chevron}>›</Text>
                </Pressable>
                {selectedCategory === c.label ? renderProductGrid(categoryProducts(c.label)) : null}
              </View>
            ))}
          </ScrollView>
        </View>
      ) : null}
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: C.bg },
  page: { flex: 1, backgroundColor: C.bg },
  pageContent: { paddingBottom: 110 },
  header: { paddingHorizontal: 20, paddingTop: 10, paddingBottom: 12, backgroundColor: "#0b0b1c" },
  brandRow: { flexDirection: "row", alignItems: "center", minHeight: 66 },
  brandMark: { width: 56, height: 56, marginRight: 12, justifyContent: "center", alignItems: "center" },
  brandV: { color: C.purple, fontSize: 56, fontWeight: "900", fontStyle: "italic", lineHeight: 60 },
  brandName: { color: C.text, fontSize: 23, fontWeight: "900", letterSpacing: 1.1 },
  tagline: { color: "#d0cce2", fontSize: 12, letterSpacing: 1.1, marginTop: 1, textAlign: "center", marginRight: 8 },
  headerIcon: { width: 42, height: 46, justifyContent: "center", alignItems: "center", marginLeft: 8 },
  headerGlyph: { fontSize: 27, color: C.text },
  delivery: { alignSelf: "flex-start", marginTop: 12, flexDirection: "row", alignItems: "center", borderWidth: 1, borderColor: "#353550", borderRadius: 22, paddingHorizontal: 13, paddingVertical: 9, minWidth: 190 },
  pin: { color: C.text, marginRight: 9, fontSize: 15 },
  deliveryText: { color: C.text, fontSize: 14, fontWeight: "700" },
  chevron: { color: C.text, marginLeft: "auto", fontSize: 20 },
  searchBar: { marginHorizontal: 20, marginTop: 12, marginBottom: 15, minHeight: 54, borderRadius: 28, backgroundColor: "#f1effa", borderWidth: 2, borderColor: "#8b70ca", flexDirection: "row", alignItems: "center", paddingHorizontal: 14 },
  searchIcon: { color: "#151323", fontSize: 32, marginRight: 10 },
  searchInput: { flex: 1, color: "#171525", fontSize: 14, paddingVertical: 8 },
  scanIcon: { color: "#171525", fontSize: 25, paddingLeft: 8 },
  categoryRow: { paddingHorizontal: 17, paddingTop: 3, paddingBottom: 17, gap: 13 },
  categoryItem: { width: 91, alignItems: "center" },
  categoryImageBox: { width: 82, height: 82, borderRadius: 23, backgroundColor: "#171735", borderWidth: 1.5, borderColor: C.purple, justifyContent: "center", alignItems: "center", overflow: "hidden" },
  categorySelected: { borderWidth: 2.5, backgroundColor: "#30205b" },
  categoryImage: { width: "92%", height: "92%" },
  categoryEmoji: { color: C.purple2, fontSize: 35 },
  categoryLabel: { color: C.text, fontSize: 12, fontWeight: "700", textAlign: "center", marginTop: 7, lineHeight: 16 },
  banner: { marginHorizontal: 19, minHeight: 190, borderRadius: 22, borderWidth: 1.5, borderColor: "#8d4bff", backgroundColor: "#100b27", overflow: "hidden", flexDirection: "row", alignItems: "center" },
  bannerCopy: { flex: 1.05, paddingLeft: 16, paddingVertical: 18, zIndex: 2 },
  bannerEyebrow: { color: C.text, fontSize: 19, fontWeight: "900" },
  bannerHeadline: { color: "#b65cff", fontSize: 20, fontWeight: "900", fontStyle: "italic" },
  bannerOffer: { color: C.text, fontSize: 16, fontWeight: "800", marginTop: 13 },
  bannerPercent: { color: C.purple2, fontSize: 31, fontWeight: "900" },
  shopButton: { alignSelf: "flex-start", backgroundColor: "#7c25f5", paddingHorizontal: 15, paddingVertical: 10, borderRadius: 24, marginTop: 13 },
  shopText: { color: C.text, fontWeight: "800", fontSize: 13 },
  bannerImage: { width: "48%", height: 175, marginLeft: -4 },
  dots: { flexDirection: "row", justifyContent: "center", alignItems: "center", gap: 9, paddingVertical: 12 },
  dot: { width: 9, height: 9, borderRadius: 8, backgroundColor: "#55536d" },
  dotActive: { width: 24, backgroundColor: C.purple },
  sectionHeader: { paddingHorizontal: 21, paddingTop: 10, paddingBottom: 12, flexDirection: "row", alignItems: "center", justifyContent: "space-between" },
  sectionTitle: { color: C.text, fontSize: 21, fontWeight: "900" },
  viewAll: { color: C.purple2, fontWeight: "800", fontSize: 14 },
  grid: { flexDirection: "row", flexWrap: "wrap", paddingHorizontal: 14, justifyContent: "space-between" },
  gridItem: { width: "48.5%", marginBottom: 13 },
  productCard: { borderWidth: 1.2, borderColor: "#51418a", borderRadius: 18, overflow: "hidden", backgroundColor: "#191a3b" },
  productImageWrap: { height: 156, backgroundColor: "#24204c", alignItems: "center", justifyContent: "center" },
  productImage: { width: "100%", height: "100%" },
  imageFallback: { color: C.purple2, fontWeight: "900", fontSize: 40 },
  heart: { position: "absolute", right: 9, top: 6 },
  heartText: { color: C.text, fontSize: 27 },
  productInfo: { padding: 10 },
  productName: { color: C.text, fontSize: 13, fontWeight: "800", minHeight: 36 },
  rating: { color: "#e8e5f2", fontSize: 11, marginTop: 5 },
  reviewText: { color: C.muted },
  priceRow: { flexDirection: "row", alignItems: "center", flexWrap: "wrap", gap: 5, marginTop: 8 },
  price: { color: C.text, fontWeight: "900", fontSize: 15 },
  oldPrice: { color: "#9a96ac", textDecorationLine: "line-through", fontSize: 10 },
  discount: { color: C.text, backgroundColor: "#7525e8", paddingHorizontal: 6, paddingVertical: 4, borderRadius: 6, fontSize: 9, fontWeight: "900" },
  stockHint: { color: C.muted, fontSize: 10, paddingHorizontal: 5, paddingTop: 4 },
  bottomNav: { position: "absolute", bottom: 7, left: 13, right: 13, minHeight: 74, borderRadius: 28, borderWidth: 1.2, borderColor: "#393957", backgroundColor: "#111225", flexDirection: "row", justifyContent: "space-around", alignItems: "center", paddingHorizontal: 4, elevation: 16 },
  tab: { flex: 1, alignItems: "center", justifyContent: "center", paddingVertical: 7 },
  tabIcon: { color: C.text, fontSize: 25, lineHeight: 29 },
  tabLabel: { color: "#e0deea", fontSize: 10, marginTop: 2 },
  tabActive: { color: C.purple2, fontWeight: "900" },
  webContainer: { flex: 1, backgroundColor: C.bg },
  webview: { flex: 1, backgroundColor: C.bg },
  webLoading: { ...StyleSheet.absoluteFillObject, alignItems: "center", justifyContent: "center", backgroundColor: "rgba(8,9,22,0.55)" },
  webError: { ...StyleSheet.absoluteFillObject, alignItems: "center", justifyContent: "center", backgroundColor: C.bg },
  muted: { color: C.muted, marginTop: 8 },
  categoryOverlay: { ...StyleSheet.absoluteFillObject, top: 0, backgroundColor: C.bg, paddingTop: 12 },
  categoryPageHeader: { paddingHorizontal: 20, paddingBottom: 15 },
  backText: { color: C.purple2, fontWeight: "800", marginBottom: 12, fontSize: 15 },
  categoryListRow: { flexDirection: "row", alignItems: "center", padding: 14, borderBottomWidth: 1, borderColor: "#272640" },
  categoryListImage: { width: 48, height: 48, marginRight: 14 },
  categoryListText: { color: C.text, fontWeight: "800", fontSize: 15 },
});
