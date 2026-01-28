import Product from "../model/productModel.js";
import slugify from "../utilities/slugify.js";
import deleteFiles from "../utilities/deleteFIles.js";
import fs from "fs";
import path from "path";
// CREATE PRODUCT
export const createProduct = async (req, res) => {
  try {
    const {
      productName,
      category,
      brand,
      price,
      discount,
      stock,
      description,
      status,
    } = req.body;

    if (!productName || !category || !brand || !price) {
      return res
        .status(400)
        .json({ message: "Required fields missing" });
    }

    // Stock validation
    if (stock !== undefined && stock < 0) {
      return res.status(400).json({ message: "Stock cannot be negative" });
    }

    let slug = slugify(productName);
    let exists = await Product.findOne({ slug });
    let count = 1;

    while (exists) {
      slug = `${slugify(productName)}-${count}`;
      exists = await Product.findOne({ slug });
      count++;
    }

    const finalPrice =
      discount && discount > 0
        ? price - (price * discount) / 100
        : price;

    const images = req.files
      ? req.files.map((file) => file.path)
      : [];

    const product = await Product.create({
      productName,
      slug,
      category,
      brand,
      price,
      discount,
      finalPrice,
      stock,
      description,
      images,
      status,
    });

    res.status(201).json({ success: true, data: product });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// GET ALL PRODUCTS
// GET ALL PRODUCTS WITH PAGINATION
export const getProducts = async (req, res) => {
  try {
    const {
      search = "",
      category,
      brand,
      minPrice,
      maxPrice,
      sort = "newest",
      page = 1,
      limit = 12,
    } = req.query;

    const query = {};

    if (search) {
      query.$or = [
        { productName: { $regex: search, $options: "i" } },
        { slug: { $regex: search, $options: "i" } },
      ];
    }

    if (category) query.category = category;
    if (brand) query.brand = brand;
    if (minPrice) query.finalPrice = { $gte: parseFloat(minPrice) };
    if (maxPrice)
      query.finalPrice = { ...(query.finalPrice || {}), $lte: parseFloat(maxPrice) };

    // Sorting
    let sortOption = { createdAt: -1 }; // newest by default
    if (sort === "priceAsc") sortOption = { finalPrice: 1 };
    if (sort === "priceDesc") sortOption = { finalPrice: -1 };

    const skip = (parseInt(page) - 1) * parseInt(limit);
    const total = await Product.countDocuments(query);

    const products = await Product.find(query)
      .populate("category", "categoryName")
      .populate("brand", "brandName")
      .sort(sortOption)
      .skip(skip)
      .limit(parseInt(limit));

    res.json({
      success: true,
      data: products,
      page: parseInt(page),
      totalPages: Math.ceil(total / parseInt(limit)),
      totalItems: total,
    });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// GET PRODUCT BY ID
export const getProductById = async (req, res) => {
  try {
    const product = await Product.findById(req.params.id)
      .populate("category", "categoryName")
      .populate("brand", "brandName");

    if (!product) {
      return res
        .status(404)
        .json({ message: "Product not found" });
    }

    res.json({ success: true, data: product });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// UPDATE PRODUCT
export const updateProduct = async (req, res) => {
  try {
    const existingProduct = await Product.findById(req.params.id);

    if (!existingProduct) {
      return res.status(404).json({ message: "Product not found" });
    }

    const updateData = { ...req.body };

    if (updateData.productName) {
      updateData.slug = slugify(updateData.productName);
    }

    if (updateData.price) {
      const discount = updateData.discount || 0;
      updateData.finalPrice =
        updateData.price - (updateData.price * discount) / 100;
    }

    // Stock validation
    if (updateData.stock !== undefined && updateData.stock < 0) {
      return res.status(400).json({ message: "Stock cannot be negative" });
    }

    if (req.files && req.files.length > 0) {
      updateData.images = req.files.map((file) => file.path);
    }

    const product = await Product.findByIdAndUpdate(
      req.params.id,
      updateData,
      { new: true }
    );
    if (req.files && req.files.length > 0) {
      // delete OLD images
      if (existingProduct.images && existingProduct.images.length > 0) {
        deleteFiles(existingProduct.images);
      }

      // set NEW images
      updateData.images = req.files.map((file) => file.path);
    }

    res.json({ success: true, data: product });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// DELETE PRODUCT
export const deleteProduct = async (req, res) => {
  try {
    // 1️⃣ Get product first
    const product = await Product.findById(req.params.id);

    if (!product) {
      return res.status(404).json({ message: "Product not found" });
    }

    // 2️⃣ Delete product images
    if (product.images && product.images.length > 0) {
      deleteFiles(product.images);
    }

    // 3️⃣ Delete product from DB
    await Product.findByIdAndDelete(req.params.id);

    res.json({
      success: true,
      message: "Product deleted",
    });
  } catch (error) {
    res.status(500).json(`error in delete product ${error}`);
  }
};
