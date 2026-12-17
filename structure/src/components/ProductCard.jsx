import React from "react";
import { Badge, Button, Card } from "react-bootstrap";
import { Link } from "react-router-dom";
import { FaEdit, FaEye, FaTrash } from "react-icons/fa";
import Rating from "./Rating";
import { finalPrice, formatPrice, prettyCategory } from "../utils/format";

const stockVariant = (status = "") => {
  if (status === "Out of Stock") return "danger";
  if (status === "Low Stock") return "warning";
  return "success";
};

const ProductCard = ({ product, onEdit, onDelete }) => {
  const {
    id,
    title,
    brand,
    category,
    price,
    discountPercentage,
    rating,
    thumbnail,
    availabilityStatus,
  } = product;

  const hasDiscount = discountPercentage > 0;
  const showActions = onEdit || onDelete;

  return (
    <Card className="product-card h-100 border-0 shadow-sm">
      <div className="product-img-wrap position-relative">
        <Link to={`/products/${id}`}>
          {thumbnail ? (
            <img src={thumbnail} alt={title} className="product-img" loading="lazy" />
          ) : (
            <div className="product-img d-flex align-items-center justify-content-center text-muted">
              No image
            </div>
          )}
        </Link>
        {hasDiscount && (
          <Badge bg="danger" className="position-absolute top-0 start-0 m-2">
            -{Math.round(discountPercentage)}%
          </Badge>
        )}
        {availabilityStatus && (
          <Badge
            bg={stockVariant(availabilityStatus)}
            className="position-absolute top-0 end-0 m-2"
          >
            {availabilityStatus}
          </Badge>
        )}
      </div>

      <Card.Body className="d-flex flex-column">
        <small className="text-uppercase text-muted">
          {brand || prettyCategory(category)}
        </small>
        <Card.Title as="h6" className="product-title mt-1">
          <Link to={`/products/${id}`} className="text-decoration-none text-dark">
            {title}
          </Link>
        </Card.Title>

        <Rating value={rating} />

        <div className="mt-2 mb-3">
          <span className="fs-5 fw-bold text-primary">
            {formatPrice(finalPrice(price, discountPercentage))}
          </span>
          {hasDiscount && (
            <small className="text-muted text-decoration-line-through ms-2">
              {formatPrice(price)}
            </small>
          )}
        </div>

        <div className="mt-auto d-flex gap-2">
          <Button as={Link} to={`/products/${id}`} size="sm" variant="primary" className="flex-grow-1">
            <FaEye className="me-1" /> View
          </Button>
          {showActions && (
            <>
              <Button size="sm" variant="outline-secondary" onClick={() => onEdit?.(product)} title="Edit">
                <FaEdit />
              </Button>
              <Button size="sm" variant="outline-danger" onClick={() => onDelete?.(product)} title="Delete">
                <FaTrash />
              </Button>
            </>
          )}
        </div>
      </Card.Body>
    </Card>
  );
};

export default ProductCard;
