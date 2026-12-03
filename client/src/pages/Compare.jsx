
import { useMemo, useState } from "react";
import { Link } from "react-router-dom";
import { useCompare } from "../context/CompareContext.jsx";
import catalogueProducts from "../data/products.js";
import "../styles/Compare.css";
import { getProductPlaceholder } from "../utils/productImage.js";

const catalog = catalogueProducts.map((product) => ({
  ...product,
  image: product.images?.[0] || product.image || getProductPlaceholder(product.category),
}));

const categories = [...new Set(catalog.map((product) => product.category))];

const specifications = [
  "Brand",
  "Processor",
  "Memory",
  "Storage",
  "Graphics",
  "Warranty",
];

function formatPrice(price) {
  return new Intl.NumberFormat("en-IN", {
    style: "currency",
    currency: "INR",
    maximumFractionDigits: 0,
  }).format(price);
}

function getBrand(product) {
  return product.name.startsWith("VISIONFORGE")
    ? "VISIONFORGE"
    : "Not specified";
}

export default function Compare() {
  const {
    compareProducts,
    addCompareProduct,
    removeCompareProduct,
    clearCompare,
  } = useCompare();

  const [category, setCategory] = useState("");
  const [selectedId, setSelectedId] = useState("");
  const [message, setMessage] = useState("");

  const categoryProducts = useMemo(
    () => catalog.filter((product) => product.category === category),
    [category]
  );

  const availableProducts = useMemo(
    () =>
      categoryProducts.filter(
        (product) =>
          !compareProducts.some(
            (item) => String(item.id) === String(product.id)
          )
      ),
    [categoryProducts, compareProducts]
  );

  function handleCategoryChange(value) {
    setCategory(value);
    setSelectedId("");
    setMessage("");
  }

  function handleAddProduct() {
    if (!selectedId) {
      setMessage("Please select a product first.");
      return;
    }

    if (compareProducts.length >= 3) {
      setMessage("You can compare a maximum of 3 products.");
      return;
    }

    const product = catalog.find(
      (item) => String(item.id) === String(selectedId)
    );

    if (!product) {
      setMessage("Product not found. Please select another product.");
      return;
    }

    if (
      compareProducts.some(
        (item) => String(item.id) === String(product.id)
      )
    ) {
      setMessage("This product is already selected.");
      return;
    }

    if (
      compareProducts.length > 0 &&
      compareProducts[0].category !== product.category
    ) {
      setMessage("Please select products from the same category.");
      return;
    }

    addCompareProduct(product);
    setCategory(product.category);
    setSelectedId("");
    setMessage("");
  }

  function handleRemove(id) {
    removeCompareProduct(id);

    if (compareProducts.length <= 1) {
      setCategory("");
    }

    setMessage("");
  }

  return (
    <main className="compare-page">
      <section className="compare-hero">
        <span className="compare-eyebrow">VISIONFORGE COMPARISON</span>
        <h1>
          Compare <span>Products</span>
        </h1>
        <p>
          Choose products from the same category and compare them
          side by side.
        </p>
      </section>

      <section className="compare-content">
        <div className="compare-toolbar">
          <div>
            <h2>Select Products</h2>
            <p>
              {compareProducts.length} of 3 products selected
            </p>
          </div>

          {compareProducts.length > 0 && (
            <button
              className="compare-clear"
              type="button"
              onClick={() => {
                clearCompare();
                setCategory("");
                setSelectedId("");
                setMessage("");
              }}
            >
              Clear All
            </button>
          )}
        </div>

        <section className="compare-selector">
          <div className="compare-selector-field">
            <label htmlFor="compare-category">1. Select category</label>
            <select
              id="compare-category"
              value={category}
              onChange={(event) =>
                handleCategoryChange(event.target.value)
              }
            >
              <option value="">Choose a category</option>
              {categories.map((item) => (
                <option key={item} value={item}>
                  {item}
                </option>
              ))}
            </select>
          </div>

          <div className="compare-selector-field">
            <label htmlFor="compare-product">2. Select product</label>
            <select
              id="compare-product"
              value={selectedId}
              onChange={(event) => setSelectedId(event.target.value)}
              disabled={!category || availableProducts.length === 0}
            >
              <option value="">
                {!category
                  ? "Choose a category first"
                  : availableProducts.length === 0
                    ? "No more products available"
                    : "Choose a product"}
              </option>

              {availableProducts.map((product) => (
                <option key={product.id} value={product.id}>
                  {product.name} — {formatPrice(product.price)}
                </option>
              ))}
            </select>
          </div>

          <button
            type="button"
            className="compare-add-btn"
            onClick={handleAddProduct}
            disabled={
              !selectedId ||
              compareProducts.length >= 3
            }
          >
            + Add Product
          </button>

          {message && (
            <p className="compare-message" role="status">
              {message}
            </p>
          )}
        </section>

        {compareProducts.length === 0 ? (
          <div className="compare-empty">
            <div className="compare-empty-icon">⇄</div>
            <h2>Ready to compare?</h2>
            <p>
              Select a category, choose a product, and add at least
              two products to start comparing.
            </p>
            <Link to="/products" className="compare-primary-btn">
              Browse All Products
            </Link>
          </div>
        ) : (
          <>
            <div
              className="compare-product-grid"
              style={{
                gridTemplateColumns: `repeat(${compareProducts.length}, minmax(0, 1fr))`,
              }}
            >
              {compareProducts.map((product) => (
                <article
                  className="compare-product-card"
                  key={product.id}
                >
                  <button
                    type="button"
                    className="compare-remove"
                    onClick={() => handleRemove(product.id)}
                    aria-label={`Remove ${product.name}`}
                    title="Remove product"
                  >
                    ×
                  </button>

                  <div className="compare-product-image">
                    <img
                      src={product.image}
                      alt={product.name}
                      onError={(event) => {
                        event.currentTarget.onerror = null;
                        event.currentTarget.src = getProductPlaceholder(product.category);
                      }}
                    />
                  </div>

                  <span className="compare-category">
                    {product.category}
                  </span>
                  <h3>{product.name}</h3>
                  <strong className="compare-price">
                    {formatPrice(product.price)}
                  </strong>

                  <Link
                    to={`/products?category=${encodeURIComponent(product.category)}`}
                    className="compare-view-btn"
                  >
                    Browse Category
                  </Link>
                </article>
              ))}
            </div>

            <section className="compare-specs-section">
              <div className="compare-specs-heading">
                <span>PRODUCT DETAILS</span>
                <h2>Side-by-Side Comparison</h2>
              </div>

              <div className="compare-table-wrapper">
                <table className="compare-table">
                  <thead>
                    <tr>
                      <th>Specification</th>
                      {compareProducts.map((product) => (
                        <th key={product.id}>{product.name}</th>
                      ))}
                    </tr>
                  </thead>

                  <tbody>
                    <tr>
                      <td>Category</td>
                      {compareProducts.map((product) => (
                        <td key={product.id}>{product.category}</td>
                      ))}
                    </tr>

                    <tr>
                      <td>Price</td>
                      {compareProducts.map((product) => (
                        <td
                          className="compare-table-price"
                          key={product.id}
                        >
                          {formatPrice(product.price)}
                        </td>
                      ))}
                    </tr>

                    {specifications.map((spec) => (
                      <tr key={spec}>
                        <td>{spec}</td>
                        {compareProducts.map((product) => (
                          <td key={product.id}>
                            {spec === "Brand"
                              ? getBrand(product)
                              : "Not specified"}
                          </td>
                        ))}
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </section>
          </>
        )}
      </section>
    </main>
  );
}
