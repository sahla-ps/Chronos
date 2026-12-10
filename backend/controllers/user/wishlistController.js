
const Wishlist = require("../../models/wishlistSchema");

const toggleWishlist = async (req, res) => {
  try {
    const { productId, name, price, image } = req.body;

    if (!productId || !name || price == null || !image) {
      return res.status(400).json({
        success: false,
        message: "Product details are required",
      });
    }

    let wishlist = await Wishlist.findOne({ user: req.userId });

    if (!wishlist) {
      wishlist = new Wishlist({ user: req.userId, items: [] });
    }

    const existingItem = wishlist.items.find(
      (item) => item.productId === Number(productId)
    );

    let action;

    if (existingItem) {
      wishlist.items = wishlist.items.filter(
        (item) => item.productId !== Number(productId)
      );
      action = "removed";
    } else {
      wishlist.items.push({
        productId: Number(productId),
        name,
        price: Number(price),
        image,
      });
      action = "added";
    }

    await wishlist.save();

    res.status(200).json({
      success: true,
      action,
      items: wishlist.items,
    });
  } catch (error) {
    console.error("Wishlist error:", error);
    res.status(500).json({
      success: false,
      message: "Unable to update wishlist",
    });
  }
};

const getWishlist = async (req, res) => {
  try {
    const wishlist = await Wishlist.findOne({ user: req.userId });

    res.status(200).json({
      success: true,
      items: wishlist ? wishlist.items : [],
    });
  } catch (error) {
    console.error("Get wishlist error:", error);
    res.status(500).json({
      success: false,
      message: "Unable to fetch wishlist",
    });
  }
};

const removeFromWishlist = async (req, res) => {
  try {
    const productId = Number(req.params.productId);

    const wishlist = await Wishlist.findOne({ user: req.userId });

    if (!wishlist) {
      return res.status(404).json({
        success: false,
        message: "Wishlist not found",
      });
    }

    wishlist.items = wishlist.items.filter(
      (item) => item.productId !== productId
    );

    await wishlist.save();

    res.status(200).json({
      success: true,
      items: wishlist.items,
    });
  } catch (error) {
    console.error("Remove wishlist error:", error);
    res.status(500).json({
      success: false,
      message: "Unable to remove wishlist item",
    });
  }
};

module.exports = {
  toggleWishlist,
  getWishlist,
  removeFromWishlist,
};
