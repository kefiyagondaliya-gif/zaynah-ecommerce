import Variant from "../model/varientModel.js";
import deleteFiles from "../utilities/deleteFIles.js";

// CREATE VARIANT
export const createVariant = async (req, res) => {
    try {
        const { product, color, size, sku, price, stock, status } = req.body;

        if (!product || !color || !sku || !price) {
            return res.status(400).json({
                message: "Product, color, SKU, and price are required",
            });
        }

        // ✅ stock validation
        if (stock !== undefined && stock < 0) {
            return res.status(400).json({
                message: "Stock cannot be negative",
            });
        }

        // ✅ prepare data object
        const variantData = {
            product,
            color,
            sku: sku.toUpperCase(),
            price,
            stock,
            status,
        };

        // ✅ optional size handling (VERY IMPORTANT)
        if (size && size !== "") {
            variantData.size = size;
        } else {
            variantData.size = null;
        }

        // ✅ duplicate check (null-safe)
        const existingVariant = await Variant.findOne({
            product,
            color,
            size: variantData.size,
        });

        if (existingVariant) {
            return res.status(400).json({
                message: "Variant with this product-color-size already exists",
            });
        }

        // ✅ images
        variantData.images = req.files
            ? req.files.map((file) => file.path)
            : [];

        const variant = await Variant.create(variantData);

        await variant.populate([
            { path: "product", select: "productName" },
            { path: "color", select: "colorName colorCode" },
            { path: "size", select: "sizeName" },
        ]);

        res.status(201).json({ success: true, data: variant });
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};


// GET ALL VARIANTS
export const getVariants = async (req, res) => {
    try {
        const { product, color, size, search } = req.query;

        let query = {};

        if (product) query.product = product;
        if (color) query.color = color;
        if (size) query.size = size;
        if (search) query.sku = { $regex: search, $options: 'i' };

        const variants = await Variant.find(query)
            .populate('product', 'productName slug')
            .populate('color', 'colorName colorCode')
            .populate('size', 'sizeName')
            .sort({ createdAt: -1 });

        res.json({ success: true, data: variants });
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};

// GET VARIANT BY ID
export const getVariantById = async (req, res) => {
    try {
        const variant = await Variant.findById(req.params.id)
            .populate('product', 'productName slug category brand')
            .populate('color', 'colorName colorCode')
            .populate('size', 'sizeName');

        if (!variant) {
            return res.status(404).json({ message: "Variant not found" });
        }

        res.json({ success: true, data: variant });
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};

// GET VARIANTS BY PRODUCT
export const getVariantsByProduct = async (req, res) => {
    try {
        const variants = await Variant.find({
            product: req.params.productId,
            status: 'active'
        })
            .populate('color', 'colorName colorCode')
            .populate('size', 'sizeName')
            .sort({ createdAt: -1 });

        res.json({ success: true, data: variants });
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};

// UPDATE VARIANT
export const updateVariant = async (req, res) => {
    try {
        const { id } = req.params;

        const existingVariant = await Variant.findById(id);
        if (!existingVariant) {
            return res.status(404).json({ message: "Variant not found" });
        }

        const {
            product,
            color,
            size,
            sku,
            price,
            stock,
            status
        } = req.body;

        let updateData = {};

        if (product) updateData.product = product;
        if (color) updateData.color = color;
        if (sku) updateData.sku = sku.toUpperCase();
        if (price !== undefined) updateData.price = price;
        if (stock !== undefined) updateData.stock = stock;
        if (status) updateData.status = status;

        // ✅ size handling
        if (size === "") {
            updateData.size = null;
        } else if (size) {
            updateData.size = size;
        }

        // ❌ stock validation
        if (stock !== undefined && stock < 0) {
            return res.status(400).json({ message: "Stock cannot be negative" });
        }

        // ✅ IMAGE REPLACEMENT
        if (req.files && req.files.length > 0) {
            // 🔥 delete old images
            if (existingVariant.images?.length > 0) {
                deleteFiles(existingVariant.images);
            }

            updateData.images = req.files.map(file => file.path);
        }

        const updatedVariant = await Variant.findByIdAndUpdate(
            id,
            updateData,
            { new: true }
        )
            .populate("product", "productName")
            .populate("color", "colorName colorCode")
            .populate("size", "sizeName");

        res.json({ success: true, data: updatedVariant });

    } catch (error) {
        console.error("Update Variant Error:", error);
        res.status(500).json({ message: error.message });
    }
};


// DELETE VARIANT
export const deleteVariant = async (req, res) => {
    try {
        const variant = await Variant.findById(req.params.id);

        if (!variant) {
            return res.status(404).json({ message: "Variant not found" });
        }

        // 🔥 delete images first
        if (variant.images?.length > 0) {
            deleteFiles(variant.images);
        }

        await variant.deleteOne();

        res.json({
            success: true,
            message: "Variant deleted successfully"
        });
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};

// UPDATE VARIANT STOCK (for order processing)
export const updateVariantStock = async (req, res) => {
    try {
        const { quantity } = req.body;

        if (!quantity || quantity <= 0) {
            return res.status(400).json({ message: "Quantity must be greater than 0" });
        }
        if (size === "") {
            updateData.size = null;
        } else if (size) {
            updateData.size = size;
        }

        const variant = await Variant.findById(req.params.id);

        if (!variant) {
            return res.status(404).json({ message: "Variant not found" });
        }

        if (variant.stock < quantity) {
            return res.status(400).json({
                message: "Insufficient stock",
                available: variant.stock,
            });
        }

        variant.stock -= quantity;
        await variant.save();

        res.json({
            success: true,
            message: "Stock updated",
            newStock: variant.stock,
        });
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};
