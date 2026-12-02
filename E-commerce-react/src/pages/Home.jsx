import { Link } from "react-router-dom";
import { Container, Row, Col, Button, Card, Badge } from "react-bootstrap";
import { FiTruck, FiShield, FiRefreshCw, FiHeadphones, FiEye, FiHeart } from "react-icons/fi";
import ProductCard from "../components/ProductCard";
import Loader from "../components/Loader";
import ErrorMessage from "../components/ErrorMessage";
import useFetch from "../hooks/useFetch";
import { getCategories } from "../services/categoryService";
import { getProducts } from "../services/productService";
import { getPosts } from "../services/postService";

const perks = [
  { icon: <FiTruck />, title: "Free Delivery", text: "On orders above ₹999" },
  { icon: <FiShield />, title: "Secure Payment", text: "100% protected checkout" },
  { icon: <FiRefreshCw />, title: "Easy Returns", text: "7-day return policy" },
  { icon: <FiHeadphones />, title: "24/7 Support", text: "We're always here" },
];

// The API has 24 categories. On Home we show these 6.
const featuredSlugs = ["smartphones", "laptops", "womens-dresses", "mens-shoes", "beauty", "furniture"];

const Home = () => {
  const cats = useFetch(() => getCategories(), []);
  const trending = useFetch(() => getProducts({ limit: 8, sortBy: "rating", order: "desc" }), []);
  const posts = useFetch(() => getPosts({ limit: 3 }), []);

  const featuredCategories = cats.data
    ? featuredSlugs.map((slug) => cats.data.find((c) => c.slug === slug)).filter(Boolean)
    : [];

  return (
    <Container className="py-3 py-md-4">
      {/* Hero */}
      <section className="hero p-3 p-sm-4 p-md-5">
        <Row className="align-items-center text-center text-md-start">
          <Col md={7}>
            <span className="badge bg-light text-dark mb-3 text-wrap">🔥 Festive Sale · Up to 50% off</span>
            <h1 className="hero-title fw-bold mb-3">Shop smarter.<br />Live better.</h1>
            <p className="hero-subtitle opacity-75 mb-4">Discover trending gadgets, fashion, home essentials and more at prices you'll love.</p>
            <div className="d-grid d-sm-flex gap-2 justify-content-sm-center justify-content-md-start">
              <Button as={Link} to="/products" variant="light" size="lg">Shop Now</Button>
              <Button as={Link} to="/categories" variant="outline-light" size="lg">Browse Categories</Button>
            </div>
          </Col>
          <Col md={5} className="text-center mt-4 mt-md-0">
            <div className="hero-emoji">🛍️</div>
          </Col>
        </Row>
      </section>

      {/* Perks */}
      <Row className="g-2 g-sm-3 mt-3">
        {perks.map((perk) => (
          <Col xs={6} lg={3} key={perk.title}>
            <div className="d-flex flex-column flex-sm-row align-items-center text-center text-sm-start gap-2 gap-sm-3 bg-white rounded-4 p-3 shadow-sm h-100">
              <div className="perk-icon">{perk.icon}</div>
              <div>
                <div className="fw-semibold">{perk.title}</div>
                <small className="text-muted d-block">{perk.text}</small>
              </div>
            </div>
          </Col>
        ))}
      </Row>

      {/* Categories (from API) */}
      <div className="d-flex justify-content-between align-items-center gap-2 mt-4 mt-md-5 mb-3">
        <h2 className="section-title h3 mb-0">Shop by Category</h2>
        <Link to="/categories" className="text-brand fw-semibold text-decoration-none text-nowrap">View all →</Link>
      </div>
      {cats.loading && <Loader text="Loading categories..." />}
      {cats.error && <ErrorMessage message={cats.error} onRetry={cats.reload} />}
      {cats.data && (
        <Row className="g-2 g-sm-3">
          {featuredCategories.map((c) => (
            <Col xs={6} sm={4} lg={2} key={c.slug}>
              <Link
                to={`/products?category=${c.slug}`}
                className="cat-card"
                style={{ background: `linear-gradient(135deg, ${c.colors[0]}, ${c.colors[1]})` }}
              >
                <div className="cat-icon">{c.icon}</div>
                <div className="fw-semibold mt-2">{c.name}</div>
              </Link>
            </Col>
          ))}
        </Row>
      )}

      {/* Trending products (from API) */}
      <div className="d-flex justify-content-between align-items-center gap-2 mt-4 mt-md-5 mb-3">
        <h2 className="section-title h3 mb-0">Trending Now</h2>
        <Link to="/products" className="text-brand fw-semibold text-decoration-none text-nowrap">See all →</Link>
      </div>
      {trending.loading && <Loader text="Loading products..." />}
      {trending.error && <ErrorMessage message={trending.error} onRetry={trending.reload} />}
      {trending.data && (
        <Row className="g-2 g-sm-3 row-cols-2 row-cols-md-3 row-cols-lg-4">
          {trending.data.products.map((item) => (
            <Col key={item.id}>
              <ProductCard product={item} />
            </Col>
          ))}
        </Row>
      )}

      {/* Blog posts (from API) */}
      <h2 className="section-title h3 mt-4 mt-md-5 mb-3">From our Blog</h2>
      {posts.loading && <Loader text="Loading posts..." />}
      {posts.error && <ErrorMessage message={posts.error} onRetry={posts.reload} />}
      {posts.data && (
        <Row className="g-3">
          {posts.data.map((post) => (
            <Col xs={12} md={4} key={post.id}>
              <Card className="border-0 shadow-sm h-100">
                <Card.Body className="d-flex flex-column">
                  <div className="mb-2 d-flex flex-wrap gap-1">
                    {post.tags.map((tag) => (
                      <Badge key={tag} bg="light" text="dark" className="text-capitalize">{tag}</Badge>
                    ))}
                  </div>
                  <h5 className="fw-bold">{post.title}</h5>
                  <p className="text-muted clamp-3">{post.body}</p>
                  <small className="text-muted mt-auto">
                    <FiEye className="me-1" />{post.views.toLocaleString("en-IN")}
                    <FiHeart className="ms-3 me-1" />{post.likes.toLocaleString("en-IN")}
                  </small>
                </Card.Body>
              </Card>
            </Col>
          ))}
        </Row>
      )}

      {/* Promo banner */}
      <section
        className="rounded-4 p-4 p-md-5 mt-4 mt-md-5 text-center text-white"
        style={{ background: "linear-gradient(135deg,#0f172a,#312e81)" }}
      >
        <h3 className="fw-bold">Get 10% off your first order 🎁</h3>
        <p className="opacity-75 mb-4">Create an account today and start saving instantly.</p>
        <div className="d-grid d-sm-inline-block">
          <Button as={Link} to="/register" variant="light" size="lg">Create Free Account</Button>
        </div>
      </section>
    </Container>
  );
};

export default Home;
