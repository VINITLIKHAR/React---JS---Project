import { Link } from "react-router-dom";
import { formatPrice, getDiscountPercent } from "../utils/formatters";

const ProductCard = ({ product }) => {
  const discount = getDiscountPercent(product.price, product.mrp);
  const isOutOfStock = product.stock === 0 || product.in_stock === false;

  return (
    <div className="card h-100 border-0 shadow-sm product-card">
      <div className="position-relative">
        {discount > 0 && (
          <span className="badge bg-danger position-absolute top-0 start-0 m-2">
            {discount}% OFF
          </span>
        )}
        {isOutOfStock && (
          <span className="badge bg-secondary position-absolute top-0 end-0 m-2">
            Out of stock
          </span>
        )}
        <img
          src={product.image}
          alt={product.name}
          className="card-img-top product-img"
          loading="lazy"
        />
      </div>

      <div className="card-body d-flex flex-column">
        <h6 className="card-title product-title">{product.name}</h6>

        <div className="mt-auto">
          <span className="fw-bold">{formatPrice(product.price)}</span>
          {discount > 0 && (
            <small className="text-muted text-decoration-line-through ms-2">
              {formatPrice(product.mrp)}
            </small>
          )}
        </div>
      </div>

      <div className="card-footer bg-white border-0 pt-0">
        <Link
          to={`/products/${product.id}`}
          className="btn btn-outline-primary btn-sm w-100"
        >
          View details
        </Link>
      </div>
    </div>
  );
};

export default ProductCard;