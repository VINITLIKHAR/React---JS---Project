import { useEffect, useMemo } from "react";
import { useSearchParams } from "react-router-dom";
import { useDispatch, useSelector } from "react-redux";
import { fetchProducts } from "../redux/productSlice";
import ProductCard from "../components/ProductCard";

/* ---------- Pagination (only used on this page) ---------- */

const Pagination = ({ currentPage, totalPages, onPageChange }) => {
  if (totalPages <= 1) {
    return null;
  }

  const maxVisible = 5;
  let start = Math.max(1, currentPage - Math.floor(maxVisible / 2));
  let end = start + maxVisible - 1;

  if (end > totalPages) {
    end = totalPages;
    start = Math.max(1, end - maxVisible + 1);
  }

  const pages = [];
  for (let i = start; i <= end; i++) {
    pages.push(i);
  }

  return (
    <nav aria-label="Product pages">
      <ul className="pagination justify-content-center flex-wrap mb-0">
        <li className={`page-item ${currentPage === 1 ? "disabled" : ""}`}>
          <button
            className="page-link"
            disabled={currentPage === 1}
            onClick={() => onPageChange(currentPage - 1)}
          >
            Previous
          </button>
        </li>

        {pages.map((page) => (
          <li
            key={page}
            className={`page-item ${page === currentPage ? "active" : ""}`}
          >
            <button className="page-link" onClick={() => onPageChange(page)}>
              {page}
            </button>
          </li>
        ))}

        <li className={`page-item ${currentPage === totalPages ? "disabled" : ""}`}>
          <button
            className="page-link"
            disabled={currentPage === totalPages}
            onClick={() => onPageChange(currentPage + 1)}
          >
            Next
          </button>
        </li>
      </ul>
    </nav>
  );
};

/* ---------- The page ---------- */

const Products = () => {
  const dispatch = useDispatch();
  const [searchParams, setSearchParams] = useSearchParams();
  const { items, totalProducts, currentPage, totalPages, loading, error } =
    useSelector((state) => state.products);
  const { items: categories } = useSelector((state) => state.categories);

  const page = Math.max(1, Number(searchParams.get("page")) || 1);
  const search = searchParams.get("search") || "";
  const sort = searchParams.get("sort") || "name";
  const categoryId = searchParams.get("category_id") || "";

  const selectedCategory = categories.find((c) => String(c.id) === categoryId);
  const pageTitle = search
    ? "Search results"
    : selectedCategory?.name || "All Products";

  const queryParams = useMemo(
    () => ({ page, search, sort, category_id: categoryId }),
    [page, search, sort, categoryId]
  );

  useEffect(() => {
    const promise = dispatch(fetchProducts(queryParams));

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

  const handleSortChange = (e) => {
    const value = e.target.value;
    updateParams({ sort: value === "name" ? "" : value, page: "" });
  };

  const handleCategoryChange = (e) => {
    updateParams({ category_id: e.target.value, page: "" });
  };

  const handlePageChange = (newPage) => {
    updateParams({ page: newPage > 1 ? newPage : "" });
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  const clearSearch = () => updateParams({ search: "", page: "" });

  return (
    <div className="container py-4">
      <div className="d-flex flex-column flex-md-row justify-content-between align-items-md-center gap-2 mb-3">
        <div>
          <h3 className="mb-0">{pageTitle}</h3>
          {!loading && !error && (
            <small className="text-muted">{totalProducts} products found</small>
          )}
        </div>

        <div className="d-flex flex-column flex-sm-row gap-2">
          <select
            id="category"
            aria-label="Filter by category"
            className="form-select form-select-sm filter-select"
            value={categoryId}
            onChange={handleCategoryChange}
          >
            <option value="">All categories</option>
            {categories.map((category) => (
              <option key={category.id} value={category.id}>
                {category.name}
              </option>
            ))}
          </select>

          <div className="d-flex align-items-center gap-2">
            <label htmlFor="sort" className="text-nowrap mb-0">
              Sort by
            </label>
            <select
              id="sort"
              className="form-select form-select-sm filter-select"
              value={sort}
              onChange={handleSortChange}
            >
              <option value="name">Name: A to Z</option>
              <option value="price_low_high">Price: Low to High</option>
              <option value="price_high_low">Price: High to Low</option>
            </select>
          </div>
        </div>
      </div>

      {search && (
        <div className="alert alert-light border d-flex justify-content-between align-items-center py-2">
          <span>
            Showing results for <strong>“{search}”</strong>
          </span>
          <button
            type="button"
            className="btn btn-sm btn-outline-secondary"
            onClick={clearSearch}
          >
            Clear search
          </button>
        </div>
      )}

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
            onClick={() => dispatch(fetchProducts(queryParams))}
          >
            Retry
          </button>
        </div>
      )}

      {!loading && !error && items.length === 0 && (
        <div className="text-center py-5">
          <h5>No products found</h5>
          <p className="text-muted">Try a different search or clear the filters.</p>
          <button className="btn btn-primary" onClick={() => setSearchParams({})}>
            Show all products
          </button>
        </div>
      )}

      {!loading && !error && items.length > 0 && (
        <>
          <div className="row g-3">
            {items.map((product) => (
              <div className="col-6 col-md-4 col-lg-3" key={product.id}>
                <ProductCard product={product} />
              </div>
            ))}
          </div>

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

export default Products;