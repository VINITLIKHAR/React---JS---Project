import { useState } from "react";
import { Link, Navigate, useNavigate } from "react-router-dom";
import { useAuth } from "../contexts/AuthContext";

const Register = () => {
  const { isAuthenticated, loading, registerSendOtp, registerVerifyOtp } = useAuth();
  const navigate = useNavigate();

  const [step, setStep] = useState("details");
  const [formData, setFormData] = useState({ name: "", email: "", mobile: "" });
  const [otp, setOtp] = useState("");
  const [maskedMobile, setMaskedMobile] = useState("");
  const [formError, setFormError] = useState("");

  if (isAuthenticated) {
    return <Navigate to="/" replace />;
  }

  const handleChange = (e) => {
    const { name, value } = e.target;
    const cleanValue =
      name === "mobile" ? value.replace(/\D/g, "").slice(0, 10) : value;

    setFormData((prev) => ({ ...prev, [name]: cleanValue }));
  };

  const handleOtpChange = (e) => {
    setOtp(e.target.value.replace(/\D/g, "").slice(0, 6));
  };

  const requestOtp = async () => {
    const name = formData.name.trim();
    const email = formData.email.trim();

    if (!name || !email || !formData.mobile) {
      setFormError("Please fill in name, email and mobile number");
      return;
    }

    if (!/^\S+@\S+\.\S+$/.test(email)) {
      setFormError("Please enter a valid email address");
      return;
    }

    if (!/^\d{10}$/.test(formData.mobile)) {
      setFormError("Please enter a valid 10-digit mobile number");
      return;
    }

    setFormError("");
    const data = await registerSendOtp({ name, email, mobile: formData.mobile });

    if (data) {
      setMaskedMobile(data.masked_mobile);
      setOtp("");
      setStep("otp");
    }
  };

  const handleDetailsSubmit = (e) => {
    e.preventDefault();
    requestOtp();
  };

  const handleVerifySubmit = async (e) => {
    e.preventDefault();

    if (!/^\d{6}$/.test(otp)) {
      setFormError("Please enter the 6-digit OTP");
      return;
    }

    setFormError("");
    const success = await registerVerifyOtp(formData.mobile, otp);

    if (success) {
      navigate("/", { replace: true });
    }
  };

  const editDetails = () => {
    setStep("details");
    setOtp("");
    setFormError("");
  };

  return (
    <div className="min-vh-100 d-flex align-items-center bg-light py-4">
      <div className="container">
        <div className="row justify-content-center">
          <div className="col-12 col-md-8 col-lg-5 col-xl-4">
            <div className="card shadow-sm border-0">
              <div className="card-body p-4">
                <h3 className="text-center mb-1">Create account</h3>
                <p className="text-center text-muted mb-4">Join ShopEase</p>

                {formError && (
                  <div className="alert alert-danger py-2">{formError}</div>
                )}

                {step === "details" ? (
                  <form onSubmit={handleDetailsSubmit}>
                    <div className="mb-3">
                      <label htmlFor="name" className="form-label">
                        Full name
                      </label>
                      <input
                        type="text"
                        id="name"
                        name="name"
                        className="form-control"
                        placeholder="Enter your name"
                        autoComplete="name"
                        value={formData.name}
                        onChange={handleChange}
                      />
                    </div>

                    <div className="mb-3">
                      <label htmlFor="email" className="form-label">
                        Email
                      </label>
                      <input
                        type="email"
                        id="email"
                        name="email"
                        className="form-control"
                        placeholder="Enter your email"
                        autoComplete="email"
                        value={formData.email}
                        onChange={handleChange}
                      />
                    </div>

                    <div className="mb-3">
                      <label htmlFor="mobile" className="form-label">
                        Mobile number
                      </label>
                      <div className="input-group">
                        <span className="input-group-text">+91</span>
                        <input
                          type="tel"
                          id="mobile"
                          name="mobile"
                          className="form-control"
                          placeholder="10-digit mobile number"
                          inputMode="numeric"
                          autoComplete="tel"
                          value={formData.mobile}
                          onChange={handleChange}
                        />
                      </div>
                    </div>

                    <div className="d-grid">
                      <button
                        type="submit"
                        className="btn btn-primary"
                        disabled={loading}
                      >
                        {loading ? (
                          <>
                            <span className="spinner-border spinner-border-sm me-2" />
                            Sending...
                          </>
                        ) : (
                          "Send OTP"
                        )}
                      </button>
                    </div>
                  </form>
                ) : (
                  <form onSubmit={handleVerifySubmit}>
                    <p className="text-muted">
                      Enter the OTP sent to <strong>{maskedMobile}</strong>
                    </p>

                    <div className="mb-3">
                      <label htmlFor="otp" className="form-label">
                        OTP
                      </label>
                      <input
                        type="text"
                        id="otp"
                        className="form-control"
                        placeholder="6-digit OTP"
                        inputMode="numeric"
                        autoComplete="one-time-code"
                        value={otp}
                        onChange={handleOtpChange}
                      />
                    </div>

                    <div className="d-grid">
                      <button
                        type="submit"
                        className="btn btn-primary"
                        disabled={loading}
                      >
                        {loading ? (
                          <>
                            <span className="spinner-border spinner-border-sm me-2" />
                            Verifying...
                          </>
                        ) : (
                          "Verify & Register"
                        )}
                      </button>
                    </div>

                    <div className="d-flex justify-content-between mt-2">
                      <button
                        type="button"
                        className="btn btn-link p-0"
                        onClick={editDetails}
                      >
                        Edit details
                      </button>
                      <button
                        type="button"
                        className="btn btn-link p-0"
                        disabled={loading}
                        onClick={requestOtp}
                      >
                        Resend OTP
                      </button>
                    </div>
                  </form>
                )}

                <hr />

                <p className="text-center mb-0">
                  Already have an account? <Link to="/login">Login</Link>
                </p>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Register;