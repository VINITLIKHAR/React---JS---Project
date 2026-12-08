import { useState } from "react";
import { Link, Navigate, useLocation, useNavigate } from "react-router-dom";
import { useAuth } from "../contexts/AuthContext";

const Login = () => {
  const { isAuthenticated, loading, sendOtp, verifyOtp } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();

  const redirectTo = location.state?.from?.pathname || "/";

  const [step, setStep] = useState("mobile");
  const [mobile, setMobile] = useState("");
  const [otp, setOtp] = useState("");
  const [maskedMobile, setMaskedMobile] = useState("");
  const [formError, setFormError] = useState("");

  if (isAuthenticated) {
    return <Navigate to={redirectTo} replace />;
  }

  const handleMobileChange = (e) => {
    setMobile(e.target.value.replace(/\D/g, "").slice(0, 10));
  };

  const handleOtpChange = (e) => {
    setOtp(e.target.value.replace(/\D/g, "").slice(0, 6));
  };

  const requestOtp = async () => {
    if (!/^\d{10}$/.test(mobile)) {
      setFormError("Please enter a valid 10-digit mobile number");
      return;
    }

    setFormError("");
    const data = await sendOtp(mobile);

    if (data && !data.direct_login) {
      setMaskedMobile(data.masked_mobile);
      setOtp("");
      setStep("otp");
    }
  };

  const handleSendOtp = (e) => {
    e.preventDefault();
    requestOtp();
  };

  const handleVerifyOtp = async (e) => {
    e.preventDefault();

    if (!/^\d{6}$/.test(otp)) {
      setFormError("Please enter the 6-digit OTP");
      return;
    }

    setFormError("");
    const success = await verifyOtp(mobile, otp);

    if (success) {
      navigate(redirectTo, { replace: true });
    }
  };

  const changeNumber = () => {
    setStep("mobile");
    setOtp("");
    setFormError("");
  };

  return (
    <div className="min-vh-100 d-flex align-items-center bg-light">
      <div className="container">
        <div className="row justify-content-center">
          <div className="col-12 col-md-8 col-lg-5 col-xl-4">
            <div className="card shadow-sm border-0">
              <div className="card-body p-4">
                <h3 className="text-center mb-1">Welcome back</h3>
                <p className="text-center text-muted mb-4">Login to Ghanshyam Murti Bhandar</p>

                {formError && (
                  <div className="alert alert-danger py-2">{formError}</div>
                )}

                {step === "mobile" ? (
                  <form onSubmit={handleSendOtp}>
                    <div className="mb-3">
                      <label htmlFor="mobile" className="form-label">
                        Mobile number
                      </label>
                      <div className="input-group">
                        <span className="input-group-text">+91</span>
                        <input
                          type="tel"
                          id="mobile"
                          className="form-control"
                          placeholder="10-digit mobile number"
                          inputMode="numeric"
                          autoComplete="tel"
                          value={mobile}
                          onChange={handleMobileChange}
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
                  <form onSubmit={handleVerifyOtp}>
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
                          "Verify & Login"
                        )}
                      </button>
                    </div>

                    <div className="d-flex justify-content-between mt-2">
                      <button
                        type="button"
                        className="btn btn-link p-0"
                        onClick={changeNumber}
                      >
                        Change number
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
                  New to Ghanshyam Murti Bhandar? <Link to="/register">Create account</Link>
                </p>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Login;