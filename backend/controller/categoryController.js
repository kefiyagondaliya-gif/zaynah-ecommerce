import Category from "../model/categoryModel.js";
import slugify from "../utilities/slugify.js";

// CREATE CATEGORY
export const createCategory = async (req, res) => {
  try {
    const { categoryName, parentCategory, status } = req.body;

    if (!categoryName) {
      return res.status(400).json({ message: "Category name is required" });
    }

    let slug = slugify(categoryName);
    let slugExists = await Category.findOne({ slug });
    let count = 1;

    while (slugExists) {
      slug = `${slugify(categoryName)}-${count}`;
      slugExists = await Category.findOne({ slug });
      count++;
    }

    const category = await Category.create({
      categoryName,
      slug,
      parentCategory: parentCategory ? parentCategory : null,
      status,
    });

    res.status(201).json({
      success: true,
      data: category,
    });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// GET ALL CATEGORIES
export const getCategories = async (req, res) => {
  try {
    const { search = "" } = req.query;
    let query = {};
    if (search) {
      query.$or = [
        { categoryName: { $regex: search, $options: "i" } },
        { slug: { $regex: search, $options: "i" } }
      ]
    }
    const categories = await Category.find(query)
      .populate("parentCategory", "categoryName")
      .sort({ createdAt: -1 });

    res.json({ success: true, data: categories });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// GET CATEGORY BY ID
export const getCategoryById = async (req, res) => {
  try {
    const category = await Category.findById(req.params.id);

    if (!category) {
      return res.status(404).json({ message: "Category not found" });
    }

    res.json({ success: true, data: category });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// UPDATE CATEGORY
export const updateCategory = async (req, res) => {
  try {
    const { categoryName, parentCategory, status } = req.body;

    let updateData = {
      status,
      parentCategory: parentCategory ? parentCategory : null,
    };

    if (categoryName) {
      updateData.categoryName = categoryName;

      // 🔥 Handle unique slug on update
      let slug = slugify(categoryName);
      let slugExists = await Category.findOne({
        slug,
        _id: { $ne: req.params.id },
      });

      let count = 1;
      while (slugExists) {
        slug = `${slugify(categoryName)}-${count}`;
        slugExists = await Category.findOne({
          slug,
          _id: { $ne: req.params.id },
        });
        count++;
      }

      updateData.slug = slug;
    }

    const category = await Category.findByIdAndUpdate(
      req.params.id,
      updateData,
      { new: true }
    );

    res.json({ success: true, data: category });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// DELETE CATEGORY
export const deleteCategory = async (req, res) => {
  try {
    await Category.findByIdAndDelete(req.params.id);
    res.json({ success: true, message: "Category deleted" });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};
