
import { Link } from "react-router-dom";
import { useCart } from "../../context/CartContext.jsx";
import catalogueProducts from "../../data/products.js";

function FeaturedProducts() {
  const { addToCart } = useCart();

  const featuredProductIds = [1, 5, 18, 20];
  const products = featuredProductIds
    .map((id) => {
      const product = catalogueProducts.find((item) => item.id === id);
      return product
        ? { ...product, image: product.images?.[0] || product.image || "" }
        : null;
    })
    .filter(Boolean);


  const formatPrice = (price) =>
    `₹${price.toLocaleString("en-IN")}`;

  const handleAddToCart = (product) => {
    addToCart(product, 1);
  };

  return (
    <section className="featured-section">
      <div className="section-container">
        <div className="section-heading featured-heading">
          <div>
            <p>HANDPICKED FOR YOU</p>
            <h2>Featured Products</h2>
          </div>

          <Link to="/products" className="view-all-btn">
            View All Products →
          </Link>
        </div>

        <div className="products-grid">
          {products.map((product) => (
            <div className="product-card" key={product.id}>
              <Link
                to={`/products/${product.id}`}
                className="product-card-link"
              >
                <div className="product-image">
                  <img
                    src={product.image}
                    alt={product.name}
                    loading="lazy"
                  />
                </div>

                <div className="product-info">
                  <p className="product-category">
                    {product.category}
                  </p>

                  <h3>{product.name}</h3>

                  <div className="product-rating">
                    ★ {product.rating}
                  </div>

                  <div className="product-bottom">
                    <strong>{formatPrice(product.price)}</strong>
                  </div>
                </div>
              </Link>

              <div className="product-info">
                <div className="product-bottom">
                  <button
                    type="button"
                    onClick={() => handleAddToCart(product)}
                  >
                    Add to Cart
                  </button>
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}

export default FeaturedProducts;
