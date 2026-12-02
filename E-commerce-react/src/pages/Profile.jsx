import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { Container, Row, Col, Card, Form, Button, Spinner } from "react-bootstrap";
import toast from "react-hot-toast";
import { useAuth } from "../contexts/AuthContext";
import useFetch from "../hooks/useFetch";
import { getMyOrders } from "../services/orderService";

const Profile = () => {
  const { user, updateProfile, logout } = useAuth();
  const navigate = useNavigate();
  const [form, setForm] = useState({
    name: user.name,
    phone: user.phone || "",
    address: user.address || "",
    city: user.city || "",
    pincode: user.pincode || "",
  });
  const [saving, setSaving] = useState(false);
  const orders = useFetch(() => getMyOrders(user), [user.id]);
  const handleChange = (e) => setForm({ ...form, [e.target.name]: e.target.value });

  const handleSubmit = async (e) => {
    e.preventDefault();
    setSaving(true);
    try {
      await updateProfile(form);
      toast.success("Profile updated ✅");
    } catch (err) {
      toast.error(err.message);
    } finally {
      setSaving(false);
    }
  };

  const handleLogout = () => {
    logout();
    toast("Logged out. See you soon!", { icon: "👋" });
    navigate("/");
  };

  return (
    <Container className="py-3 py-md-4">
      <h1 className="section-title h2 mb-3 mb-md-4">My Profile</h1>

      <Row className="g-3 g-md-4">
        {/* Left: summary card */}
        <Col xs={12} md={4}>
          <Card className="border-0 shadow-sm text-center">
            <Card.Body className="p-3 p-sm-4">
              <div className="avatar mx-auto mb-3">
                {user.image ? <img src={user.image} alt={user.name} /> : user.name.charAt(0).toUpperCase()}
              </div>
              <h5 className="fw-bold mb-0 text-break">{user.name}</h5>
              <p className="text-muted small mb-1 text-break">@{user.username}</p>
              <p className="text-muted small text-break">{user.email}</p>

              <div className="bg-light rounded-3 p-3 mb-3">
                <div className="fs-3 fw-bold text-brand">{orders.data ? orders.data.length : "–"}</div>
                <small className="text-muted">Total orders</small>
              </div>

              <div className="d-grid gap-2">
                <Button as={Link} to="/orders" variant="outline-primary">View My Orders</Button>
                <Button variant="outline-danger" onClick={handleLogout}>Logout</Button>
              </div>
            </Card.Body>
          </Card>
        </Col>

        {/* Right: edit form */}
        <Col xs={12} md={8}>
          <Card className="border-0 shadow-sm">
            <Card.Body className="p-3 p-sm-4">
              <h5 className="fw-bold mb-3">Personal Information</h5>
              <Form onSubmit={handleSubmit}>
                <Row className="g-3">
                  <Col xs={12} md={6}>
                    <Form.Label>Full name</Form.Label>
                    <Form.Control name="name" value={form.name} onChange={handleChange} required />
                  </Col>
                  <Col xs={12} md={6}>
                    <Form.Label>Phone</Form.Label>
                    <Form.Control name="phone" type="tel" placeholder="+91 98765 43210" value={form.phone} onChange={handleChange} />
                  </Col>
                  <Col xs={12}>
                    <Form.Label>Email</Form.Label>
                    <Form.Control value={user.email} disabled />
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
                    />
                  </Col>
                  <Col xs={12} sm={7}>
                    <Form.Label>City</Form.Label>
                    <Form.Control name="city" value={form.city} onChange={handleChange} />
                  </Col>
                  <Col xs={12} sm={5}>
                    <Form.Label>Postal code</Form.Label>
                    <Form.Control name="pincode" value={form.pincode} onChange={handleChange} />
                  </Col>
                </Row>
                <div className="d-grid d-sm-block mt-4">
                  <Button type="submit" variant="primary" className="px-4" disabled={saving}>
                    {saving ? <Spinner size="sm" /> : "Save Changes"}
                  </Button>
                </div>
              </Form>
            </Card.Body>
          </Card>
        </Col>
      </Row>
    </Container>
  );
};

export default Profile;
