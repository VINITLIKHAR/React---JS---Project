import React, { useEffect } from "react";
import { Button, Col, Container, Row } from "react-bootstrap";
import { Link, useNavigate } from "react-router-dom";
import { useDispatch, useSelector } from "react-redux";
import { fetchCategories, fetchFeatured, setCategory, setQuery } from "../redux/productSlice";
import ProductCard from "../components/ProductCard";
import Loader from "../components/Loader";

const Home = () => {
  const dispatch = useDispatch();
  const navigate = useNavigate();
  const { featured, featuredLoading, categories } = useSelector((s) => s.products);

  useEffect(() => {
    dispatch(fetchFeatured());
    if (!categories.length) dispatch(fetchCategories());
  }, [dispatch, categories.length]);

  const goToCategory = (slug) => {
    dispatch(setQuery("")); // purana search saaf
    dispatch(setCategory(slug));
    navigate("/products");
  };

  return (
    <>
      <section className="hero-section text-white text-center py-5">
        <Container className="py-4">
          <h1 className="hero-title fw-bold">Find everything you love</h1>
          <p className="lead mb-4">
            Thousands of products, one place. Browse, search and shop with ease.
          </p>
          <Button as={Link} to="/products" size="lg" variant="warning">
            Shop Now
          </Button>
        </Container>
      </section>

      <Container className="mt-5">
        <h4 className="mb-3">Shop by Category</h4>
        <div className="d-flex flex-wrap gap-2 mb-5">
          {categories.slice(0, 12).map((c) => (
            <Button key={c.slug} variant="outline-primary" size="sm" className="rounded-pill" onClick={() => goToCategory(c.slug)}>
              {c.name}
            </Button>
          ))}
        </div>

        <div className="d-flex justify-content-between align-items-center mb-3">
          <h4 className="mb-0">Top Rated Products</h4>
          <Link to="/products">View all →</Link>
        </div>

        {featuredLoading ? (
          <Loader />
        ) : (
          <Row xs={1} sm={2} lg={4} className="g-4">
            {featured.map((p) => (
              <Col key={p.id}>
                <ProductCard product={p} />
              </Col>
            ))}
          </Row>
        )}
      </Container>
    </>
  );
};

export default Home;
