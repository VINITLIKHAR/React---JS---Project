import { useEffect, useMemo } from "react";
import { Link, useSearchParams } from "react-router-dom";
import { useDispatch, useSelector } from "react-redux";
import { BsBagCheck, BsBoxSeam } from "react-icons/bs";
import { fetchOrders } from "../redux/orderSlice";
import {
  formatDate,
  formatPaymentMethod,
  formatPrice,
  getOrderStatus,
} from "../utils/formatters";
import Pagination from "../components/Pagination";

const STATUS_VALUES = [
  "pending",
  "confirmed",
  "processing",
  "out_for_delivery",
  "delivered",
  "cancelled",
  "refunded",
];

const STATUS_TABS = [
  { value: "", label: "All" },
  ...STATUS_VALUES.map((value) => ({ value, label: getOrderStatus(value).label })),
];

/* ---------- One order in the list (only used on this page) ---------- */

const OrderCard = ({ order }) => {
  const status = getOrderStatus(order.status);

  return (
    <div className="card border-0 shadow-sm mb-3">
      <div className="card-body">
        <div className="d-flex flex-wrap justify-content-between align-items-center gap-2 mb-3">
          <div>
            <div className="fw-semibold">{order.order_number}</div>
            <small className="text-muted">
              Placed on {formatDate(order.created_at, true)}
            </small>
          </div>
          <span className={`badge text-bg-${status.color}`}>{status.label}</span>
        </div>

        <div className="row g-3 align-items-center">
          <div className="col-3 col-md-2">
            {order.first_item_image ? (
              <img
                src={order.first_item_image}
                alt={order.first_item_name}
                className="cart-img w-100 rounded"
                loading="lazy"
              />
            ) : (
              <div className="cart-img d-flex align-items-center justify-content-center bg-light text-secondary fs-3 rounded">
                <BsBoxSeam />
              </div>
            )}
          </div>

          <div className="col-9 col-md-6">
            <div className="fw-semibold">{order.first_item_name}</div>
            <small className="text-muted">
              {order.total_items} {order.total_items === 1 ? "item" : "items"} ·{" "}
              {formatPaymentMethod(order.payment_method)}
            </small>
          </div>

          <div className="col-12 col-md-4 text-md-end">
            <div className="fw-bold fs-5">{formatPrice(order.total_amount)}</div>
            <Link
              to={`/orders/${order.order_id}`}
              className="btn btn-outline-primary btn-sm mt-1"
            >
              View details
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
};

/* ---------- The page ---------- */

const Orders = () => {
  const dispatch = useDispatch();
  const [searchParams, setSearchParams] = useSearchParams();
  const { items, totalOrders, currentPage, totalPages, loading, error } = useSelector(
    (state) => state.orders.list
  );

  const page = Math.max(1, Number(searchParams.get("page")) || 1);
  const rawStatus = searchParams.get("status") || "";
  const status = STATUS_VALUES.includes(rawStatus) ? rawStatus : "";

  const queryParams = useMemo(() => ({ page, status }), [page, status]);

  useEffect(() => {
    const promise = dispatch(fetchOrders(queryParams));

    return () => promise.abort();
  }, [dispatch, queryParams]);

  const updateParams = (changes) => {
    const next = new URLSearchParams(searchParams);

    Object.entries(changes).forEach(([key, value]) => {
      if (value) {
        next.set(key, value);
      } else {
        next.delete(key);
      }
    });

    setSearchParams(next);
  };

  const handleStatusChange = (value) => updateParams({ status: value, page: "" });

  const handlePageChange = (newPage) => {
    updateParams({ page: newPage > 1 ? newPage : "" });
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  return (
    <div className="container py-4">
      <div className="mb-3">
        <h3 className="mb-0">My Orders</h3>
        {!loading && !error && (
          <small className="text-muted">
            {totalOrders} {totalOrders === 1 ? "order" : "orders"}
          </small>
        )}
      </div>

      <ul className="nav nav-pills flex-nowrap overflow-auto mb-3 pb-1">
        {STATUS_TABS.map((tab) => (
          <li className="nav-item" key={tab.value || "all"}>
            <button
              type="button"
              className={`nav-link text-nowrap ${status === tab.value ? "active" : ""}`}
              onClick={() => handleStatusChange(tab.value)}
            >
              {tab.label}
            </button>
          </li>
        ))}
      </ul>

      {loading && (
        <div className="d-flex justify-content-center py-5">
          <div className="spinner-border text-primary" role="status" />
        </div>
      )}

      {!loading && error && (
        <div className="alert alert-danger d-flex justify-content-between align-items-center">
          <span>{error}</span>
          <button
            className="btn btn-sm btn-outline-danger"
            onClick={() => dispatch(fetchOrders(queryParams))}
          >
            Retry
          </button>
        </div>
      )}

      {!loading && !error && items.length === 0 && (
        <div className="text-center py-5">
          <BsBagCheck className="display-1 text-secondary mb-3" />
          {status ? (
            <>
              <h5>No {getOrderStatus(status).label.toLowerCase()} orders</h5>
              <button
                className="btn btn-primary mt-2"
                onClick={() => handleStatusChange("")}
              >
                Show all orders
              </button>
            </>
          ) : (
            <>
              <h5>You haven't placed any orders yet</h5>
              <Link to="/products" className="btn btn-primary mt-2">
                Start shopping
              </Link>
            </>
          )}
        </div>
      )}

      {!loading && !error && items.length > 0 && (
        <>
          {items.map((order) => (
            <OrderCard key={order.order_id} order={order} />
          ))}

          <div className="mt-4">
            <Pagination
              currentPage={currentPage}
              totalPages={totalPages}
              onPageChange={handlePageChange}
            />
          </div>
        </>
      )}
    </div>
  );
};

export default Orders;