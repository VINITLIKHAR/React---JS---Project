import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { useDispatch, useSelector } from "react-redux";
import toast from "react-hot-toast";
import { BsCart3, BsCheckCircleFill, BsPlus } from "react-icons/bs";
import { useAuth } from "../contexts/AuthContext";
import { useCart } from "../contexts/CartContext";
import { addAddress, fetchAddresses } from "../redux/addressSlice";
import { fetchShippingCharge, placeOrder } from "../redux/orderSlice";
import { formatPrice } from "../utils/formatters";

/* ---------- A labelled input (extra props go straight to <input>) ---------- */

const Field = ({ label, name, required = false, ...inputProps }) => (
    <>
        <label htmlFor={name} className="form-label">
            {label}
            {required && <span className="text-danger"> *</span>}
        </label>
        <input id={name} name={name} className="form-control" {...inputProps} />
    </>
);

/* ---------- Add-address form ---------- */

const AddressForm = ({ initialName, initialMobile, saving, showCancel, onSave, onCancel }) => {
    const [formData, setFormData] = useState({
        full_name: initialName ?? "",
        mobile: initialMobile ?? "",
        address_line1: "",
        address_line2: "",
        landmark: "",
        city: "",
        state: "",
        pincode: "",
        is_default: false,
    });
    const [formError, setFormError] = useState("");

    const handleChange = (e) => {
        const { name, value, type, checked } = e.target;
        let newValue = type === "checkbox" ? checked : value;

        if (name === "mobile") newValue = value.replace(/\D/g, "").slice(0, 10);
        if (name === "pincode") newValue = value.replace(/\D/g, "").slice(0, 6);

        setFormData((prev) => ({ ...prev, [name]: newValue }));
    };

    const handleSubmit = (e) => {
        e.preventDefault();

        const cleaned = Object.fromEntries(
            Object.entries(formData).map(([key, value]) => [
                key,
                typeof value === "string" ? value.trim() : value,
            ])
        );

        const requiredFields = ["full_name", "address_line1", "city", "state"];

        if (requiredFields.some((field) => !cleaned[field])) {
            setFormError("Please fill in all required fields");
            return;
        }

        if (!/^\d{10}$/.test(cleaned.mobile)) {
            setFormError("Please enter a valid 10-digit mobile number");
            return;
        }

        if (!/^[1-9]\d{5}$/.test(cleaned.pincode)) {
            setFormError("Please enter a valid 6-digit pincode");
            return;
        }

        setFormError("");
        onSave(cleaned);
    };

    return (
        <form className="border rounded p-3 mt-3" onSubmit={handleSubmit}>
            <h6 className="mb-3">Add a new address</h6>

            {formError && <div className="alert alert-danger py-2">{formError}</div>}

            <div className="row g-3">
                <div className="col-md-6">
                    <Field
                        label="Full name"
                        name="full_name"
                        required
                        autoComplete="name"
                        value={formData.full_name}
                        onChange={handleChange}
                    />
                </div>
                <div className="col-md-6">
                    <Field
                        label="Mobile number"
                        name="mobile"
                        required
                        type="tel"
                        inputMode="numeric"
                        autoComplete="tel"
                        value={formData.mobile}
                        onChange={handleChange}
                    />
                </div>
                <div className="col-12">
                    <Field
                        label="House no., building, street"
                        name="address_line1"
                        required
                        autoComplete="address-line1"
                        value={formData.address_line1}
                        onChange={handleChange}
                    />
                </div>
                <div className="col-12">
                    <Field
                        label="Area, colony (optional)"
                        name="address_line2"
                        autoComplete="address-line2"
                        value={formData.address_line2}
                        onChange={handleChange}
                    />
                </div>
                <div className="col-md-6">
                    <Field
                        label="Landmark (optional)"
                        name="landmark"
                        value={formData.landmark}
                        onChange={handleChange}
                    />
                </div>
                <div className="col-md-6">
                    <Field
                        label="Pincode"
                        name="pincode"
                        required
                        inputMode="numeric"
                        autoComplete="postal-code"
                        value={formData.pincode}
                        onChange={handleChange}
                    />
                </div>
                <div className="col-md-6">
                    <Field
                        label="City"
                        name="city"
                        required
                        autoComplete="address-level2"
                        value={formData.city}
                        onChange={handleChange}
                    />
                </div>
                <div className="col-md-6">
                    <Field
                        label="State"
                        name="state"
                        required
                        autoComplete="address-level1"
                        value={formData.state}
                        onChange={handleChange}
                    />
                </div>
                <div className="col-12">
                    <div className="form-check">
                        <input
                            className="form-check-input"
                            type="checkbox"
                            id="is_default"
                            name="is_default"
                            checked={formData.is_default}
                            onChange={handleChange}
                        />
                        <label className="form-check-label" htmlFor="is_default">
                            Make this my default address
                        </label>
                    </div>
                </div>
            </div>

            <div className="d-flex gap-2 mt-3">
                <button type="submit" className="btn btn-primary" disabled={saving}>
                    {saving ? (
                        <>
                            <span className="spinner-border spinner-border-sm me-2" />
                            Saving...
                        </>
                    ) : (
                        "Save address"
                    )}
                </button>
                {showCancel && (
                    <button type="button" className="btn btn-outline-secondary" onClick={onCancel}>
                        Cancel
                    </button>
                )}
            </div>
        </form>
    );
};

/* ---------- The page ---------- */

const Checkout = () => {
    const dispatch = useDispatch();
    const { user } = useAuth();
    const { cart, status: cartStatus, refreshCart } = useCart();
    const {
        items: addresses,
        status: addressStatus,
        error: addressError,
        saving,
    } = useSelector((state) => state.addresses);
    const { shipping, placing } = useSelector((state) => state.orders);

    const [selectedId, setSelectedId] = useState(null);
    const [showForm, setShowForm] = useState(false);
    const [notes, setNotes] = useState("");
    const [placedOrder, setPlacedOrder] = useState(null);

    const selectedAddress =
        addresses.find((address) => address.id === selectedId) ??
        addresses.find((address) => address.is_default === 1) ??
        addresses[0];
    const pincode = selectedAddress?.pincode;

    useEffect(() => {
        dispatch(fetchAddresses());
    }, [dispatch]);

    useEffect(() => {
        if (!pincode) return;

        const promise = dispatch(fetchShippingCharge({ pincode, cod: 1 }));

        return () => promise.abort();
    }, [dispatch, pincode]);

    const shippingReady = shipping.status === "succeeded" && shipping.pincode === pincode;
    const shippingFailed = shipping.status === "failed" && shipping.pincode === pincode;
    const deliveryCharge = shippingReady ? shipping.charge : 0;
    const total = cart.grand_total + deliveryCharge;

    const isCartLoading =
        (cartStatus === "idle" || cartStatus === "loading") && cart.items.length === 0;
    const isAddressLoading = addressStatus === "idle" || addressStatus === "loading";
    const isFormVisible = showForm || (addressStatus === "succeeded" && addresses.length === 0);
    const hasUnavailable = cart.items.some((item) => !item.is_available);
    const canPlaceOrder =
        Boolean(selectedAddress) && shippingReady && !hasUnavailable && !placing;

    const handleSaveAddress = async (formData) => {
        try {
            const address = await dispatch(addAddress(formData)).unwrap();
            toast.success("Address saved");
            setSelectedId(address.id);
            setShowForm(false);
        } catch (message) {
            toast.error(message);
        }
    };

    const retryShipping = () => {
        dispatch(fetchShippingCharge({ pincode, cod: 1 }));
    };

    const handlePlaceOrder = async () => {
        try {
            const order = await dispatch(
                placeOrder({
                    addressId: selectedAddress.id,
                    paymentMethod: "cod",
                    notes: notes.trim(),
                    deliveryCharge: shipping.charge,
                })
            ).unwrap();

            setPlacedOrder(order);
            toast.success("Order placed successfully");
            window.scrollTo({ top: 0 });
        } catch (message) {
            toast.error(message);
        } finally {
            refreshCart();
        }
    };

    if (placedOrder) {
        return (
            <div className="container py-5 text-center">
                <BsCheckCircleFill className="display-1 text-success mb-3" />
                <h3>Thank you! Your order is placed.</h3>
                <p className="text-muted mb-1">Order number</p>
                <p className="fs-4 fw-bold">{placedOrder.order_number}</p>
                <p className="mb-1">
                    Pay <strong>{formatPrice(placedOrder.total_amount)}</strong> on delivery (Cash on
                    Delivery)
                </p>
                {placedOrder.delivery_address && (
                    <p className="text-muted">
                        Delivering to {placedOrder.delivery_address.full_name},{" "}
                        {placedOrder.delivery_address.city}
                    </p>
                )}
                <div className="d-flex flex-wrap justify-content-center gap-2">
                    <Link to={`/orders/${placedOrder.order_id}`} className="btn btn-primary">
                        View order
                    </Link>
                    <Link to="/products" className="btn btn-outline-primary">
                        Continue shopping
                    </Link>
                </div>
            </div>
        );
    }

    if (isCartLoading) {
        return (
            <div className="d-flex justify-content-center py-5">
                <div className="spinner-border text-primary" role="status" />
            </div>
        );
    }

    if (cartStatus === "failed" && cart.items.length === 0) {
        return (
            <div className="container py-5">
                <div className="alert alert-danger d-flex justify-content-between align-items-center">
                    <span>We could not load your cart.</span>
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
                <p className="text-muted">Add some products before checking out.</p>
                <Link to="/products" className="btn btn-primary">
                    Start shopping
                </Link>
            </div>
        );
    }

    let shippingDisplay = <span className="text-muted">Select an address</span>;

    if (shippingReady) {
        shippingDisplay =
            shipping.charge === 0 ? (
                <span className="text-success">Free</span>
            ) : (
                formatPrice(shipping.charge)
            );
    } else if (shippingFailed) {
        shippingDisplay = <span className="text-danger">Unavailable</span>;
    } else if (pincode) {
        shippingDisplay = <span className="spinner-border spinner-border-sm" />;
    }

    return (
        <div className="container py-4">
            <h3 className="mb-1">Checkout</h3>
            <p className="text-muted">
                Ordering as {user?.name} ({user?.mobile})
            </p>

            <div className="row g-4">
                <div className="col-12 col-lg-8">
                    {/* 1. Address */}
                    <div className="card border-0 shadow-sm mb-3">
                        <div className="card-body">
                            <div className="d-flex justify-content-between align-items-center mb-3">
                                <h5 className="mb-0">1. Delivery address</h5>
                                {!isFormVisible && !isAddressLoading && (
                                    <button
                                        type="button"
                                        className="btn btn-outline-primary btn-sm"
                                        onClick={() => setShowForm(true)}
                                    >
                                        <BsPlus /> Add new
                                    </button>
                                )}
                            </div>

                            {isAddressLoading && (
                                <div className="d-flex justify-content-center py-3">
                                    <div className="spinner-border text-primary" role="status" />
                                </div>
                            )}

                            {addressStatus === "failed" && (
                                <div className="alert alert-danger d-flex justify-content-between align-items-center">
                                    <span>{addressError}</span>
                                    <button
                                        className="btn btn-sm btn-outline-danger"
                                        onClick={() => dispatch(fetchAddresses())}
                                    >
                                        Retry
                                    </button>
                                </div>
                            )}

                            {addressStatus === "succeeded" &&
                                addresses.map((address) => {
                                    const isSelected = address.id === selectedAddress?.id;

                                    return (
                                        <label
                                            key={address.id}
                                            className={`card mb-2 address-option ${isSelected ? "selected" : ""}`}
                                        >
                                            <div className="card-body d-flex gap-3">
                                                <input
                                                    type="radio"
                                                    name="address"
                                                    className="form-check-input mt-1"
                                                    checked={isSelected}
                                                    onChange={() => setSelectedId(address.id)}
                                                />
                                                <div>
                                                    <div className="fw-semibold">
                                                        {address.full_name}
                                                        <span className="text-muted fw-normal"> · {address.mobile}</span>
                                                        {address.is_default === 1 && (
                                                            <span className="badge bg-secondary ms-2">Default</span>
                                                        )}
                                                    </div>
                                                    <div className="small">
                                                        {address.address_line1}
                                                        {address.address_line2 && `, ${address.address_line2}`}
                                                    </div>
                                                    {address.landmark && (
                                                        <div className="small text-muted">Landmark: {address.landmark}</div>
                                                    )}
                                                    <div className="small">
                                                        {address.city}, {address.state} - {address.pincode}
                                                    </div>
                                                </div>
                                            </div>
                                        </label>
                                    );
                                })}

                            {isFormVisible && (
                                <AddressForm
                                    initialName={user?.name}
                                    initialMobile={user?.mobile}
                                    saving={saving}
                                    showCancel={addresses.length > 0}
                                    onSave={handleSaveAddress}
                                    onCancel={() => setShowForm(false)}
                                />
                            )}
                        </div>
                    </div>

                    {/* 2. Payment */}
                    <div className="card border-0 shadow-sm mb-3">
                        <div className="card-body">
                            <h5 className="mb-3">2. Payment method</h5>

                            <div className="form-check mb-2">
                                <input
                                    className="form-check-input"
                                    type="radio"
                                    name="payment"
                                    id="pay-cod"
                                    defaultChecked
                                />
                                <label className="form-check-label" htmlFor="pay-cod">
                                    Cash on Delivery
                                </label>
                            </div>

                            <div className="form-check">
                                <input
                                    className="form-check-input"
                                    type="radio"
                                    name="payment"
                                    id="pay-online"
                                    disabled
                                />
                                <label className="form-check-label text-muted" htmlFor="pay-online">
                                    Online payment (UPI / Card)
                                    <span className="badge bg-secondary ms-2">Not available in this demo</span>
                                </label>
                            </div>
                        </div>
                    </div>

                    {/* 3. Notes */}
                    <div className="card border-0 shadow-sm">
                        <div className="card-body">
                            <h5 className="mb-3">3. Order notes (optional)</h5>
                            <textarea
                                className="form-control"
                                rows={2}
                                placeholder="Any instruction for delivery?"
                                value={notes}
                                onChange={(e) => setNotes(e.target.value)}
                            />
                        </div>
                    </div>
                </div>

                {/* Summary */}
                <div className="col-12 col-lg-4">
                    <div className="card border-0 shadow-sm cart-summary">
                        <div className="card-body">
                            <h5 className="card-title mb-3">Order summary</h5>

                            {cart.items.map((item) => (
                                <div className="d-flex justify-content-between small mb-1" key={item.cart_id}>
                                    <span className="me-2">
                                        {item.name} × {item.quantity}
                                    </span>
                                    <span>{formatPrice(item.line_total)}</span>
                                </div>
                            ))}

                            <hr />

                            <div className="d-flex justify-content-between mb-2">
                                <span>Subtotal</span>
                                <span>{formatPrice(cart.subtotal)}</span>
                            </div>
                            <div className="d-flex justify-content-between mb-2">
                                <span>GST</span>
                                <span>{formatPrice(cart.total_gst)}</span>
                            </div>
                            <div className="d-flex justify-content-between mb-2">
                                <span>Shipping</span>
                                <span>{shippingDisplay}</span>
                            </div>

                            {shippingFailed && (
                                <div className="alert alert-warning py-2 small">
                                    {shipping.error}
                                    <button
                                        type="button"
                                        className="btn btn-link btn-sm p-0 ms-2"
                                        onClick={retryShipping}
                                    >
                                        Retry
                                    </button>
                                </div>
                            )}

                            <hr />

                            <div className="d-flex justify-content-between fw-bold fs-5 mb-3">
                                <span>{shippingReady ? "Total" : "Total (excl. shipping)"}</span>
                                <span>{formatPrice(total)}</span>
                            </div>

                            {hasUnavailable && (
                                <div className="alert alert-warning py-2 small">
                                    Some items are unavailable.{" "}
                                    <Link to="/cart">Go to your cart</Link> to remove them.
                                </div>
                            )}

                            <div className="d-grid">
                                <button
                                    type="button"
                                    className="btn btn-primary btn-lg"
                                    disabled={!canPlaceOrder}
                                    onClick={handlePlaceOrder}
                                >
                                    {placing ? (
                                        <>
                                            <span className="spinner-border spinner-border-sm me-2" />
                                            Placing order...
                                        </>
                                    ) : (
                                        "Place order"
                                    )}
                                </button>
                            </div>

                            <Link to="/cart" className="btn btn-link w-100 mt-2">
                                Back to cart
                            </Link>
                        </div>
                    </div>
                </div>
            </div>
        </div>
    );
};

export default Checkout;