import { Link } from "react-router-dom";
import { useDispatch, useSelector } from "react-redux";
import { BsBoxSeam } from "react-icons/bs";
import { fetchCategories } from "../redux/categorySlice";

const Categories = () => {
  const dispatch = useDispatch();
  const { items, status, error } = useSelector((state) => state.categories);

  const isLoading = status === "idle" || status === "loading";

  return (
    <div className="container py-4">
      <h3 className="mb-3">Shop by Category</h3>

      {isLoading && (
        <div className="d-flex justify-content-center py-5">
          <div className="spinner-border text-primary" role="status" />
        </div>
      )}

      {status === "failed" && (
        <div className="alert alert-danger d-flex justify-content-between align-items-center">
          <span>{error}</span>
          <button
            className="btn btn-sm btn-outline-danger"
            onClick={() => dispatch(fetchCategories())}
          >
            Retry
          </button>
        </div>
      )}

      {status === "succeeded" && items.length === 0 && (
        <p className="text-muted text-center py-5">No categories available yet.</p>
      )}

      {status === "succeeded" && items.length > 0 && (
        <div className="row g-3">
          {items.map((category) => (
            <div className="col-6 col-md-4 col-lg-3 col-xl-2" key={category.id}>
              <Link
                to={`/products?category_id=${category.id}`}
                className="text-decoration-none text-dark"
              >
                <div className="card h-100 border-0 shadow-sm product-card overflow-hidden">
                  {category.image ? (
                    <img
                      src={category.image}
                      alt={category.name}
                      className="card-img-top category-img"
                      loading="lazy"
                    />
                  ) : (
                    <div className="category-img d-flex align-items-center justify-content-center bg-light text-secondary fs-1">
                      <BsBoxSeam />
                    </div>
                  )}
                  <div className="card-body text-center py-2">
                    <span className="fw-semibold">{category.name}</span>
                  </div>
                </div>
              </Link>
            </div>
          ))}
        </div>
      )}
    </div>
  );
};

export default Categories;