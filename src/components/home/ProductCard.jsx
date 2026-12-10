
import { useNavigate } from "react-router-dom";
import { useCart } from "../../context/CartContext";
import { useWishlist } from "../../context/WishlistContext";
import { Heart, ShoppingBag } from "lucide-react";
import { toast } from "react-toastify";

function ProductCard({ id, image, name, price, tall = false }) {
  const { addItem } = useCart();
  const { toggle, isLiked } = useWishlist();
  const navigate = useNavigate();

  const checkLogin = () => {
    if (!localStorage.getItem("token")) {
      toast.error("Please login first!");
      return false;
    }
    return true;
  };

  // Convert "$12,500" into 12500 for MongoDB
  const numericPrice = Number(String(price).replace(/[^0-9.]/g, ""));

  const product = {
    id,
    image,
    name,
    price: numericPrice,
  };

  const liked = isLiked(id);

  const handleWishlist = async () => {
    if (!checkLogin()) return;

    const success = await toggle(product);

    if (success) {
      toast.success(
        liked ? "Removed from wishlist" : "Added to wishlist"
      );
    }
  };

  const handleAddToCart = async () => {
    if (!checkLogin()) return;

    await addItem(product);
  };

  const handleBuyNow = async () => {
    if (!checkLogin()) return;

    const success = await addItem(product, 1, false);

    if (success) {
      navigate("/checkout");
    }
  };

  return (
    <article className="group text-center">
      <div
        className={`relative flex items-center justify-center border border-neutral-200 bg-white ${tall ? "h-[400px] md:h-[470px]" : "h-[316px]"
          }`}
      >
        <button
          onClick={handleWishlist}
          aria-label="Add to wishlist"
          className="absolute right-4 top-4 z-10 cursor-pointer text-gold"
        >
          <Heart
            size={tall ? 22 : 16}
            fill={liked ? "currentColor" : "none"}
          />
        </button>

        <img
          src={image}
          alt={name}
          className={`object-contain ${tall ? "h-[300px]" : "h-[230px]"
            }`}
        />

        {/* Buttons appear when hovering over the image */}
        <div className="absolute inset-x-8 bottom-5 hidden items-center gap-2 group-hover:flex">
          <button
            onClick={handleBuyNow}
            className="h-[30px] flex-1 cursor-pointer bg-gold text-[10px] font-medium uppercase"
          >
            Buy Now
          </button>

          <button
            onClick={handleAddToCart}
            aria-label="Add to cart"
            className="flex h-[30px] w-[30px] cursor-pointer items-center justify-center border border-neutral-200 bg-white"
          >
            <ShoppingBag size={14} />
          </button>
        </div>
      </div>

      <h3 className="mt-4 text-[13px] tracking-wide">
        {name}
      </h3>

      <p className="mt-1 text-[13px] text-neutral-500">
        {price}
      </p>
    </article>
  );
}

export default ProductCard;
