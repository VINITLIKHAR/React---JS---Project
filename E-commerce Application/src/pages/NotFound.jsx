import { Link, useLocation, useNavigate } from "react-router-dom";
import { BsCompass } from "react-icons/bs";

const NotFound = () => {
  const location = useLocation();
  const navigate = useNavigate();

  const canGoBack = location.key !== "default";

  return (
    <div className="container py-5 text-center">
      <BsCompass className="display-1 text-secondary mb-3" />
      <h1 className="display-3 fw-bold">404</h1>
      <h4>Page not found</h4>
      <p className="text-muted">
        We couldn't find <code className="text-break">{location.pathname}</code>. The link
        may be broken, or the page may have moved.
      </p>

      <div className="d-flex flex-wrap justify-content-center gap-2">
        {canGoBack && (
          <button
            type="button"
            className="btn btn-outline-secondary"
            onClick={() => navigate(-1)}
          >
            Go back
          </button>
        )}
        <Link to="/" className="btn btn-primary">
          Go to home
        </Link>
        <Link to="/products" className="btn btn-outline-primary">
          Browse products
        </Link>
      </div>
    </div>
  );
};

export default NotFound;