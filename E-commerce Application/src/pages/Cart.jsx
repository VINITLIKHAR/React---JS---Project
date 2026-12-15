import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { Modal } from "react-bootstrap";
import { BsBoxSeam, BsCart3, BsDash, BsPlus, BsTrash } from "react-icons/bs";
import { useCart } from "../contexts/CartContext";
import { formatPrice } from "../utils/formatters";

/* ---------- Small pieces used only on this page ---------- */

const QuantityControl = ({ value, max, disabled, onChange }) => (
  <div className="input-group input-group-sm quantity-selector">
    <button
      type="button"
      className="btn btn-outline-secondary"
      aria-label="Decrease quantity"
      disabled={disabled || value <= 1}
      onClick={() => navigate("/checkout")}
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

const CartItemRow = ({ item, disabled, onQuantityChange, onRemove }) => (
  <div className="card border-0 shadow-sm mb-3">
    <div className="card-body">
      <div className="row g-3 align-items-center">
        <div className="col-4 col-md-2">
          <Link to={`/products/${item.product_id}`}>
            {item.image ? (
              <img src={item.image} alt={item.name} className="cart-img w-100 rounded" />
            ) : (
              <div className="cart-img d-flex align-items-center justify-content-center bg-light text-secondary fs-3 rounded">
                <BsBoxSeam />
              </div>
            )}
          </Link>
        </div>

        <div className="col-8 col-md-4">
          <Link
            to={`/products/${item.product_id}`}
            className="text-decoration-none text-reset fw-semibold"
          >
            {item.name}
          </Link>
          {item.category_name && (
            <div className="small text-muted">{item.category_name}</div>
          )}
          <div className="mt-1">
            <span>{formatPrice(item.price)}</span>
            {item.mrp > item.price && (
              <small className="text-muted text-decoration-line-through ms-2">
                {formatPrice(item.mrp)}
              </small>
            )}
          </div>
          {!item.is_available && (
            <span className="badge bg-danger mt-1">Unavailable</span>
          )}
        </div>

        <div className="col-6 col-md-3">
          <QuantityControl
            value={item.quantity}
            max={item.stock_quantity}
            disabled={disabled}
            onChange={onQuantityChange}
          />
          {item.quantity >= item.stock_quantity && item.stock_quantity > 0 && (
            <div className="small text-muted mt-1">Max stock reached</div>
          )}
        </div>

        <div className="col-6 col-md-3 text-end">
          <div className="fw-bold">{formatPrice(item.line_total)}</div>
          {item.gst_percent > 0 && (
            <div className="small text-muted">+ GST {item.gst_percent}%</div>
          )}
          <button
            type="button"
            className="btn btn-link btn-sm text-danger p-0 mt-1"
            disabled={disabled}
            onClick={onRemove}
          >
            <BsTrash className="me-1" />
            Remove
          </button>
        </div>
      </div>
    </div>
  </div>
);

const SummaryRow = ({ label, value, className = "" }) => (
  <div className={`d-flex justify-content-between mb-2 ${className}`}>
    <span>{label}</span>
    <span>{value}</span>
  </div>
);

/* ---------- The page ---------- */

const Cart = () => {
  const { cart, status, error, updating, refreshCart, updateQuantity, removeItem, emptyCart } =
    useCart();
  const [showClearModal, setShowClearModal] = useState(false);
  const navigate = useNavigate();
  const isLoading = status === "idle" || status === "loading";
  const hasUnavailable = cart.items.some((item) => !item.is_available);

  const handleClear = async () => {
    setShowClearModal(false);
    await emptyCart();
  };

  if (isLoading) {
    return (
      <div className="d-flex justify-content-center py-5">
        <div className="spinner-border text-primary" role="status" />
      </div>
    );
  }

  if (status === "failed") {
    return (
      <div className="container py-5">
        <div className="alert alert-danger d-flex justify-content-between align-items-center">
          <span>{error}</span>
          <button className="btn btn-sm btn-outline-danger" onClick={refreshCart}>
            Retry
          </button>
        </div>
      </div>
    );
  }

  if (cart.items.length === 0) {
    return (
      <div className="container py-5 text-center">
        <BsCart3 className="display-1 text-secondary mb-3" />
        <h4>Your cart is empty</h4>
        <p className="text-muted">Looks like you haven't added anything yet.</p>
        <Link to="/products" className="btn btn-primary">
          Start shopping
        </Link>
      </div>
    );
  }

  return (
    <div className="container py-4">
      <div className="d-flex justify-content-between align-items-center mb-3">
        <h3 className="mb-0">
          My Cart <small className="text-muted fs-6">({cart.total_quantity} items)</small>
        </h3>
        <button
          type="button"
          className="btn btn-outline-danger btn-sm"
          disabled={updating}
          onClick={() => setShowClearModal(true)}
        >
          Clear cart
        </button>
      </div>

      <div className="row g-4">
        <div className="col-12 col-lg-8">
          {cart.items.map((item) => (
            <CartItemRow
              key={item.cart_id}
              item={item}
              disabled={updating}
              onQuantityChange={(newQuantity) => updateQuantity(item.cart_id, newQuantity)}
              onRemove={() => removeItem(item.cart_id)}
            />
          ))}
        </div>

        <div className="col-12 col-lg-4">
          <div className="card border-0 shadow-sm cart-summary">
            <div className="card-body">
              <h5 className="card-title mb-3">Order summary</h5>

              <SummaryRow label={`Items (${cart.total_quantity})`} value="" />
              <SummaryRow label="Subtotal" value={formatPrice(cart.subtotal)} />
              <SummaryRow label="GST" value={formatPrice(cart.total_gst)} />
              <SummaryRow
                label="Shipping"
                value={<span className="text-muted">At checkout</span>}
              />

              <hr />

              <SummaryRow
                label="Total"
                value={formatPrice(cart.grand_total)}
                className="fw-bold fs-5"
              />

              {cart.discount > 0 && (
                <div className="alert alert-success py-2 small">
                  You are saving {formatPrice(cart.discount)} on MRP
                </div>
              )}

              {hasUnavailable && (
                <div className="alert alert-warning py-2 small">
                  Some items are unavailable. Remove them to continue.
                </div>
              )}

              <div className="d-grid">
                <button
                  type="button"
                  className="btn btn-primary btn-lg"
                  disabled={hasUnavailable || updating}
                  onClick={() => ("Checkout is built in Step 8")}
                >
                  Proceed to checkout
                </button>
              </div>

              <Link to="/products" className="btn btn-link w-100 mt-2">
                Continue shopping
              </Link>
            </div>
          </div>
        </div>
      </div>

      <Modal show={showClearModal} onHide={() => setShowClearModal(false)} centered>
        <Modal.Header closeButton>
          <Modal.Title>Clear cart?</Modal.Title>
        </Modal.Header>
        <Modal.Body>
          All {cart.total_quantity} items will be removed from your cart.
        </Modal.Body>
        <Modal.Footer>
          <button
            type="button"
            className="btn btn-secondary"
            onClick={() => setShowClearModal(false)}
          >
            Cancel
          </button>
          <button type="button" className="btn btn-danger" onClick={handleClear}>
            Yes, clear cart
          </button>
        </Modal.Footer>
      </Modal>
    </div>
  );
};

export default Cart;