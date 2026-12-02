import { useState } from "react";
import { Link, Navigate, useLocation } from "react-router-dom";
import { Container, Card, Form, Button, Spinner } from "react-bootstrap";
import toast from "react-hot-toast";
import { useAuth } from "../contexts/AuthContext";

const Login = () => {
  const { user, login } = useAuth();
  const location = useLocation();
  const redirectTo = location.state?.from || "/"; // page the user wanted before login
  const [form, setForm] = useState({ username: "", password: "" });
  const [submitting, setSubmitting] = useState(false);

  // Logged in (now or before)? Go to the page the user wanted.
  if (user) return <Navigate to={redirectTo} replace />;

  const handleChange = (e) => setForm({ ...form, [e.target.name]: e.target.value });

  const handleSubmit = async (e) => {
    e.preventDefault();
    setSubmitting(true);
    try {
      await login({ username: form.username.trim(), password: form.password });
      toast.success("Welcome back! 👋");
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
            <div style={{ fontSize: "3rem" }}>🔐</div>
            <h2 className="fw-bold">Welcome back</h2>
            <p className="text-muted mb-0">Login to continue shopping</p>
          </div>

          <div className="alert alert-info small d-flex flex-wrap align-items-center justify-content-between gap-2">
            <span>
              <strong>Demo login:</strong> <code>emilys</code> / <code>emilyspass</code>
            </span>
            <Button
              variant="link"
              size="sm"
              className="p-0"
              onClick={() => setForm({ username: "emilys", password: "emilyspass" })}
            >
              Fill it
            </Button>
          </div>

          <Form onSubmit={handleSubmit}>
            <Form.Group className="mb-3">
              <Form.Label>Username</Form.Label>
              <Form.Control
                name="username"
                placeholder="emilys"
                autoComplete="username"
                value={form.username}
                onChange={handleChange}
                required
              />
            </Form.Group>
            <Form.Group className="mb-4">
              <Form.Label>Password</Form.Label>
              <Form.Control
                type="password"
                name="password"
                placeholder="Your password"
                autoComplete="current-password"
                value={form.password}
                onChange={handleChange}
                required
              />
            </Form.Group>
            <Button type="submit" variant="primary" size="lg" className="w-100" disabled={submitting}>
              {submitting ? <Spinner size="sm" /> : "Login"}
            </Button>
          </Form>

          <p className="text-center text-muted mt-4 mb-0">
            New here?{" "}
            <Link to="/register" className="text-brand fw-semibold text-decoration-none">Create an account</Link>
          </p>
        </Card.Body>
      </Card>
    </Container>
  );
};

export default Login;