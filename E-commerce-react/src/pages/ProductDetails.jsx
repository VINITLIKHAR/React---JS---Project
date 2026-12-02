import { useState } from "react";
import { Link, useNavigate, useParams } from "react-router-dom";
import { Container, Row, Col, Button, Badge, Card } from "react-bootstrap";
import { FaStar } from "react-icons/fa";
import { FiTruck, FiRefreshCw, FiShield } from "react-icons/fi";
import ProductCard from "../components/ProductCard";
import Loader from "../components/Loader";
import ErrorMessage from "../components/ErrorMessage";
import useFetch from "../hooks/useFetch";
import useAddToCart from "../hooks/useAddToCart";
import { formatPrice } from "../utils/format";
import { getProductById, getProductsByCategory } from "../services/productService";

// Shows 5 stars, filled up to the rating
const Stars = ({ value }) => (
  <span>
    {[1, 2, 3, 4, 5].map((n) => (
      <FaStar key={n} className={n <= Math.round(value) ? "text-warning" : "text-secondary opacity-25"} />
    ))}
  </span>
);

// The page itself: only loads the product and handles loading / error
const ProductDetails = () => {
  const { id } = useParams(); // from the route: /products/:id
  const { data: product, loading, error, reload } = useFetch(() => getProductById(id), [id]);

  if (loading) {
    return <Container className="py-5"><Loader text="Loading product..." /></Container>;
  }

  if (error) {
    return (
      <Container className="py-5">
        <ErrorMessage message={error} onRetry={reload} />
        <div className="text-center">
          <Button as={Link} to="/products" variant="outline-primary">Back to Products</Button>
        </div>
      </Container>
    );
  }

  // key={product.id} = when the product changes, start fresh (quantity, selected image)
  return <ProductView key={product.id} product={product} />;
};

// The design of the page, once the product is ready
const ProductView = ({ product }) => {
  const navigate = useNavigate();
  const { add, busy } = useAddToCart();
  const [qty, setQty] = useState(1);
  const [selected, setSelected] = useState(0);

  const related = useFetch(() => getProductsByCategory(product.category, { limit: 5 }), [product.category]);
  const relatedItems = related.data ? related.data.products.filter((p) => p.id !== product.id).slice(0, 4) : [];

  const outOfStock = product.stock < 1;

  const handleAdd = () => add(product, qty);

  const handleBuyNow = async () => {
    if (await add(product, qty)) navigate("/checkout");
  };

  return (
    <Container className="py-3 py-md-4">
      {/* Breadcrumb */}
      <nav aria-label="Breadcrumb" className="d-flex flex-wrap align-items-center gap-1 small text-muted mb-3">
        <Link to="/" className="text-muted text-decoration-none">Home</Link>
        <span>/</span>
        <Link to="/products" className="text-muted text-decoration-none">Products</Link>
        <span>/</span>
        <span className="text-dark text-truncate" style={{ maxWidth: "100%" }}>{product.name}</span>
      </nav>

      <Row className="g-3 g-md-4">
        {/* Left: image gallery */}
        <Col xs={12} md={6}>
          <div className="gallery-main">
            <img src={product.images[selected]} alt={product.name} />
          </div>
          {product.images.length > 1 && (
            <div className="gallery-thumbs mt-2 mt-md-3">
              {product.images.map((img, index) => (
                <button
                  key={img}
                  type="button"
                  className={`gallery-thumb ${index === selected ? "active" : ""}`}
                  onClick={() => setSelected(index)}
                  aria-label={`Show image ${index + 1}`}
                >
                  <img src={img} alt="" />
                </button>
              ))}
            </div>
          )}
        </Col>

        {/* Right: details */}
        <Col xs={12} md={6}>
          <Badge
            bg="light"
            text="dark"
            as={Link}
            to={`/products?category=${product.category}`}
            className="text-decoration-none text-capitalize mb-2"
          >
            {product.category.replace(/-/g, " ")}
          </Badge>
          {product.brand && <div className="text-muted small">by {product.brand}</div>}

          <h1 className="section-title h2">{product.name}</h1>

          <div className="mb-3">
            <Stars value={product.rating} />{" "}
            <strong>{product.rating.toFixed(1)}</strong>{" "}
            <span className="text-muted">({product.reviews} reviews)</span>
          </div>

          <div className="d-flex align-items-center gap-2 mb-3 flex-wrap">
            <span className="display-6 fw-bold">{formatPrice(product.price)}</span>
            {product.discount >= 1 && (
              <>
                <span className="text-muted text-decoration-line-through">{formatPrice(product.oldPrice)}</span>
                <Badge bg="success">{product.discount}% OFF</Badge>
              </>
            )}
          </div>

          <p className="text-muted">{product.description}</p>

          <p className={`fw-semibold ${outOfStock ? "text-danger" : "text-success"}`}>
            {outOfStock ? "Out of stock" : product.stock <= 10 ? `Only ${product.stock} left!` : "In stock"}
          </p>

          {/* Quantity */}
          <div className="d-flex align-items-center gap-3 my-3 my-md-4">
            <span className="fw-semibold">Quantity</span>
            <div className="btn-group qty-group">
              <Button variant="outline-secondary" disabled={outOfStock || busy} onClick={() => setQty((q) => Math.max(1, q - 1))} aria-label="Decrease quantity">−</Button>
              <Button variant="light" disabled className="px-4 text-dark">{qty}</Button>
              <Button variant="outline-secondary" disabled={outOfStock || busy} onClick={() => setQty((q) => Math.min(product.stock, q + 1))} aria-label="Increase quantity">+</Button>
            </div>
          </div>

          <div className="d-grid d-sm-flex gap-2">
            <Button variant="primary" size="lg" className="flex-fill" disabled={outOfStock || busy} onClick={handleAdd}>Add to Cart</Button>
            <Button variant="outline-primary" size="lg" className="flex-fill" disabled={outOfStock || busy} onClick={handleBuyNow}>Buy Now</Button>
          </div>

          <div className="d-flex flex-wrap gap-3 mt-4 small text-muted">
            <span><FiTruck className="me-1" /> Free delivery over ₹999</span>
            <span><FiRefreshCw className="me-1" /> 7-day returns</span>
            <span><FiShield className="me-1" /> 1-year warranty</span>
          </div>
        </Col>
      </Row>

      {/* Customer reviews (they come inside the product from the API) */}
      {product.reviewList.length > 0 && (
        <>
          <h3 className="section-title h4 mt-4 mt-md-5 mb-3">Customer Reviews</h3>
          <Row className="g-3">
            {product.reviewList.map((r, index) => (
              <Col xs={12} md={4} key={index}>
                <Card className="border-0 shadow-sm h-100">
                  <Card.Body>
                    <Stars value={r.rating} />
                    <p className="my-2">{r.comment}</p>
                    <small className="text-muted">
                      {r.reviewerName} · {new Date(r.date).toLocaleDateString("en-IN", { day: "numeric", month: "short", year: "numeric" })}
                    </small>
                  </Card.Body>
                </Card>
              </Col>
            ))}
          </Row>
        </>
      )}

      {/* Related products */}
      {relatedItems.length > 0 && (
        <>
          <h3 className="section-title h4 mt-4 mt-md-5 mb-3">You may also like</h3>
          <Row className="g-2 g-sm-3 row-cols-2 row-cols-md-4">
            {relatedItems.map((item) => (
              <Col key={item.id}>
                <ProductCard product={item} />
              </Col>
            ))}
          </Row>
        </>
      )}
    </Container>
  );
};

export default ProductDetails;
