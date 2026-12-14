import { useDispatch, useSelector } from "react-redux";
import toast from "react-hot-toast";
import { BsHeart, BsHeartFill } from "react-icons/bs";
import { selectIsInWishlist, toggleWishlist } from "../redux/wishlistSlice";


const WishlistButton = ({ product, withLabel = false }) => {
    const dispatch = useDispatch();
    const isInWishlist = useSelector(selectIsInWishlist(product.id));

    const handleClick = () => {
        dispatch(toggleWishlist(product));

        if (!isInWishlist) {
            toast("Removed from wishlist");
        } else {
            toast.success("Added to wishlist");
        }
    };


    const Icon = isInWishlist ? BsHeartFill : BsHeart;

    if (withLabel) {
        return (
            <button
                type="button"
                className="btn btn-outline-danger btn-lg"
                aria-pressed={isInWishlist}
                onClick={handleClick}
            >
                <Icon className="me-2" />
                {isInWishlist ? "In wishlist" : "Add to wishlist"}
            </button>
        );
    }

    return (
        <button
            type="button"
            className="btn btn-light rounded-circle shadow-sm wishlist-btn"
            aria-label={isInWishlist ? "Remove from wishlist" : "Add to wishlist"}
            aria-pressed={isInWishlist}
            onClick={handleClick}
        >
            <Icon className ={isInWishlist ? "text-danger" : "text-secondary"} />

        </button>
    );

};

export default WishlistButton;   