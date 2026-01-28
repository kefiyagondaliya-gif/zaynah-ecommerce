import Cart from "../model/cartModel.js";

/**
 * GET USER CART
 */
export const getCart = async (req, res) => {
  try {
    const cart = await Cart.findOne({ user: req.user._id })
      .populate('items.product')
      .populate('items.variant');

    if (!cart) {
      return res.json({
        success: true,
        data: []
      });
    }

    res.json({
      success: true,
      data: cart.items
    });
  } catch (error) {
    console.error("Get cart error:", error);
    res.status(500).json({
      success: false,
      message: "Failed to get cart"
    });
  }
};

/**
 * SYNC CART (Save entire cart from frontend)
 */
export const syncCart = async (req, res) => {
  try {
    const userId = req.user._id;
    const { items } = req.body;

    if (!Array.isArray(items)) {
      return res.status(400).json({
        success: false,
        message: "Items must be an array"
      });
    }

    let cart = await Cart.findOne({ user: userId });

    if (!cart) {
      cart = new Cart({
        user: userId,
        items: items
      });
    } else {
      cart.items = items;
    }

    await cart.save();

    res.json({
      success: true,
      message: "Cart synced successfully",
      data: cart
    });
  } catch (error) {
    console.error("Sync cart error:", error);
    res.status(500).json({
      success: false,
      message: "Failed to sync cart"
    });
  }
};

/**
 * ADD TO CART
 */
export const addToCart = async (req, res) => {
  try {
    const userId = req.user._id;
    const { productId, variantId, quantity, price } = req.body;

    let cart = await Cart.findOne({ user: userId });

    if (!cart) {
      cart = new Cart({
        user: userId,
        items: [{
          product: productId,
          variant: variantId,
          quantity,
          price
        }]
      });
    } else {
      // Check if item already exists
      const existingIndex = cart.items.findIndex(
        item => item.variant?.toString() === variantId
      );

      if (existingIndex > -1) {
        // Update quantity
        cart.items[existingIndex].quantity += quantity;
      } else {
        // Add new item
        cart.items.push({
          product: productId,
          variant: variantId,
          quantity,
          price
        });
      }
    }

    await cart.save();

    res.json({
      success: true,
      message: "Added to cart",
      data: cart
    });
  } catch (error) {
    console.error("Add to cart error:", error);
    res.status(500).json({
      success: false,
      message: "Failed to add to cart"
    });
  }
};

/**
 * REMOVE FROM CART
 */
export const removeFromCart = async (req, res) => {
  try {
    const userId = req.user._id;
    const { variantId } = req.body;

    const cart = await Cart.findOne({ user: userId });

    if (!cart) {
      return res.status(404).json({
        success: false,
        message: "Cart not found"
      });
    }

    cart.items = cart.items.filter(
      item => item.variant?.toString() !== variantId
    );

    await cart.save();

    res.json({
      success: true,
      message: "Removed from cart",
      data: cart
    });
  } catch (error) {
    console.error("Remove from cart error:", error);
    res.status(500).json({
      success: false,
      message: "Failed to remove from cart"
    });
  }
};

/**
 * CLEAR CART
 */
export const clearCart = async (req, res) => {
  try {
    const userId = req.user._id;

    const cart = await Cart.findOne({ user: userId });

    if (!cart) {
      return res.json({
        success: true,
        message: "Cart is already empty"
      });
    }

    cart.items = [];
    await cart.save();

    res.json({
      success: true,
      message: "Cart cleared"
    });
  } catch (error) {
    console.error("Clear cart error:", error);
    res.status(500).json({
      success: false,
      message: "Failed to clear cart"
    });
  }
};

