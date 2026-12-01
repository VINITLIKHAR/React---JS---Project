import { Link } from "react-router-dom";
import { Card, Badge, Button } from "react-bootstrap";
import { FaStar } from "react-icons/fa";
import useAddToCart from "../hooks/useAddToCart";
import { formatPrice } from "../utils/format";

const ProductCard = ({ product }) => {
  const { add, busy } = useAddToCart();

  return (
    <Card className="product-card">
      <Link to={`/products/${product.id}`} className="product-thumb">
        {product.discount >= 1 && (
          <Badge bg="danger" className="discount-pill">-{product.discount}%</Badge>
        )}
        <img src={product.image} alt={product.name} loading="lazy" />
      </Link>
      <Card.Body className="d-flex flex-column p-3">
        <Link to={`/products/${product.id}`} className="product-name mb-1">{product.name}</Link>
        <div className="small text-muted mb-2">
          <FaStar className="text-warning me-1" />{product.rating.toFixed(1)} ({product.reviews.toLocaleString("en-IN")})
        </div>
        <div className="mt-auto">
          <div className="mb-2">
            <span className="fw-bold fs-5">{formatPrice(product.price)}</span>{" "}
            {product.discount >= 1 && (
              <small className="text-muted text-decoration-line-through">{formatPrice(product.oldPrice)}</small>
            )}
          </div>
          <Button variant="primary" size="sm" className="w-100" disabled={busy} onClick={() => add(product)}>
            Add to Cart
          </Button>
        </div>
      </Card.Body>
    </Card>
  );
};

export default ProductCard;