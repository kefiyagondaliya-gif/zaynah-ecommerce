import Wishlist from "../model/wishlistModel.js";

/**
 * TOGGLE WISHLIST
 */
export const toggleWishlist = async (req, res) => {
  try {
    const userId = req.user._id;
    const { productId } = req.body;

    if (!productId) {
      return res.status(400).json({
        success: false,
        message: "Product ID required"
      });
    }

    let wishlist = await Wishlist.findOne({ user: userId });

    if (!wishlist) {
      wishlist = await Wishlist.create({
        user: userId,
        products: [productId]
      });

      return res.json({
        success: true,
        message: "Added to wishlist",
        data: wishlist
      });
    }

    const alreadyExists = wishlist.products.includes(productId);

    if (alreadyExists) {
      wishlist.products = wishlist.products.filter(
        id => id.toString() !== productId
      );
    } else {
      wishlist.products.push(productId);
    }

    await wishlist.save();

    res.json({
      success: true,
      message: alreadyExists ? "Removed from wishlist" : "Added to wishlist",
      data: wishlist
    });

  } catch (error) {
    console.error("Wishlist error:", error);
    res.status(500).json({
      success: false,
      message: "Wishlist operation failed"
    });
  }
};

/**
 * GET USER WISHLIST
 */
export const getWishlist = async (req, res) => {
  try {
    const wishlist = await Wishlist.findOne({ user: req.user._id }).populate("products");

    res.json({
      success: true,
      data: wishlist ? wishlist.products : []
    });
  } catch (error) {
    res.status(500).json(`error in getwishlist:${error}`);
  }
};
