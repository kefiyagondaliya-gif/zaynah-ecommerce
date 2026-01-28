import Color from "../model/colorModel.js";
import slugify from "../utilities/slugify.js";

// CREATE COLOR
export const createColor = async (req, res) => {
  try {
    const { colorName, colorCode, status } = req.body;

    if (!colorName || !colorCode) {
      return res.status(400).json({ message: "Color name and code are required" });
    }

    let slug = slugify(colorName);
    let slugExists = await Color.findOne({ slug });
    let count = 1;

    while (slugExists) {
      slug = `${slugify(colorName)}-${count}`;
      slugExists = await Color.findOne({ slug });
      count++;
    }

    const color = await Color.create({
      colorName,
      colorCode,
      slug,
      status,
    });

    res.status(201).json({ success: true, data: color });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// GET ALL COLORS
export const getColors = async (req, res) => {
  try {
      const { search = "" } = req.query;
    let query = {};
    if (search) {
      query.$or = [
        { colorName: { $regex: search, $options: "i" } },
        { colorCode: { $regex: search, $options: "i" } },
        { slug: { $regex: search, $options: "i" } }
      ]
    }
    const colors = await Color.find().sort({ createdAt: -1 });
    res.json({ success: true, data: colors });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// GET COLOR BY ID
export const getColorById = async (req, res) => {
  try {
    const color = await Color.findById(req.params.id);

    if (!color) {
      return res.status(404).json({ message: "Color not found" });
    }

    res.json({ success: true, data: color });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// UPDATE COLOR
export const updateColor = async (req, res) => {
  try {
    const { colorName, colorCode, status } = req.body;

    let updateData = { colorCode, status };

    if (colorName) {
      updateData.colorName = colorName;
      updateData.slug = slugify(colorName);
    }

    const color = await Color.findByIdAndUpdate(
      req.params.id,
      updateData,
      { new: true }
    );

    res.json({ success: true, data: color });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// DELETE COLOR
export const deleteColor = async (req, res) => {
  try {
    await Color.findByIdAndDelete(req.params.id);
    res.json({ success: true, message: "Color deleted" });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};