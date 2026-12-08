import { Link } from "react-router-dom";
import { Container, Row, Col } from "react-bootstrap";
import Loader from "../components/Loader";
import ErrorMessage from "../components/ErrorMessage";
import useFetch from "../hooks/useFetch";
import { getCategories } from "../services/categoryService";

const Categories = () => {
  const { data: categories, loading, error, reload } = useFetch(() => getCategories(), []);

  return (
    <Container className="py-3 py-md-4">
      <h1 className="section-title h2 mb-1">Categories</h1>
      <p className="text-muted mb-4">Pick a category to start exploring.</p>

      {loading && <Loader text="Loading categories..." />}
      {error && <ErrorMessage message={error} onRetry={reload} />}

      {categories && (
        <Row className="g-2 g-sm-3">
          {categories.map((c) => (  
            <Col xs={6} sm={4} lg={3} key={c.slug}> 
              <Link
                to={`/products?category=${c.slug}`}
                className="cat-card py-3 py-sm-4"
                style={{ background: `linear-gradient(135deg, ${c.colors[0]}, ${c.colors[1]})` }}
              >
                <div className="cat-icon-lg">{c.icon}</div>
                <h6 className="fw-bold mt-2 mb-0">{c.name}</h6>
                <small className="opacity-75">Shop now →</small>
              </Link>
            </Col>
          ))}
        </Row>
      )}
    </Container>
  );
};

export default Categories;
