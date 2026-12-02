import { useState } from "react";
import { Navigate, useNavigate } from "react-router-dom";
import { Container, Row, Col, Card, Form, Button, Spinner } from "react-bootstrap";
import toast from "react-hot-toast";
import { useAuth } from "../contexts/AuthContext";
import { useCart } from "../contexts/CartContext";
import { formatPrice } from "../utils/format";
import { placeOrder } from "../services/orderService";

const paymentOptions = [
  { value: "COD", label: "💵 Cash on Delivery" },
  { value: "UPI", label: "📱 UPI" },
  { value: "Card", label: "💳 Credit / Debit Card" },
];

const Checkout = () => {
  const { user } = useAuth();
  const { cartItems, subtotal, shipping, total, clearCart } = useCart();
  const navigate = useNavigate();
  const [placed, setPlaced] = useState(false); // stops the "empty cart" redirect after a successful order
  const [placing, setPlacing] = useState(false); // true while we wait for the API

  const [form, setForm] = useState({
    name: user.name,
    phone: user.phone || "",
    address: user.address || "",
    city: user.city || "",
    pincode: user.pincode || "",
    payment: "COD",
  });

  // Nothing to buy? Go back to the cart.
  if (cartItems.length === 0 && !placed) return <Navigate to="/cart" replace />;

  const handleChange = (e) => setForm({ ...form, [e.target.name]: e.target.value });

  const handleSubmit = async (e) => {
    e.preventDefault();
    setPlacing(true);

    try {
      await placeOrder({
        user,
        items: cartItems,
        total,
        payment: form.payment,
        shipTo: `${form.name}, ${form.address}, ${form.city} - ${form.pincode}`,
      });

      setPlaced(true);
      try {
        await clearCart(); // delete the cart on the API too
      } catch {
        // the order is already placed, so a cart that is not cleared is not a problem
      }
      toast.success("Order placed successfully! 🎉");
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
                      pattern="[0-9+\-\s()]{7,20}"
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
                {cartItems.map((item) => (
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
                  <span>{formatPrice(subtotal)}</span>
                </div>
                <div className="d-flex justify-content-between mb-1">
                  <span className="text-muted">Shipping</span>
                  <span>{shipping === 0 ? "FREE" : formatPrice(shipping)}</span>
                </div>
                <hr />
                <div className="d-flex justify-content-between fw-bold fs-5 mb-3">
                  <span>Total</span>
                  <span>{formatPrice(total)}</span>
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

export default Checkout;
