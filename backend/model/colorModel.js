import mongoose from 'mongoose';

const colorSchema = new mongoose.Schema(
  {
    colorName: {
      type: String,
      required: [true, 'Color name is required'],
      trim: true,
    },
    colorCode: {
      type: String,
      required: [true, 'Color code is required'],
      trim: true,
      // Hex color code like #FF5733
    },
    slug: {
      type: String,
      required: true,
      unique: true,
      lowercase: true,
    },
    status: {
      type: String,
      enum: ['active', 'inactive'],
      default: 'active',
    },
  },
  {
    timestamps: true,
  }
);

const Color = mongoose.model('Color', colorSchema);

export default Color;