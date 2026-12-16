import { useEffect, useRef, useState } from "react";
import { Link, useNavigate, useSearchParams } from "react-router-dom";
import { useDispatch, useSelector } from "react-redux";
import { Modal } from "react-bootstrap";
import toast from "react-hot-toast";
import { BsPencil, BsPersonCircle, BsPlus, BsTrash } from "react-icons/bs";
import { useAuth } from "../contexts/AuthContext";
import { updateUser } from "../redux/authSlice";
import { deleteAccount, fetchProfile, updateProfile } from "../redux/userSlice";
import {
  addAddress,
  deleteAddress,
  fetchAddresses,
  updateAddress,
} from "../redux/addressSlice";
import Field from "../components/Field";
import AddressForm from "../components/AddressForm";

const TABS = [
  { value: "profile", label: "My profile" },
  { value: "addresses", label: "Addresses" },
  { value: "account", label: "Account" },
];

const ALLOWED_IMAGE_TYPES = ["image/jpeg", "image/png", "image/webp"];
const MAX_IMAGE_SIZE = 2 * 1024 * 1024;
const GST_PATTERN = /^[0-9]{2}[A-Z]{5}[0-9]{4}[A-Z]{1}[1-9A-Z]{1}Z[0-9A-Z]{1}$/;

/* ---------- Avatar ---------- */

const Avatar = ({ src }) =>
  src ? (
    <img src={src} alt="Profile photo" className="avatar-lg" />
  ) : (
    <div className="avatar-lg d-flex align-items-center justify-content-center bg-light text-secondary fs-1">
      <BsPersonCircle />
    </div>
  );

/* ---------- Tab 1: profile form ---------- */

const ProfileForm = ({ profile, saving, onSave }) => {
  const fileInputRef = useRef(null);
  const [formData, setFormData] = useState({
    name: profile.name ?? "",
    email: profile.email ?? "",
    shop_name: profile.shop_name ?? "",
    gst_number: profile.gst_number ?? "",
  });
  const [newImage, setNewImage] = useState(null);
  const [formError, setFormError] = useState("");

  const hasChanges =
    Boolean(newImage) ||
    formData.name.trim() !== (profile.name ?? "") ||
    formData.email.trim() !== (profile.email ?? "") ||
    formData.shop_name.trim() !== (profile.shop_name ?? "") ||
    formData.gst_number.trim() !== (profile.gst_number ?? "");

  const handleChange = (e) => {
    const { name, value } = e.target;
    const newValue = name === "gst_number" ? value.toUpperCase() : value;

    setFormData((prev) => ({ ...prev, [name]: newValue }));
  };

  const handleFileChange = (e) => {
    const file = e.target.files?.[0];
    e.target.value = "";

    if (!file) return;

    if (!ALLOWED_IMAGE_TYPES.includes(file.type)) {
      toast.error("Please choose a JPG, PNG or WEBP image");
      return;
    }

    if (file.size > MAX_IMAGE_SIZE) {
      toast.error("The image must be smaller than 2 MB");
      return;
    }

    const reader = new FileReader();
    reader.onload = () => setNewImage({ file, preview: reader.result });
    reader.readAsDataURL(file);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    const name = formData.name.trim();
    const email = formData.email.trim();
    const shop_name = formData.shop_name.trim();
    const gst_number = formData.gst_number.trim();

    if (!name || !email) {
      setFormError("Name and email are required");
      return;
    }

    if (!/^\S+@\S+\.\S+$/.test(email)) {
      setFormError("Please enter a valid email address");
      return;
    }

    if (gst_number && !GST_PATTERN.test(gst_number)) {
      setFormError("Please enter a valid 15-character GST number");
      return;
    }

    setFormError("");

    const success = await onSave({
      name,
      email,
      shop_name,
      gst_number,
      imageFile: newImage?.file,
    });

    if (success) {
      setNewImage(null);
    }
  };

  return (
    <form onSubmit={handleSubmit}>
      <div className="d-flex align-items-center gap-3 mb-4">
        <Avatar src={newImage?.preview || profile.image} />

        <div>
          <input
            ref={fileInputRef}
            type="file"
            accept="image/png,image/jpeg,image/webp"
            className="d-none"
            onChange={handleFileChange}
          />
          <button
            type="button"
            className="btn btn-outline-primary btn-sm"
            onClick={() => fileInputRef.current.click()}
          >
            Change photo
          </button>
          {newImage && (
            <button
              type="button"
              className="btn btn-link btn-sm text-danger"
              onClick={() => setNewImage(null)}
            >
              Undo
            </button>
          )}
          <div className="small text-muted mt-1">JPG, PNG or WEBP, up to 2 MB</div>
        </div>
      </div>

      {formError && <div className="alert alert-danger py-2">{formError}</div>}

      <div className="row g-3">
        <div className="col-md-6">
          <Field
            label="Full name"
            name="name"
            required
            autoComplete="name"
            value={formData.name}
            onChange={handleChange}
          />
        </div>
        <div className="col-md-6">
          <Field
            label="Email"
            name="email"
            required
            type="email"
            autoComplete="email"
            value={formData.email}
            onChange={handleChange}
          />
        </div>
        <div className="col-md-6">
          <Field label="Mobile number" name="mobile" value={profile.mobile ?? ""} disabled readOnly />
          <div className="form-text">Your mobile number is your login and cannot be changed here.</div>
        </div>
        <div className="col-md-6">
          <Field
            label="Shop name (optional)"
            name="shop_name"
            value={formData.shop_name}
            onChange={handleChange}
          />
        </div>
        <div className="col-md-6">
          <Field
            label="GST number (optional)"
            name="gst_number"
            maxLength={15}
            value={formData.gst_number}
            onChange={handleChange}
          />
        </div>
      </div>

      <div className="mt-4">
        <button type="submit" className="btn btn-primary" disabled={!hasChanges || saving}>
          {saving ? (
            <>
              <span className="spinner-border spinner-border-sm me-2" />
              Saving...
            </>
          ) : (
            "Save changes"
          )}
        </button>
      </div>
    </form>
  );
};

/* ---------- Tab 2: address book ---------- */

const AddressBook = () => {
  const dispatch = useDispatch();
  const { user } = useAuth();
  const { items, status, error, saving } = useSelector((state) => state.addresses);

  const [editingId, setEditingId] = useState(null);
  const [deleteTarget, setDeleteTarget] = useState(null);

  useEffect(() => {
    dispatch(fetchAddresses());
  }, [dispatch]);

  const isLoading = items.length === 0 && (status === "idle" || status === "loading");

  const handleAdd = async (formData) => {
    try {
      await dispatch(addAddress(formData)).unwrap();
      toast.success("Address saved");
      setEditingId(null);
    } catch (message) {
      toast.error(message);
    }
  };

  const handleUpdate = async (id, formData) => {
    try {
      await dispatch(updateAddress({ id, ...formData })).unwrap();
      toast.success("Address updated");
      setEditingId(null);
    } catch (message) {
      toast.error(message);
    }
  };

  const handleSetDefault = async (id) => {
    try {
      await dispatch(updateAddress({ id, is_default: true })).unwrap();
      toast.success("Default address changed");
    } catch (message) {
      toast.error(message);
    }
  };

  const handleDelete = async () => {
    try {
      await dispatch(deleteAddress(deleteTarget.id)).unwrap();
      toast.success("Address deleted");
    } catch (message) {
      toast.error(message);
    } finally {
      setDeleteTarget(null);
    }
  };

  return (
    <div>
      <div className="d-flex justify-content-between align-items-center mb-2">
        <h5 className="mb-0">Saved addresses</h5>
        {editingId !== "new" && (
          <button
            type="button"
            className="btn btn-outline-primary btn-sm"
            disabled={saving}
            onClick={() => setEditingId("new")}
          >
            <BsPlus /> Add new
          </button>
        )}
      </div>

      {isLoading && (
        <div className="d-flex justify-content-center py-4">
          <div className="spinner-border text-primary" role="status" />
        </div>
      )}

      {status === "failed" && items.length === 0 && (
        <div className="alert alert-danger d-flex justify-content-between align-items-center">
          <span>{error}</span>
          <button
            className="btn btn-sm btn-outline-danger"
            onClick={() => dispatch(fetchAddresses())}
          >
            Retry
          </button>
        </div>
      )}

      {editingId === "new" && (
        <AddressForm
          key="new"
          initialValues={{ full_name: user?.name, mobile: user?.mobile }}
          saving={saving}
          onSave={handleAdd}
          onCancel={() => setEditingId(null)}
        />
      )}

      {status === "succeeded" && items.length === 0 && editingId !== "new" && (
        <p className="text-muted py-3 mb-0">You have no saved addresses yet.</p>
      )}

      {items.map((address) =>
        editingId === address.id ? (
          <AddressForm
            key={address.id}
            initialValues={address}
            title="Edit address"
            submitLabel="Update address"
            saving={saving}
            onSave={(formData) => handleUpdate(address.id, formData)}
            onCancel={() => setEditingId(null)}
          />
        ) : (
          <div className="card mt-3" key={address.id}>
            <div className="card-body">
              <div className="d-flex justify-content-between flex-wrap gap-2">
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

                <div className="d-flex align-items-start flex-wrap gap-1">
                  {address.is_default !== 1 && (
                    <button
                      type="button"
                      className="btn btn-outline-secondary btn-sm"
                      disabled={saving}
                      onClick={() => handleSetDefault(address.id)}
                    >
                      Set as default
                    </button>
                  )}
                  <button
                    type="button"
                    className="btn btn-outline-primary btn-sm"
                    aria-label="Edit address"
                    disabled={saving}
                    onClick={() => setEditingId(address.id)}
                  >
                    <BsPencil />
                  </button>
                  <button
                    type="button"
                    className="btn btn-outline-danger btn-sm"
                    aria-label="Delete address"
                    disabled={saving}
                    onClick={() => setDeleteTarget(address)}
                  >
                    <BsTrash />
                  </button>
                </div>
              </div>
            </div>
          </div>
        )
      )}

      <Modal
        show={Boolean(deleteTarget)}
        onHide={() => !saving && setDeleteTarget(null)}
        centered
      >
        <Modal.Header closeButton>
          <Modal.Title>Delete this address?</Modal.Title>
        </Modal.Header>
        <Modal.Body>
          <p className="mb-1">
            <strong>{deleteTarget?.full_name}</strong>
          </p>
          <p className="text-muted small">
            {deleteTarget?.address_line1}, {deleteTarget?.city} - {deleteTarget?.pincode}
          </p>
          <p className="mb-0">Past orders delivered here will no longer show this address.</p>
        </Modal.Body>
        <Modal.Footer>
          <button
            type="button"
            className="btn btn-secondary"
            disabled={saving}
            onClick={() => setDeleteTarget(null)}
          >
            Cancel
          </button>
          <button type="button" className="btn btn-danger" disabled={saving} onClick={handleDelete}>
            {saving ? "Deleting..." : "Yes, delete"}
          </button>
        </Modal.Footer>
      </Modal>
    </div>
  );
};

/* ---------- Tab 3: delete account ---------- */

const DeleteAccountSection = () => {
  const dispatch = useDispatch();
  const navigate = useNavigate();
  const { logout } = useAuth();
  const deleting = useSelector((state) => state.user.deleting);

  const [showModal, setShowModal] = useState(false);
  const [confirmText, setConfirmText] = useState("");

  const closeModal = () => {
    setShowModal(false);
    setConfirmText("");
  };

  const handleDelete = async () => {
    try {
      await dispatch(deleteAccount()).unwrap();
    } catch (message) {
      toast.error(message);
      return;
    }

    toast.success("Your account has been deleted");
    navigate("/", { replace: true });
    await logout();
  };

  return (
    <div>
      <h5 className="text-danger">Delete account</h5>
      <p className="mb-2">If you delete your account:</p>
      <ul className="text-muted">
        <li>You will no longer be able to log in with this mobile number.</li>
        <li>Your cart and saved addresses will be removed.</li>
        <li>Your past order records may be kept for accounting purposes.</li>
      </ul>

      <button type="button" className="btn btn-outline-danger" onClick={() => setShowModal(true)}>
        Delete my account
      </button>

      <Modal show={showModal} onHide={() => !deleting && closeModal()} centered>
        <Modal.Header closeButton>
          <Modal.Title>Delete your account?</Modal.Title>
        </Modal.Header>
        <Modal.Body>
          <p>This cannot be undone. Type <strong>DELETE</strong> to confirm.</p>
          <input
            type="text"
            className="form-control"
            aria-label="Type DELETE to confirm"
            autoComplete="off"
            value={confirmText}
            onChange={(e) => setConfirmText(e.target.value)}
          />
        </Modal.Body>
        <Modal.Footer>
          <button type="button" className="btn btn-secondary" disabled={deleting} onClick={closeModal}>
            Keep my account
          </button>
          <button
            type="button"
            className="btn btn-danger"
            disabled={confirmText !== "DELETE" || deleting}
            onClick={handleDelete}
          >
            {deleting ? "Deleting..." : "Delete account"}
          </button>
        </Modal.Footer>
      </Modal>
    </div>
  );
};

/* ---------- The page ---------- */

const Profile = () => {
  const dispatch = useDispatch();
  const [searchParams, setSearchParams] = useSearchParams();
  const { profile, status, error, saving } = useSelector((state) => state.user);

  const rawTab = searchParams.get("tab");
  const tab = TABS.some((item) => item.value === rawTab) ? rawTab : "profile";

  useEffect(() => {
    const promise = dispatch(fetchProfile());

    return () => promise.abort();
  }, [dispatch]);

  const handleTabChange = (value) => {
    setSearchParams(value === "profile" ? {} : { tab: value });
  };

  const handleSave = async (profileData) => {
    try {
      const updated = await dispatch(updateProfile(profileData)).unwrap();

      dispatch(
        updateUser({
          name: updated.name,
          email: updated.email,
          shop_name: updated.shop_name,
          image: updated.image,
        })
      );

      if (profileData.imageFile && updated.image === profile.image) {
        toast.error("Details saved, but the photo could not be uploaded. Try a smaller JPG or PNG.");
      } else {
        toast.success("Profile updated");
      }

      return true;
    } catch (message) {
      toast.error(message);
      return false;
    }
  };

  const isLoading = !profile && (status === "idle" || status === "loading");

  if (isLoading) {
    return (
      <div className="d-flex justify-content-center py-5">
        <div className="spinner-border text-primary" role="status" />
      </div>
    );
  }

  if (!profile) {
    return (
      <div className="container py-5">
        <div className="alert alert-danger d-flex justify-content-between align-items-center">
          <span>{error || "We could not load your profile."}</span>
          <button className="btn btn-sm btn-outline-danger" onClick={() => dispatch(fetchProfile())}>
            Retry
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="container py-4">
      <div className="d-flex flex-wrap justify-content-between align-items-center gap-2 mb-3">
        <div>
          <h3 className="mb-0">My Account</h3>
          <small className="text-muted">
            {profile.name} · +91 {profile.mobile}
          </small>
        </div>
        <Link to="/orders" className="btn btn-outline-secondary btn-sm">
          My orders
        </Link>
      </div>

      <ul className="nav nav-pills flex-nowrap overflow-auto mb-3 pb-1">
        {TABS.map((item) => (
          <li className="nav-item" key={item.value}>
            <button
              type="button"
              className={`nav-link text-nowrap ${tab === item.value ? "active" : ""}`}
              onClick={() => handleTabChange(item.value)}
            >
              {item.label}
            </button>
          </li>
        ))}
      </ul>

      <div className={`card shadow-sm ${tab === "account" ? "border-danger" : "border-0"}`}>
        <div className="card-body">
          {tab === "profile" && (
            <ProfileForm key={profile.id} profile={profile} saving={saving} onSave={handleSave} />
          )}
          {tab === "addresses" && <AddressBook />}
          {tab === "account" && <DeleteAccountSection />}
        </div>
      </div>
    </div>
  );
};

export default Profile;