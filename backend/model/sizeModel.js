import mongoose from 'mongoose';

const sizeSchema = new mongoose.Schema(
  {
    sizeName: {
      type: String,
      required: [true, 'Size name is required'],
      trim: true,
    },
    slug: {
      type: String,
      required: true,
      unique: true,
      lowercase: true,
    },
    displayOrder: {
      type: Number,
      default: 0,
      // Used for sorting sizes (XS=1, S=2, M=3, L=4, XL=5, etc.)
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

const Size = mongoose.model('Size', sizeSchema);

export default Size;