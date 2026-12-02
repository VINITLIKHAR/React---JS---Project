import { useState } from "react";
import { Link, Navigate } from "react-router-dom";
import { Container, Card, Form, Button, Spinner } from "react-bootstrap";
import toast from "react-hot-toast";
import { useAuth } from "../contexts/AuthContext";

const Register = () => {
  const { user, register } = useAuth();
  const [form, setForm] = useState({ name: "", username: "", email: "", password: "", confirm: "" });
  const [submitting, setSubmitting] = useState(false);

  if (user) return <Navigate to="/" replace />;

  const handleChange = (e) => setForm({ ...form, [e.target.name]: e.target.value });

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (form.password.length < 6) return toast.error("Password must be at least 6 characters");
    if (form.password !== form.confirm) return toast.error("Passwords do not match");

    setSubmitting(true);
    try {
      await register({
        name: form.name,
        username: form.username.trim(),
        email: form.email,
        password: form.password,
      });
      toast.success("Account created! 🎉");
    } catch (err) {
      toast.error(err.message);
      setSubmitting(false);
    }
  };

  return (
    <Container className="py-4 py-md-5">
      <Card className="auth-card">
        <Card.Body className="p-3 p-sm-4 p-md-5">
          <div className="text-center mb-4">
            <div style={{ fontSize: "3rem" }}>🎁</div>
            <h2 className="fw-bold">Create account</h2>
            <p className="text-muted mb-0">Join Shopzy in less than a minute</p>
          </div>

          <div className="alert alert-warning small">
            <strong>Demo API:</strong> new accounts are not really saved on the server. After you logout, log in with{" "}
            <code>emilys</code> / <code>emilyspass</code>.
          </div>

          <Form onSubmit={handleSubmit}>
            <Form.Group className="mb-3">
              <Form.Label>Full name</Form.Label>
              <Form.Control name="name" placeholder="John Doe" value={form.name} onChange={handleChange} required />
            </Form.Group>
            <Form.Group className="mb-3">
              <Form.Label>Username</Form.Label>
              <Form.Control
                name="username"
                placeholder="johndoe"
                pattern="[A-Za-z0-9_.]{3,}"
                title="At least 3 letters, numbers, dot or underscore. No spaces."
                value={form.username}
                onChange={handleChange}
                required
              />
            </Form.Group>
            <Form.Group className="mb-3">
              <Form.Label>Email</Form.Label>
              <Form.Control
                type="email"
                name="email"
                placeholder="you@example.com"
                value={form.email}
                onChange={handleChange}
                required
              />
            </Form.Group>
            <Form.Group className="mb-3">
              <Form.Label>Password</Form.Label>
              <Form.Control
                type="password"
                name="password"
                placeholder="Min 6 characters"
                value={form.password}
                onChange={handleChange}
                required
              />
            </Form.Group>
            <Form.Group className="mb-4">
              <Form.Label>Confirm password</Form.Label>
              <Form.Control
                type="password"
                name="confirm"
                placeholder="Repeat password"
                value={form.confirm}
                onChange={handleChange}
                required
              />
            </Form.Group>
            <Button type="submit" variant="primary" size="lg" className="w-100" disabled={submitting}>
              {submitting ? <Spinner size="sm" /> : "Sign up"}
            </Button>
          </Form>

          <p className="text-center text-muted mt-4 mb-0">
            Already have an account?{" "}
            <Link to="/login" className="text-brand fw-semibold text-decoration-none">Login</Link>
          </p>
        </Card.Body>
      </Card>
    </Container>
  );
};

export default Register;