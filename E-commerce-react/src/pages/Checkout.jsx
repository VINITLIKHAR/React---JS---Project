import { useState } from "react";
import { Navigate, useNavigate } from "react-router-dom";
import { Container, Row, Col, Card, Form, Button, Spinner } from "react-bootstrap";
import toast from "react-hot-toast";
import Loader from "../components/Loader";
import ErrorMessage from "../components/ErrorMessage";
import useFetch from "../hooks/useFetch";
import { useAuth } from "../contexts/AuthContext";
import { useCart } from "../contexts/CartContext";
import { formatPrice } from "../utils/format";
import { getCheckoutDetails, placeOrder } from "../services/checkoutService";

const paymentOptions = [
  { value: "COD", label: "💵 Cash on Delivery" },
  { value: "UPI", label: "📱 UPI" },
  { value: "Card", label: "💳 Credit / Debit Card" },
];

const CheckoutForm = ({ user, delivery, summary, clearCart, onPlaced }) => {
  const navigate = useNavigate();
  const [placing, setPlacing] = useState(false);

  const [form, setForm] = useState({
    name: delivery.name,
    phone: delivery.phone,
    address: delivery.address,
    city: delivery.city,
    pincode: delivery.pincode,
    payment: "COD",
  });

  const handleChange = (e) => setForm({ ...form, [e.target.name]: e.target.value });

  const handleSubmit = async (e) => {
    e.preventDefault();
    setPlacing(true);

    try {
      const order = await placeOrder({
        user,
        items: summary.items,
        payment: form.payment,
        delivery: {
          name: form.name,
          phone: form.phone,
          address: form.address,
          city: form.city,
          pincode: form.pincode,
        },
      });

      onPlaced();
      try {
        await clearCart();
      } catch {
        // the order is already placed, so a cart that is not cleared is not a problem
      }
      toast.success(`Order ${order.id} placed successfully! 🎉`);
      navigate("/orders");
    } catch (err) {
      toast.error(err.message);
      setPlacing(false);
    }
  };

  return (
    <Container className="py-3 py-md-4">
      <h1 className="section-title h2 mb-3 mb-md-4">Checkout</h1>

      <Form onSubmit={handleSubmit}>
        <Row className="g-3 g-lg-4">
          {/* Left: delivery + payment */}
          <Col xs={12} lg={7}>
            <Card className="border-0 shadow-sm mb-3 mb-md-4">
              <Card.Body className="p-3 p-sm-4">
                <h5 className="fw-bold mb-3">Delivery Details</h5>
                <Row className="g-3">
                  <Col xs={12} md={6}>
                    <Form.Label>Full name</Form.Label>
                    <Form.Control name="name" value={form.name} onChange={handleChange} required />
                  </Col>
                  <Col xs={12} md={6}>
                    <Form.Label>Phone</Form.Label>
                    <Form.Control
                      name="phone"
                      type="tel"
                      pattern="[0-9+\-\s\(\)]{7,20}"
                      title="Enter a valid phone number"
                      placeholder="+91 98765 43210"
                      value={form.phone}
                      onChange={handleChange}
                      required
                    />
                  </Col>
                  <Col xs={12}>
                    <Form.Label>Address</Form.Label>
                    <Form.Control
                      as="textarea"
                      rows={2}
                      name="address"
                      placeholder="House no, street, area"
                      value={form.address}
                      onChange={handleChange}
                      required
                    />
                  </Col>
                  <Col xs={12} sm={7}>
                    <Form.Label>City</Form.Label>
                    <Form.Control name="city" value={form.city} onChange={handleChange} required />
                  </Col>
                  <Col xs={12} sm={5}>
                    <Form.Label>Postal code</Form.Label>
                    <Form.Control
                      name="pincode"
                      pattern="[A-Za-z0-9\- ]{4,10}"
                      title="Enter a valid postal code"
                      value={form.pincode}
                      onChange={handleChange}
                      required
                    />
                  </Col>
                </Row>
              </Card.Body>
            </Card>

            <Card className="border-0 shadow-sm">
              <Card.Body className="p-3 p-sm-4">
                <h5 className="fw-bold mb-3">Payment Method</h5>
                {paymentOptions.map((opt) => (
                  <Form.Check
                    key={opt.value}
                    type="radio"
                    id={`pay-${opt.value}`}
                    name="payment"
                    value={opt.value}
                    label={opt.label}
                    checked={form.payment === opt.value}
                    onChange={handleChange}
                    className="payment-option border rounded-3 p-3 ps-5 mb-2"
                  />
                ))}
              </Card.Body>
            </Card>
          </Col>

          {/* Right: order summary */}
          <Col xs={12} lg={5}>
            <Card className="border-0 shadow-sm summary-sticky">
              <Card.Body className="p-3 p-sm-4">
                <h5 className="fw-bold mb-3">Your Order</h5>
                {summary.items.map((item) => (
                  <div key={item.id} className="d-flex justify-content-between align-items-center gap-2 small mb-2">
                    <div className="d-flex align-items-center min-w-0">
                      <img className="mini-thumb" src={item.image} alt="" />
                      <span className="text-truncate">{item.name} <span className="text-muted">× {item.qty}</span></span>
                    </div>
                    <span className="fw-semibold flex-shrink-0">{formatPrice(item.price * item.qty)}</span>
                  </div>
                ))}
                <hr />
                <div className="d-flex justify-content-between mb-1">
                  <span className="text-muted">Subtotal</span>
                  <span>{formatPrice(summary.subtotal)}</span>
                </div>
                <div className="d-flex justify-content-between mb-1">
                  <span className="text-muted">Shipping</span>
                  <span>{summary.shipping === 0 ? "FREE" : formatPrice(summary.shipping)}</span>
                </div>
                <hr />
                <div className="d-flex justify-content-between fw-bold fs-5 mb-3">
                  <span>Total</span>
                  <span>{formatPrice(summary.total)}</span>
                </div>
                <Button type="submit" variant="primary" size="lg" className="w-100" disabled={placing}>
                  {placing ? <Spinner size="sm" /> : "Place Order"}
                </Button>
              </Card.Body>
            </Card>
          </Col>
        </Row>
      </Form>
    </Container>
  );
};

const CheckoutSession = ({ user, cartItems, clearCart, onPlaced }) => {
  const cartKey = cartItems.map((i) => `${i.id}:${i.qty}`).join(",");
  const { data, loading, error, reload } = useFetch(
    () => getCheckoutDetails(user, cartItems),
    [user.id, cartKey]
  );

  if (loading) {
    return (
      <Container className="py-5">
        <Loader text="Loading checkout details..." />
      </Container>
    );
  }

  if (error) {
    return (
      <Container className="py-5">
        <ErrorMessage message={error} onRetry={reload} />
      </Container>
    );
  }

  return (
    <CheckoutForm
      key={`${user.id}-${cartKey}`}
      user={user}
      delivery={data.delivery}
      summary={data.summary}
      clearCart={clearCart}
      onPlaced={onPlaced}
    />
  );
};

const Checkout = () => {
  const { user } = useAuth();
  const { cartItems, clearCart } = useCart();
  const [placed, setPlaced] = useState(false); // stops the "empty cart" redirect after a successful order

  if (cartItems.length === 0 && !placed) return <Navigate to="/cart" replace />;

  if (placed) {
    return (
      <Container className="py-5">
        <Loader text="Redirecting to your orders..." />
      </Container>
    );
  }

  return (
    <CheckoutSession
      user={user}
      cartItems={cartItems}
      clearCart={clearCart}
      onPlaced={() => setPlaced(true)}
    />
  );
};

export default Checkout;
