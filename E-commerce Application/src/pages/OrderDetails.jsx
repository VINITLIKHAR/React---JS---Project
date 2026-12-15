import { useEffect, useState } from "react";
import { Link, useParams } from "react-router-dom";
import { useDispatch, useSelector } from "react-redux";
import { Modal } from "react-bootstrap";
import toast from "react-hot-toast";
import { BsArrowClockwise, BsBoxSeam, BsCheck, BsDownload } from "react-icons/bs";
import { cancelOrder, fetchOrderDetail } from "../redux/orderSlice";
import {
  formatDate,
  formatPaymentMethod,
  formatPrice,
  getOrderStatus,
} from "../utils/formatters";

const PROGRESS_STEPS = ["pending", "confirmed", "processing", "out_for_delivery", "delivered"];
const CANCELLABLE_STATUSES = ["pending", "confirmed"];
const PAYMENT_STATUS_COLOR = { paid: "success", pending: "warning", failed: "danger" };

/* ---------- Status tracker ---------- */

const StatusTracker = ({ status, cancelReason }) => {
  if (status === "cancelled" || status === "refunded") {
    const info = getOrderStatus(status);

    return (
      <div className={`alert alert-${info.color} mb-0`}>
        This order is <strong>{info.label.toLowerCase()}</strong>.
        {cancelReason && <div className="small mt-1">Reason: {cancelReason}</div>}
      </div>
    );
  }

  const currentIndex = PROGRESS_STEPS.indexOf(status);

  return (
    <div className="d-flex justify-content-between text-center">
      {PROGRESS_STEPS.map((step, index) => {
        const isDone = index <= currentIndex;

        return (
          <div className="flex-fill" key={step}>
            <div className={`order-step-dot mx-auto mb-1 ${isDone ? "done" : ""}`}>
              {isDone ? <BsCheck className="fs-5" /> : index + 1}
            </div>
            <small className={isDone ? "fw-semibold" : "text-muted"}>
              {getOrderStatus(step).label}
            </small>
          </div>
        );
      })}
    </div>
  );
};

const AmountRow = ({ label, value, className = "" }) => (
  <div className={`d-flex justify-content-between mb-2 ${className}`}>
    <span>{label}</span>
    <span>{value}</span>
  </div>
);

/* ---------- The page ---------- */

const OrderDetails = () => {
  const { id } = useParams();
  const dispatch = useDispatch();
  const { item: order, status, error, requestedId } = useSelector(
    (state) => state.orders.detail
  );
  const cancelling = useSelector((state) => state.orders.cancelling);

  const [showCancel, setShowCancel] = useState(false);
  const [reason, setReason] = useState("");

  const isValidId = /^\d+$/.test(id ?? "");

  useEffect(() => {
    if (!isValidId) return;

    const promise = dispatch(fetchOrderDetail(id));
    window.scrollTo({ top: 0 });

    return () => promise.abort();
  }, [dispatch, id, isValidId]);

  const handleCancel = async () => {
    try {
      await dispatch(cancelOrder({ orderId: order.order_id, reason: reason.trim() })).unwrap();
      toast.success("Order cancelled");
    } catch (message) {
      toast.error(message);
    } finally {
      setShowCancel(false);
      setReason("");
      dispatch(fetchOrderDetail(id));
    }
  };

  if (!isValidId) {
    return (
      <div className="container py-5">
        <div className="alert alert-warning">
          <p className="mb-3">This order link is not valid.</p>
          <Link to="/orders" className="btn btn-sm btn-primary">
            Back to my orders
          </Link>
        </div>
      </div>
    );
  }

  const hasDetail = order && String(order.order_id) === id;
  const isLoading =
    !hasDetail && (status === "idle" || status === "loading" || String(requestedId) !== id);

  if (isLoading) {
    return (
      <div className="d-flex justify-content-center py-5">
        <div className="spinner-border text-primary" role="status" />
      </div>
    );
  }

  if (!hasDetail) {
    return (
      <div className="container py-5">
        <div className="alert alert-danger">
          <p className="mb-3">{error || "Order not found."}</p>
          <button
            className="btn btn-sm btn-outline-danger me-2"
            onClick={() => dispatch(fetchOrderDetail(id))}
          >
            Retry
          </button>
          <Link to="/orders" className="btn btn-sm btn-primary">
            Back to my orders
          </Link>
        </div>
      </div>
    );
  }

  const statusInfo = getOrderStatus(order.status);
  const isRefreshing = status === "loading";
  const canCancel = CANCELLABLE_STATUSES.includes(order.status);
  const address = order.delivery_address;

  return (
    <div className="container py-4">
      <nav aria-label="breadcrumb">
        <ol className="breadcrumb">
          <li className="breadcrumb-item">
            <Link to="/orders">My Orders</Link>
          </li>
          <li className="breadcrumb-item active" aria-current="page">
            {order.order_number}
          </li>
        </ol>
      </nav>

      <div className="d-flex flex-wrap justify-content-between align-items-start gap-2 mb-3">
        <div>
          <h3 className="mb-1">Order {order.order_number}</h3>
          <div className="text-muted small">
            Placed on {formatDate(order.created_at, true)}
          </div>
        </div>

        <div className="d-flex align-items-center gap-2">
          <span className={`badge fs-6 text-bg-${statusInfo.color}`}>{statusInfo.label}</span>
          <button
            type="button"
            className="btn btn-outline-secondary btn-sm"
            disabled={isRefreshing}
            onClick={() => dispatch(fetchOrderDetail(id))}
          >
            {isRefreshing ? (
              <span className="spinner-border spinner-border-sm" />
            ) : (
              <BsArrowClockwise />
            )}{" "}
            Refresh
          </button>
        </div>
      </div>

      <div className="card border-0 shadow-sm mb-4">
        <div className="card-body">
          <StatusTracker status={order.status} cancelReason={order.cancel_reason} />
        </div>
      </div>

      <div className="row g-4">
        <div className="col-12 col-lg-8">
          <div className="card border-0 shadow-sm mb-4">
            <div className="card-body">
              <h5 className="card-title mb-3">Items</h5>
              <div className="table-responsive">
                <table className="table align-middle mb-0">
                  <thead>
                    <tr>
                      <th>Product</th>
                      <th className="text-end">Price</th>
                      <th className="text-center">Qty</th>
                      <th className="text-end">Total</th>
                    </tr>
                  </thead>
                  <tbody>
                    {order.items.map((row) => (
                      <tr key={row.id}>
                        <td>
                          <div className="d-flex align-items-center gap-2">
                            {row.product_image ? (
                              <img
                                src={row.product_image}
                                alt={row.product_name}
                                className="order-thumb rounded"
                              />
                            ) : (
                              <div className="order-thumb d-flex align-items-center justify-content-center bg-light text-secondary rounded">
                                <BsBoxSeam />
                              </div>
                            )}
                            <div>
                              <Link
                                to={`/products/${row.product_id}`}
                                className="text-decoration-none text-reset fw-semibold"
                              >
                                {row.product_name}
                              </Link>
                              {row.gst_percent > 0 && (
                                <div className="small text-muted">GST {row.gst_percent}%</div>
                              )}
                            </div>
                          </div>
                        </td>
                        <td className="text-end">{formatPrice(row.price)}</td>
                        <td className="text-center">{row.quantity}</td>
                        <td className="text-end">{formatPrice(row.total_amount)}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          </div>

          {order.status_history?.length > 0 && (
            <div className="card border-0 shadow-sm">
              <div className="card-body">
                <h5 className="card-title mb-3">Order history</h5>
                <ul className="list-group list-group-flush">
                  {order.status_history.map((entry) => (
                    <li
                      className="list-group-item px-0"
                      key={entry.id ?? `${entry.status}-${entry.created_at}`}
                    >
                      <div className="d-flex justify-content-between flex-wrap gap-1">
                        <span className="fw-semibold">{getOrderStatus(entry.status).label}</span>
                        <small className="text-muted">
                          {formatDate(entry.created_at, true)}
                        </small>
                      </div>
                      {entry.remarks && <div className="small text-muted">{entry.remarks}</div>}
                    </li>
                  ))}
                </ul>
              </div>
            </div>
          )}
        </div>

        <div className="col-12 col-lg-4">
          <div className="card border-0 shadow-sm mb-4">
            <div className="card-body">
              <h5 className="card-title mb-3">Payment summary</h5>

              <AmountRow label="Subtotal" value={formatPrice(order.subtotal)} />
              <AmountRow label="GST" value={formatPrice(order.gst_amount)} />
              <AmountRow
                label="Shipping"
                value={
                  order.delivery_charge === 0 ? (
                    <span className="text-success">Free</span>
                  ) : (
                    formatPrice(order.delivery_charge)
                  )
                }
              />
              {order.discount > 0 && (
                <AmountRow label="Discount" value={`- ${formatPrice(order.discount)}`} />
              )}

              <hr />

              <AmountRow
                label="Total"
                value={formatPrice(order.total_amount)}
                className="fw-bold fs-5"
              />

              <div className="small">
                {formatPaymentMethod(order.payment_method)}{" "}
                <span
                  className={`badge text-bg-${PAYMENT_STATUS_COLOR[order.payment_status] ?? "secondary"}`}
                >
                  {order.payment_status}
                </span>
              </div>
            </div>
          </div>

          <div className="card border-0 shadow-sm mb-4">
            <div className="card-body">
              <h5 className="card-title mb-3">Delivery address</h5>

              {address ? (
                <address className="mb-0">
                  <strong>{address.full_name}</strong>
                  <br />
                  {address.address_line1}
                  {address.address_line2 && `, ${address.address_line2}`}
                  <br />
                  {address.landmark && (
                    <>
                      Landmark: {address.landmark}
                      <br />
                    </>
                  )}
                  {address.city}, {address.state} - {address.pincode}
                  <br />
                  Phone: {address.mobile}
                </address>
              ) : (
                <p className="text-muted mb-0">The delivery address is no longer available.</p>
              )}

              {order.notes && (
                <p className="small text-muted mt-3 mb-0">Your note: {order.notes}</p>
              )}
            </div>
          </div>

          <div className="card border-0 shadow-sm mb-4">
            <div className="card-body">
              <h5 className="card-title mb-3">Tracking</h5>

              {order.awb_code ? (
                <>
                  <AmountRow label="Courier" value={order.courier_name || "-"} />
                  <AmountRow label="AWB number" value={order.awb_code} />
                  <AmountRow label="Status" value={order.tracking_status || "-"} />
                </>
              ) : (
                <p className="text-muted mb-0">
                  Tracking details will appear here once your order is shipped.
                </p>
              )}

              {order.expected_delivery && (
                <p className="small mt-2 mb-0">
                  Expected delivery: <strong>{formatDate(order.expected_delivery)}</strong>
                </p>
              )}
            </div>
          </div>

          <div className="d-grid gap-2">
            {order.invoice_url && (
              <a
                href={order.invoice_url}
                target="_blank"
                rel="noreferrer"
                className="btn btn-outline-primary"
              >
                <BsDownload className="me-2" />
                Download invoice
              </a>
            )}

            {canCancel && (
              <button
                type="button"
                className="btn btn-outline-danger"
                onClick={() => setShowCancel(true)}
              >
                Cancel order
              </button>
            )}
          </div>
        </div>
      </div>

      <Modal
        show={showCancel}
        onHide={() => !cancelling && setShowCancel(false)}
        centered
      >
        <Modal.Header closeButton>
          <Modal.Title>Cancel this order?</Modal.Title>
        </Modal.Header>
        <Modal.Body>
          <p>
            Order <strong>{order.order_number}</strong> will be cancelled. This cannot be
            undone.
          </p>
          <label htmlFor="cancel-reason" className="form-label">
            Reason (optional)
          </label>
          <textarea
            id="cancel-reason"
            className="form-control"
            rows={2}
            maxLength={200}
            value={reason}
            onChange={(e) => setReason(e.target.value)}
          />
        </Modal.Body>
        <Modal.Footer>
          <button
            type="button"
            className="btn btn-secondary"
            disabled={cancelling}
            onClick={() => setShowCancel(false)}
          >
            Keep order
          </button>
          <button
            type="button"
            className="btn btn-danger"
            disabled={cancelling}
            onClick={handleCancel}
          >
            {cancelling ? "Cancelling..." : "Yes, cancel order"}
          </button>
        </Modal.Footer>
      </Modal>
    </div>
  );
};

export default OrderDetails;