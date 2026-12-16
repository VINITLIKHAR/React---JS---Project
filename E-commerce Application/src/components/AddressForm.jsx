import { useState } from "react";
import Field from "./Field";

const AddressForm = ({
  initialValues = {},
  title = "Add a new address",
  submitLabel = "Save address",
  saving = false,
  showCancel = true,
  onSave,
  onCancel,
}) => {
  const [formData, setFormData] = useState({
    full_name: initialValues.full_name ?? "",
    mobile: initialValues.mobile ?? "",
    address_line1: initialValues.address_line1 ?? "",
    address_line2: initialValues.address_line2 ?? "",
    landmark: initialValues.landmark ?? "",
    city: initialValues.city ?? "",
    state: initialValues.state ?? "",
    pincode: initialValues.pincode ?? "",
    is_default: Boolean(initialValues.is_default),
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
      <h6 className="mb-3">{title}</h6>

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
            submitLabel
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

export default AddressForm;