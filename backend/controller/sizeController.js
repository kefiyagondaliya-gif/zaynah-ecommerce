import Size from "../model/sizeModel.js";
import slugify from "../utilities/slugify.js";

// CREATE SIZE
export const createSize = async (req, res) => {
  try {
    const { sizeName, displayOrder, status } = req.body;

    if (!sizeName) {
      return res.status(400).json({ message: "Size name is required" });
    }

    let slug = slugify(sizeName);
    let slugExists = await Size.findOne({ slug });
    let count = 1;

    while (slugExists) {
      slug = `${slugify(sizeName)}-${count}`;
      slugExists = await Size.findOne({ slug });
      count++;
    }

    const size = await Size.create({
      sizeName,
      slug,
      displayOrder,
      status,
    });

    res.status(201).json({ success: true, data: size });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// GET ALL SIZES
export const getSizes = async (req, res) => {
  try {
    const sizes = await Size.find().sort({ displayOrder: 1, createdAt: -1 });
    res.json({ success: true, data: sizes });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// GET SIZE BY ID
export const getSizeById = async (req, res) => {
  try {
    const size = await Size.findById(req.params.id);

    if (!size) {
      return res.status(404).json({ message: "Size not found" });
    }

    res.json({ success: true, data: size });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// UPDATE SIZE
export const updateSize = async (req, res) => {
  try {
    const { sizeName, displayOrder, status } = req.body;

    let updateData = { displayOrder, status };

    if (sizeName) {
      updateData.sizeName = sizeName;
      updateData.slug = slugify(sizeName);
    }

    const size = await Size.findByIdAndUpdate(
      req.params.id,
      updateData,
      { new: true }
    );

    res.json({ success: true, data: size });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// DELETE SIZE
export const deleteSize = async (req, res) => {
  try {
    await Size.findByIdAndDelete(req.params.id);
    res.json({ success: true, message: "Size deleted" });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};