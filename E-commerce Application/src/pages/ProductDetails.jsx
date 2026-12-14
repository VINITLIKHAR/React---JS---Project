import { useEffect, useState } from "react";
import { Link, useParams } from "react-router-dom";
import { useDispatch, useSelector } from "react-redux";
import { useCart } from "../contexts/CartContext";
import WishlistButton from "../components/WishlistButton";
import { BsCartPlus, BsDash, BsImage, BsPlus } from "react-icons/bs";
import {
  fetchProductDetail,
  fetchRelatedProducts,
} from "../redux/productSlice";
import { formatPrice, getDiscountPercent } from "../utils/formatters";
import ProductCard from "../components/ProductCard";

/* ---------- Quantity selector (controlled by the parent) ---------- */

const QuantitySelector = ({ value, min = 1, max, onChange, disabled = false }) => {
  return (
    <div className="input-group quantity-selector">
      <button
        type="button"
        className="btn btn-outline-secondary"
        aria-label="Decrease quantity"
        disabled={disabled || value <= min}
        onClick={() => onChange(value - 1)}
      >
        <BsDash />
      </button>

      <input
        type="text"
        className="form-control text-center"
        aria-label="Quantity"
        value={value}
        readOnly
      />

      <button
        type="button"
        className="btn btn-outline-secondary"
        aria-label="Increase quantity"
        disabled={disabled || value >= max}
        onClick={() => onChange(value + 1)}
      >
        <BsPlus />
      </button>
    </div>
  );
};

/* ---------- Image gallery ---------- */

const ProductGallery = ({ images, name }) => {
  const [selectedIndex, setSelectedIndex] = useState(0);

  if (images.length === 0) {
    return (
      <div className="gallery-main d-flex align-items-center justify-content-center bg-light text-secondary fs-1 rounded">
        <BsImage />
      </div>
    );
  }

  const selected = images[selectedIndex] ?? images[0];

  return (
    <div>
      <div className="bg-white rounded shadow-sm p-2 mb-2">
        <img src={selected.image} alt={name} className="gallery-main w-100" />
      </div>

      {images.length > 1 && (
        <div className="d-flex gap-2 flex-wrap">
          {images.map((img, index) => (
            <button
              key={img.id ?? "main"}
              type="button"
              className={`gallery-thumb-btn ${index === selectedIndex ? "active" : ""}`}
              aria-label={`Show image ${index + 1}`}
              onClick={() => setSelectedIndex(index)}
            >
              <img src={img.image} alt="" className="gallery-thumb" />
            </button>
          ))}
        </div>
      )}
    </div>
  );
};

/* ---------- Product information (price, stock, quantity, description) ---------- */

const ProductInfo = ({ product }) => {
  const [quantity, setQuantity] = useState(1);
  const { addItem, updating } = useCart();
  const discount = getDiscountPercent(product.price, product.mrp);
  const savings = product.mrp - product.price;
  const stock = product.stock_quantity;
  const isOutOfStock = !product.in_stock;
  const isLowStock = !isOutOfStock && stock <= 5;

  let stockMessage = <span className="text-success fw-semibold">In stock</span>;
  if (isOutOfStock) {
    stockMessage = <span className="badge bg-secondary">Out of stock</span>;
  } else if (isLowStock) {
    stockMessage = <span className="text-danger fw-semibold">Only {stock} left</span>;
  }

  const details = [
    {
      label: "Category",
      value: product.category_name && (
        <Link to={`/products?category_id=${product.category_id}`}>
          {product.category_name}
        </Link>
      ),
    },
    { label: "SKU", value: product.sku },
    { label: "Color", value: product.color },
  ].filter((row) => row.value);

  const handleAddToCart = () => addItem(product.id, quantity);

  return (
    <>
      <div className="row g-4">
        <div className="col-12 col-md-6">
          <ProductGallery images={product.images ?? []} name={product.name} />
        </div>

        <div className="col-12 col-md-6">
          <h2 className="h3">{product.name}</h2>

          <div className="d-flex align-items-center flex-wrap gap-2 mt-3 mb-1">
            <span className="fs-3 fw-bold">{formatPrice(product.price)}</span>
            {discount > 0 && (
              <>
                <span className="text-muted text-decoration-line-through">
                  {formatPrice(product.mrp)}
                </span>
                <span className="badge bg-danger">{discount}% OFF</span>
              </>
            )}
          </div>

          {discount > 0 && (
            <p className="text-success mb-2">You save {formatPrice(savings)}</p>
          )}

          <p className="mb-3">{stockMessage}</p>

          {!isOutOfStock && (
            <div className="mb-3">
              <span className="form-label d-block">Quantity</span>
              <QuantitySelector
                value={quantity}
                min={1}
                max={stock}
                onChange={setQuantity}
              />
            </div>
          )}

          <div className="d-grid d-sm-flex gap-2 mb-4">
            <button
              type="button"
              className="btn btn-primary btn-lg"
              disabled={isOutOfStock || updating}
              onClick={handleAddToCart}
            >
              <BsCartPlus className="me-2" />
              Add to cart
            </button>
            <WishlistButton product={product} withLabel />
          </div>

          {details.length > 0 && (
            <table className="table table-sm mb-0">
              <tbody>
                {details.map((row) => (
                  <tr key={row.label}>
                    <th scope="row" className="w-25 text-muted fw-normal">
                      {row.label}
                    </th>
                    <td>{row.value}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          )}
        </div>
      </div>

      {product.description && (
        <div className="card border-0 shadow-sm mt-4">
          <div className="card-body">
            <h5 className="card-title">Description</h5>
            <p className="product-description mb-0">{product.description}</p>
          </div>
        </div>
      )}
    </>
  );
};

/* ---------- The page ---------- */

const ProductDetails = () => {
  const { id } = useParams();
  const dispatch = useDispatch();
  const {
    detail: item,
    detailStatus: status,
    detailError: error,
    requestedId,
    related,
    relatedCategoryId,
  } = useSelector((state) => state.products);
  const isValidId = /^\d+$/.test(id ?? "");

  useEffect(() => {
    if (!isValidId) return;

    const promise = dispatch(fetchProductDetail(id));
    window.scrollTo({ top: 0 });

    return () => promise.abort();
  }, [dispatch, id, isValidId]);

  const categoryId = item?.category_id;

  useEffect(() => {
    if (!categoryId) return;

    const promise = dispatch(fetchRelatedProducts(categoryId));

    return () => promise.abort();
  }, [dispatch, categoryId]);

  if (!isValidId) {
    return (
      <div className="container py-5">
        <div className="alert alert-warning">
          <p className="mb-3">This product link is not valid.</p>
          <Link to="/products" className="btn btn-sm btn-primary">
            Back to products
          </Link>
        </div>
      </div>
    );
  }

  const isLoading =
    status === "idle" || status === "loading" || requestedId !== id;

  if (isLoading) {
    return (
      <div className="d-flex justify-content-center py-5">
        <div className="spinner-border text-primary" role="status" />
      </div>
    );
  }

  if (status === "failed" || !item) {
    return (
      <div className="container py-5">
        <div className="alert alert-danger">
          <p className="mb-3">{error || "Product not found."}</p>
          <button
            className="btn btn-sm btn-outline-danger me-2"
            onClick={() => dispatch(fetchProductDetail(id))}
          >
            Retry
          </button>
          <Link to="/products" className="btn btn-sm btn-primary">
            Back to products
          </Link>
        </div>
      </div>
    );
  }

  const relatedProducts =
    relatedCategoryId === item.category_id
      ? related.filter((product) => product.id !== item.id).slice(0, 4)
      : [];

  return (
    <div className="container py-4">
      <nav aria-label="breadcrumb">
        <ol className="breadcrumb">
          <li className="breadcrumb-item">
            <Link to="/">Home</Link>
          </li>
          {item.category_name && (
            <li className="breadcrumb-item">
              <Link to={`/products?category_id=${item.category_id}`}>
                {item.category_name}
              </Link>
            </li>
          )}
          <li className="breadcrumb-item active" aria-current="page">
            {item.name}
          </li>
        </ol>
      </nav>

      <ProductInfo key={item.id} product={item} />

      {relatedProducts.length > 0 && (
        <section className="mt-5">
          <h4 className="mb-3">Related products</h4>
          <div className="row g-3">
            {relatedProducts.map((product) => (
              <div className="col-6 col-lg-3" key={product.id}>
                <ProductCard product={product} />
              </div>
            ))}
          </div>
        </section>
      )}
    </div>
  );
};

export default ProductDetails;