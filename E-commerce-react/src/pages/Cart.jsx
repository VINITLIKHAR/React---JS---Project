import { Link } from "react-router-dom";
import { Container, Row, Col, Card, Button } from "react-bootstrap";
import { FiTrash2 } from "react-icons/fi";
import toast from "react-hot-toast";
import { useAuth } from "../contexts/AuthContext";
import { useCart } from "../contexts/CartContext";
import { formatPrice } from "../utils/format";

const Cart = () => {
  const { user } = useAuth();
  const { cartItems, busy, subtotal, shipping, total, updateQty, removeFromCart, clearCart } = useCart();

  // Every button runs its API call here. If it fails, the user sees why.
  const run = async (action, message) => {
    try {
      await action();
      if (message) toast(message, { icon: "🗑️" });
    } catch (err) {
      toast.error(err.message);
    }
  };

  // Not logged in
  if (!user) {
    return (
      <Container className="py-5 text-center">
        <div style={{ fontSize: "4.5rem" }}>🔐</div>
        <h3>Login to see your cart</h3>
        <p className="text-muted">Your cart is saved in your account.</p>
        <Button as={Link} to="/login" state={{ from: "/cart" }} variant="primary" size="lg">Login</Button>
      </Container>
    );
  }

  // Empty cart
  if (cartItems.length === 0) {
    return (
      <Container className="py-5 text-center">
        <div style={{ fontSize: "4.5rem" }}>🛒</div>
        <h3>Your cart is empty</h3>
        <p className="text-muted">Looks like you haven't added anything yet.</p>
        <Button as={Link} to="/products" variant="primary" size="lg">Start Shopping</Button>
      </Container>
    );
  }

  return (
    <Container className="py-3 py-md-4">
      <div className="d-flex justify-content-between align-items-center flex-wrap gap-2 mb-3 mb-md-4">
        <h1 className="section-title h2 mb-0">Shopping Cart</h1>
        <Button variant="outline-danger" size="sm" disabled={busy} onClick={() => run(clearCart, "Cart cleared")}>
          Clear cart
        </Button>
      </div>

      <Row className="g-3 g-lg-4">
        {/* Left: items */}
        <Col xs={12} lg={8}>
          <div className={`d-flex flex-column gap-3 ${busy ? "opacity-50" : ""}`}>
            {cartItems.map((item) => (
              <Card key={item.id} className="border-0 shadow-sm">
                <Card.Body className="p-3">
                  <div className="d-flex gap-3 align-items-start align-items-sm-center">
                    <div className="cart-thumb"><img src={item.image} alt={item.name} /></div>

                    <div className="flex-grow-1 min-w-0">
                      <div className="d-flex flex-column flex-sm-row align-items-sm-center gap-2 gap-sm-3">
                        <div className="flex-grow-1 min-w-0">
                          <div className="d-flex justify-content-between align-items-start gap-2">
                            <Link to={`/products/${item.id}`} className="product-name text-break">{item.name}</Link>
                            <Button
                              variant="link"
                              className="text-danger p-1 d-sm-none flex-shrink-0"
                              aria-label="Remove item"
                              disabled={busy}
                              onClick={() => run(() => removeFromCart(item.id), "Item removed")}
                            >
                              <FiTrash2 size={18} />
                            </Button>
                          </div>
                          <div className="text-muted small">{formatPrice(item.price)} each</div>
                        </div>

                        <div className="d-flex align-items-center justify-content-between justify-content-sm-end gap-2 gap-sm-3 mt-1 mt-sm-0">
                          <div className="btn-group qty-group">
                            <Button
                              variant="outline-secondary"
                              disabled={busy || item.qty <= 1}
                              onClick={() => run(() => updateQty(item.id, item.qty - 1))}
                              aria-label="Decrease quantity"
                            >
                              −
                            </Button>
                            <Button variant="light" disabled className="px-3 text-dark">{item.qty}</Button>
                            <Button
                              variant="outline-secondary"
                              disabled={busy}
                              onClick={() => run(() => updateQty(item.id, item.qty + 1))}
                              aria-label="Increase quantity"
                            >
                              +
                            </Button>
                          </div>

                          <div className="fw-bold text-end" style={{ minWidth: 76 }}>
                            {formatPrice(item.price * item.qty)}
                          </div>

                          <Button
                            variant="link"
                            className="text-danger p-1 d-none d-sm-inline-flex"
                            aria-label="Remove item"
                            disabled={busy}
                            onClick={() => run(() => removeFromCart(item.id), "Item removed")}
                          >
                            <FiTrash2 size={20} />
                          </Button>
                        </div>
                      </div>
                    </div>
                  </div>
                </Card.Body>
              </Card>
            ))}
          </div>
        </Col>

        {/* Right: summary */}
        <Col xs={12} lg={4}>
          <Card className="border-0 shadow-sm summary-sticky">
            <Card.Body className="p-3 p-sm-4">
              <h5 className="fw-bold mb-3">Order Summary</h5>
              <div className="d-flex justify-content-between mb-2">
                <span className="text-muted">Subtotal</span>
                <span>{formatPrice(subtotal)}</span>
              </div>
              <div className="d-flex justify-content-between mb-2">
                <span className="text-muted">Shipping</span>
                <span className={shipping === 0 ? "text-success" : ""}>
                  {shipping === 0 ? "FREE" : formatPrice(shipping)}
                </span>
              </div>
              {shipping > 0 && (
                <small className="text-muted d-block">Add {formatPrice(999 - subtotal)} more for free delivery</small>
              )}
              <hr />
              <div className="d-flex justify-content-between fw-bold fs-5 mb-3">
                <span>Total</span>
                <span>{formatPrice(total)}</span>
              </div>
              <Button as={Link} to="/checkout" variant="primary" size="lg" className="w-100" disabled={busy}>
                Proceed to Checkout
              </Button>
              <Button as={Link} to="/products" variant="link" className="w-100 mt-2 text-decoration-none">
                Continue shopping
              </Button>
            </Card.Body>
          </Card>
        </Col>
      </Row>
    </Container>
  );
};

export default Cart;
