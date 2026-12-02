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
      <Card.Body className="d-flex flex-column p-2 p-sm-3">
        <Link to={`/products/${product.id}`} className="product-name clamp-2 mb-1">{product.name}</Link>
        <div className="small text-muted mb-2 text-truncate">
          <FaStar className="text-warning me-1" />{product.rating.toFixed(1)} ({product.reviews.toLocaleString("en-IN")})
        </div>
        <div className="mt-auto">
          <div className="d-flex align-items-baseline flex-wrap gap-1 mb-2">
            <span className="fw-bold product-price">{formatPrice(product.price)}</span>
            {product.discount >= 1 && (
              <small className="text-muted text-decoration-line-through">{formatPrice(product.oldPrice)}</small>
            )}
          </div>
          <Button variant="primary" size="sm" className="w-100 py-2" disabled={busy} onClick={() => add(product)}>
            Add to Cart
          </Button>
        </div>
      </Card.Body>
    </Card>
  );
};

export default ProductCard;
