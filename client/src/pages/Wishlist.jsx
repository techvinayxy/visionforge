import { Link } from "react-router-dom";
import { useWishlist } from "../context/WishlistContext.jsx";
import { useCart } from "../context/CartContext.jsx";
import { useInventory } from "../context/InventoryContext.jsx";
import { getProductPlaceholder } from "../utils/productImage.js";

function Wishlist() {
  const { items, removeFromWishlist } = useWishlist();
  const { addToCart } = useCart();
  const { products: liveProducts, loading: inventoryLoading } = useInventory();

  return (
    <main className="wishlist-page">
      <div className="wishlist-page-header">
        <div>
          <p className="wishlist-eyebrow">SAVED FOR LATER</p>
          <h1>My Wishlist <span>({items.length})</span></h1>
          <p>Keep the tech you love in one place.</p>
        </div>
        <Link to="/products" className="wishlist-continue">Explore Products</Link>
      </div>

      {items.length === 0 ? (
        <section className="wishlist-empty">
          <div className="wishlist-empty-heart">♡</div>
          <h2>Your wishlist is empty</h2>
          <p>Tap the heart on a product to save it here.</p>
          <Link to="/products" className="wishlist-continue">Browse Products</Link>
        </section>
      ) : (
        <div className="wishlist-grid">
          {items.map((savedProduct) => {
            const product = liveProducts.find((item) => item.id === savedProduct.id) || savedProduct;
            return (
            <article className="wishlist-card" key={product.id}>
              <Link to={`/products/${product.id}`} className="wishlist-card-image">
                <img
                  src={product.images?.[0] || product.image || getProductPlaceholder(product.category)}
                  alt={product.name}
                  onError={(event) => {
                    event.currentTarget.onerror = null;
                    event.currentTarget.src = getProductPlaceholder(product.category);
                  }}
                />
              </Link>
              <div className="wishlist-card-info">
                <span>{product.category || "Technology"}</span>
                <Link to={`/products/${product.id}`} className="wishlist-product-name">{product.name}</Link>
                <strong>₹{Number(product.price || 0).toLocaleString("en-IN")}</strong>
                <div className="wishlist-card-actions">
                  <button type="button" disabled={inventoryLoading || product.stock == null || product.stock <= 0} onClick={() => addToCart({ ...product, images: product.images || (product.image ? [product.image] : []) }, 1)}>{inventoryLoading ? "Checking Stock…" : product.stock == null ? "Stock Unavailable" : product.stock > 0 ? "Add to Cart" : "Sold Out"}</button>
                  <button type="button" className="wishlist-remove" onClick={() => removeFromWishlist(product.id)} aria-label={`Remove ${product.name} from wishlist`}>♥ Remove</button>
                </div>
              </div>
            </article>
            );
          })}
        </div>
      )}
    </main>
  );
}

export default Wishlist;
