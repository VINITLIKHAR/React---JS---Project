import { useState } from "react";
import { Link } from "react-router-dom";
import { Container, Card, Badge, Button, Spinner } from "react-bootstrap";
import toast from "react-hot-toast";
import Loader from "../components/Loader";
import ErrorMessage from "../components/ErrorMessage";
import useFetch from "../hooks/useFetch";
import { useAuth } from "../contexts/AuthContext";
import { formatPrice } from "../utils/format";
import { cancelOrder, getMyOrders } from "../services/orderService";

const statusColor = { Processing: "warning", Shipped: "info", Delivered: "success", Cancelled: "danger" };

const MyOrders = () => {
  const { user } = useAuth();
  const { data: orders, loading, error, reload } = useFetch(() => getMyOrders(user), [user.id]);
  const [cancellingId, setCancellingId] = useState(null);

  const handleCancel = async (order) => {
    setCancellingId(order.id);
    try {
      await cancelOrder(order);
      toast.success(`Order ${order.id} cancelled`);
      reload();
    } catch (err) {
      toast.error(err.message);
    } finally {
      setCancellingId(null);
    }
  };

  if (loading) {
    return <Container className="py-5"><Loader text="Loading your orders..." /></Container>;
  }

  if (error) {
    return <Container className="py-5"><ErrorMessage message={error} onRetry={reload} /></Container>;
  }

  // No orders yet
  if (orders.length === 0) {
    return (
      <Container className="py-5 text-center">
        <div style={{ fontSize: "4.5rem" }}>📦</div>
        <h3>No orders yet</h3>
        <p className="text-muted">When you place an order, it will show up here.</p>
        <Button as={Link} to="/products" variant="primary" size="lg">Browse Products</Button>
      </Container>
    );
  }

  return (
    <Container className="py-3 py-md-4">
      <h1 className="section-title h2 mb-3 mb-md-4">My Orders</h1>

      <div className="d-flex flex-column gap-3">
        {orders.map((order) => {
          // Old orders from the API have no date or payment, so we show only what exists
          const meta = [
            order.date && new Date(order.date).toLocaleDateString("en-IN", { day: "numeric", month: "short", year: "numeric" }),
            order.payment,
          ].filter(Boolean).join(" · ");

          return (
            <Card key={order.id} className="border-0 shadow-sm">
              <Card.Header className="bg-white d-flex justify-content-between align-items-center flex-wrap gap-2 py-3">
                <div className="min-w-0">
                  <div className="fw-bold text-break">{order.id}</div>
                  {meta && <small className="text-muted">{meta}</small>}
                </div>
                <div className="d-flex align-items-center gap-2">
                  <Badge bg={statusColor[order.status] || "secondary"} className="px-3 py-2">{order.status}</Badge>
                  {order.status === "Processing" && (
                    <Button
                      variant="outline-danger"
                      size="sm"
                      disabled={cancellingId === order.id}
                      onClick={() => handleCancel(order)}
                    >
                      {cancellingId === order.id ? <Spinner size="sm" /> : "Cancel"}
                    </Button>
                  )}
                </div>
              </Card.Header>

              <Card.Body className="p-3 p-sm-4">
                {order.items.map((item) => (
                  <div key={`${order.id}-${item.id}`} className="d-flex justify-content-between align-items-center gap-2 mb-2">
                    <div className="d-flex align-items-center min-w-0">
                      {item.image && <img className="mini-thumb" src={item.image} alt="" />}
                      <span className="text-truncate">{item.name} <span className="text-muted">× {item.qty}</span></span>
                    </div>
                    <span className="fw-semibold flex-shrink-0">{formatPrice(item.price * item.qty)}</span>
                  </div>
                ))}
                <hr />
                <div className="d-flex justify-content-between align-items-start flex-wrap gap-2">
                  <small className="text-muted text-break">
                    {order.shipTo ? `📍 ${order.shipTo}` : "From your order history"}
                  </small>
                  <div className="fw-bold fs-5 ms-auto">Total: {formatPrice(order.total)}</div>
                </div>
              </Card.Body>
            </Card>
          );
        })}
      </div>
    </Container>
  );
};

export default MyOrders;
