import { Link } from "react-router-dom";
import { useDispatch, useSelector } from "react-redux";
import toast from "react-hot-toast";
import { BsBoxSeam, BsCartPlus, BsHeart, BsTrash } from "react-icons/bs";
import { removeFromWishlist, selectWishlistItems } from "../redux/wishlistSlice";
import { useCart } from "../contexts/CartContext";
import { formatPrice, getDiscountPercent } from "../utils/formatters";

/* ---------- One wishlist card (only used on this page) ---------- */

const WishlistCard = ({ item, disabled, onMoveToCart, onRemove }) => {
  const discount = getDiscountPercent(item.price, item.mrp);

  return (
    <div className="card h-100 border-0 shadow-sm product-card">
      <div className="position-relative">
        {discount > 0 && (
          <span className="badge bg-danger position-absolute top-0 start-0 m-2">
            {discount}% OFF
          </span>
        )}
        <Link to={`/products/${item.id}`}>
          {item.image ? (
            <img
              src={item.image}
              alt={item.name}
              className="card-img-top product-img"
              loading="lazy"
            />
          ) : (
            <div className="product-img d-flex align-items-center justify-content-center bg-light text-secondary fs-1">
              <BsBoxSeam />
            </div>
          )}
        </Link>
      </div>

      <div className="card-body d-flex flex-column">
        <Link
          to={`/products/${item.id}`}
          className="text-decoration-none text-reset"
        >
          <h6 className="card-title product-title">{item.name}</h6>
        </Link>

        <div className="mt-auto">
          <span className="fw-bold">{formatPrice(item.price)}</span>
          {discount > 0 && (
            <small className="text-muted text-decoration-line-through ms-2">
              {formatPrice(item.mrp)}
            </small>
          )}
        </div>
      </div>

      <div className="card-footer bg-white border-0 pt-0 d-flex gap-2">
        <button
          type="button"
          className="btn btn-primary btn-sm flex-grow-1"
          disabled={disabled}
          onClick={onMoveToCart}
        >
          <BsCartPlus className="me-1" />
          Move to cart
        </button>
        <button
          type="button"
          className="btn btn-outline-danger btn-sm"
          aria-label="Remove from wishlist"
          onClick={onRemove}
        >
          <BsTrash />
        </button>
      </div>
    </div>
  );
};

/* ---------- The page ---------- */

const Wishlist = () => {
  const dispatch = useDispatch();
  const items = useSelector(selectWishlistItems);
  const { addItem, updating } = useCart();

  const handleMoveToCart = async (item) => {
    const success = await addItem(item.id, 1);

    if (success) {
      dispatch(removeFromWishlist(item.id));
    }
  };

  const handleRemove = (item) => {
    dispatch(removeFromWishlist(item.id));
    toast("Removed from wishlist");
  };

  if (items.length === 0) {
    return (
      <div className="container py-5 text-center">
        <BsHeart className="display-1 text-secondary mb-3" />
        <h4>Your wishlist is empty</h4>
        <p className="text-muted">Tap the heart on any product to save it here.</p>
        <Link to="/products" className="btn btn-primary">
          Browse products
        </Link>
      </div>
    );
  }

  return (
    <div className="container py-4">
      <h3 className="mb-3">
        My Wishlist <small className="text-muted fs-6">({items.length} items)</small>
      </h3>

      <div className="row g-3">
        {items.map((item) => (
          <div className="col-6 col-md-4 col-lg-3" key={item.id}>
            <WishlistCard
              item={item}
              disabled={updating}
              onMoveToCart={() => handleMoveToCart(item)}
              onRemove={() => handleRemove(item)}
            />
          </div>
        ))}
      </div>
    </div>
  );
};

export default Wishlist;