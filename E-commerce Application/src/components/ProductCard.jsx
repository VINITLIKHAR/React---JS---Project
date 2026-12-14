import { Link } from "react-router-dom";
import { BsCartPlus } from "react-icons/bs";
import { formatPrice, getDiscountPercent } from "../utils/formatters";
import { useCart } from "../contexts/CartContext";
import WishlistButton from "./WishlistButton";

const ProductCard = ({ product }) => {
  const { addItem, updating } = useCart();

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
        <div className="position-absolute top-0 end-0 m-2">
          <WishlistButton product={product} />
        </div>
        {isOutOfStock && (
          <span className="badge bg-secondary position-absolute bottom-0 start-0 m-2">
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

      <div className="card-footer bg-white border-0 pt-0 d-flex gap-2">
        <Link
          to={`/products/${product.id}`}
          className="btn btn-outline-primary btn-sm flex-grow-1"
        >
          View details
        </Link>
        <button
          type="button"
          className="btn btn-primary btn-sm"
          aria-label="Add to cart"
          disabled={isOutOfStock || updating}
          onClick={() => addItem(product.id, 1)}
        >
          <BsCartPlus />
        </button>
      </div>
    </div>
  );
};

export default ProductCard;