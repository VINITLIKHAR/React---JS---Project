import { Link, useSearchParams } from "react-router-dom";
import { Container, Row, Col, Form, Button } from "react-bootstrap";
import { FiSearch } from "react-icons/fi";
import ProductCard from "../components/ProductCard";
import Loader from "../components/Loader";
import ErrorMessage from "../components/ErrorMessage";
import useFetch from "../hooks/useFetch";
import { getCategories } from "../services/categoryService";
import { getProducts, searchProducts, getProductsByCategory } from "../services/productService";

const PAGE_SIZE = 12;

// Our sort names -> what the API understands
const sortOptions = {
  popular: {},
  low: { sortBy: "price", order: "asc" },
  high: { sortBy: "price", order: "desc" },
  rating: { sortBy: "rating", order: "desc" },
};

const Products = () => {
  // Everything lives in the URL: /products?category=laptops&sort=low&page=2
  const [params, setParams] = useSearchParams();
  const q = params.get("q") || "";
  const category = params.get("category") || "";
  const sort = params.get("sort") || "popular";
  const page = Math.max(1, Number(params.get("page")) || 1);

  // Change some filters. An empty value removes it from the URL. Page goes back to 1.
  const update = (changes) => {
    const next = new URLSearchParams(params);
    Object.entries({ page: "", ...changes }).forEach(([key, value]) => {
      if (value) next.set(key, value);
      else next.delete(key);
    });
    setParams(next);
  };

  const handleSearch = (e) => {
    e.preventDefault();
    const text = new FormData(e.currentTarget).get("q").trim();
    update({ q: text, category: "" }); // search and category don't mix
  };

  const goToPage = (p) => {
    update({ page: p > 1 ? String(p) : "" });
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  // 1) the category buttons
  const cats = useFetch(() => getCategories(), []);

  // 2) the products: the page decides which API call to make
  const { data, loading, error, reload } = useFetch(() => {
    const options = { limit: PAGE_SIZE, skip: (page - 1) * PAGE_SIZE, ...sortOptions[sort] };
    if (q) return searchProducts({ q, ...options });
    if (category) return getProductsByCategory(category, options);
    return getProducts(options);
  }, [q, category, sort, page]);

  const totalPages = data ? Math.ceil(data.total / PAGE_SIZE) : 0;
  const activeCategory = cats.data?.find((c) => c.slug === category);
  const title = q ? `Results for "${q}"` : activeCategory ? activeCategory.name : "All Products";

  return (
    <Container className="py-3 py-md-4">
      <h1 className="section-title h2 mb-1">{title}</h1>
      <p className="text-muted mb-3">{data ? `${data.total} products found` : "\u00A0"}</p>

      <Row className="g-2 mb-3">
        <Col xs={12} md={7}>
          <Form onSubmit={handleSearch} className="d-flex gap-2">
            <div className="position-relative flex-grow-1 min-w-0">
              <FiSearch className="position-absolute top-50 translate-middle-y ms-3 text-muted" />
              <Form.Control key={q} name="q" defaultValue={q} className="ps-5" placeholder="Search products..." />
            </div>
            <Button type="submit" variant="primary" className="flex-shrink-0 px-3">Search</Button>
          </Form>
        </Col>
        <Col xs={12} md={5}>
          <Form.Select
            aria-label="Sort products"
            value={sort}
            onChange={(e) => update({ sort: e.target.value === "popular" ? "" : e.target.value })}
          >
            <option value="popular">Sort: Featured</option>
            <option value="low">Price: Low to High</option>
            <option value="high">Price: High to Low</option>
            <option value="rating">Top Rated</option>
          </Form.Select>
        </Col>
      </Row>

      {/* Category buttons (from API) */}
      {cats.data && (
        <div className="pill-scroll mb-3">
          <Button size="sm" variant={!category ? "primary" : "outline-primary"} onClick={() => update({ category: "", q: "" })}>
            All
          </Button>
          {cats.data.map((c) => (
            <Button
              key={c.slug}
              size="sm"
              variant={category === c.slug ? "primary" : "outline-primary"}
              onClick={() => update({ category: c.slug, q: "" })}
            >
              <span>{c.icon}</span>
              <span>{c.name}</span>
            </Button>
          ))}
        </div>
      )}

      {loading && <Loader text="Loading products..." />}
      {error && <ErrorMessage message={error} onRetry={reload} />}

      {data && data.products.length === 0 && (
        <div className="text-center py-5">
          <div style={{ fontSize: "4rem" }}>🔍</div>
          <h4>No products found</h4>
          <p className="text-muted">Try a different search or category.</p>
          <Button as={Link} to="/products" variant="primary">Clear filters</Button>
        </div>
      )}

      {data && data.products.length > 0 && (
        <>
          <Row className="g-2 g-sm-3 row-cols-2 row-cols-md-3 row-cols-lg-4">
            {data.products.map((item) => (
              <Col key={item.id}>
                <ProductCard product={item} />
              </Col>
            ))}
          </Row>

          {totalPages > 1 && (
            <div className="d-flex justify-content-center align-items-center gap-2 gap-sm-3 mt-4 flex-wrap">
              <Button variant="outline-primary" disabled={page <= 1} onClick={() => goToPage(page - 1)}>← Prev</Button>
              <span className="text-muted small">Page {page} of {totalPages}</span>
              <Button variant="outline-primary" disabled={page >= totalPages} onClick={() => goToPage(page + 1)}>Next →</Button>
            </div>
          )}
        </>
      )}
    </Container>
  );
};

export default Products;
