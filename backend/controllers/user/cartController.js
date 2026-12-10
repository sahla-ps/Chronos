
const Cart = require("../../models/cartSchema");

const addToCart = async (req, res) => {
  try {
    const { productId, name, price, image, qty = 1 } = req.body;

    if (!productId || !name || price == null || !image) {
      return res.status(400).json({
        success: false,
        message: "Product details are required",
      });
    }

    if (!Number.isInteger(Number(qty)) || Number(qty) < 1) {
      return res.status(400).json({
        success: false,
        message: "Invalid quantity",
      });
    }

    let cart = await Cart.findOne({ user: req.userId });

    if (!cart) {
      cart = new Cart({ user: req.userId, items: [] });
    }

    const existingItem = cart.items.find(
      (item) => item.productId === Number(productId)
    );

    if (existingItem) {
      existingItem.qty += Number(qty);
    } else {
      cart.items.push({
        productId: Number(productId),
        name,
        price: Number(price),
        image,
        qty: Number(qty),
      });
    }

    await cart.save();

    return res.status(200).json({
      success: true,
      message: "Product added to cart",
      cart,
    });
  } catch (error) {
    console.error("Add to cart error:", error);
    res.status(500).json({
      success: false,
      message: "Unable to add product to cart",
    });
  }
};

const getCart = async (req, res) => {
  try {
    const cart = await Cart.findOne({ user: req.userId });

    res.status(200).json({
      success: true,
      items: cart ? cart.items : [],
    });
  } catch (error) {
    console.error("Get cart error:", error);
    res.status(500).json({
      success: false,
      message: "Unable to fetch cart",
    });
  }
};

const updateCartQuantity = async (req, res) => {
  try {
    const { productId, qty } = req.body;

    if (!Number.isInteger(Number(qty)) || Number(qty) < 1) {
      return res.status(400).json({
        success: false,
        message: "Invalid quantity",
      });
    }

    const cart = await Cart.findOne({ user: req.userId });

    if (!cart) {
      return res.status(404).json({
        success: false,
        message: "Cart not found",
      });
    }

    const item = cart.items.find(
      (item) => item.productId === Number(productId)
    );

    if (!item) {
      return res.status(404).json({
        success: false,
        message: "Product not found in cart",
      });
    }

    item.qty = Number(qty);
    await cart.save();

    res.status(200).json({
      success: true,
      items: cart.items,
    });
  } catch (error) {
    console.error("Update cart error:", error);
    res.status(500).json({
      success: false,
      message: "Unable to update cart",
    });
  }
};

const removeFromCart = async (req, res) => {
  try {
    const productId = Number(req.params.productId);

    const cart = await Cart.findOne({ user: req.userId });

    if (!cart) {
      return res.status(404).json({
        success: false,
        message: "Cart not found",
      });
    }

    cart.items = cart.items.filter(
      (item) => item.productId !== productId
    );

    await cart.save();

    res.status(200).json({
      success: true,
      items: cart.items,
    });
  } catch (error) {
    console.error("Remove cart item error:", error);
    res.status(500).json({
      success: false,
      message: "Unable to remove cart item",
    });
  }
};

module.exports = {
  addToCart,
  getCart,
  updateCartQuantity,
  removeFromCart,
};
