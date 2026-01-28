import Brand from "../model/brandModel.js";
import slugify from "../utilities/slugify.js";
import fs from "fs";
import path from 'path';

// CREATE BRAND
export const createBrand = async (req, res) => {
  try {
    const { brandName, status } = req.body;

    if (!brandName) {
      return res.status(400).json({ message: "Brand name is required" });
    }
    const logo = req.file ? req.file.filename : "";

    let slug = slugify(brandName);
    let slugExists = await Brand.findOne({ slug });
    let count = 1;

    while (slugExists) {
      slug = `${slugify(brandName)}-${count}`;
      slugExists = await Brand.findOne({ slug });
      count++;
    }

    const brand = await Brand.create({
      brandName,
      slug,
      status,
      logo
    });

    res.status(201).json({ success: true, data: brand });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// GET BRANDS
export const getBrands = async (req, res) => {
  try {
    const { search = "" } = req.query;

    let query = {};

    if (search) {
      query.$or = [
        { brandName: { $regex: search, $options: "i" } },
        { slug: { $regex: search, $options: "i" } }
      ]
    }
    const brands = await Brand.find(query).sort({ createdAt: -1 });
    res.json({ success: true, data: brands });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// UPDATE BRAND
export const updateBrand = async (req, res) => {
  try {
    const { brandName, status } = req.body;

    const brand = await Brand.findById(req.params.id);
    if (!brand) {
      return res.status(404).json({ message: "Brand not found" });
    }

    if (brandName) {
      brand.brandName = brandName;
      brand.slug = slugify(brandName);
    }

    if (status) {
      brand.status = status;
    }
    if (req.file) {
      // Delete old logo if exists
      if (brand.logo) {
        const oldPath = path.join("uploads/brands", brand.logo);
        if (fs.existsSync(oldPath)) fs.unlinkSync(oldPath);
      }

      // Assign new logo
      brand.logo = req.file.filename;
    }
    // if req.file is not sent, do nothing, keep old logo

    await brand.save();

    res.json({ success: true, data: brand });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// DELETE BRAND
export const deleteBrand = async (req, res) => {
  try {
    const brand = await Brand.findById(req.params.id);

    if (brand?.logo) {
      const filePath = path.join("uploads/brands", brand.logo);
      if (fs.existsSync(filePath)) fs.unlinkSync(filePath);
    }

    await Brand.findByIdAndDelete(req.params.id);
    res.json({ success: true, message: "Brand deleted" });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};
