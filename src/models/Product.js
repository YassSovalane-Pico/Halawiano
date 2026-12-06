import mongoose from 'mongoose';

const productSchema = new mongoose.Schema(
  {
    name: {
      type: String,
      required: [true, 'اسم الحلوى مطلوب'],
      trim: true,
    },
    description: {
      type: String,
      trim: true,
      default: '',
    },
    price: {
      type: Number,
      required: [true, 'السعر مطلوب'],
      min: [1, 'السعر يجب أن يكون أكبر من صفر'],
    },
    image: {
      type: String,
      default: '',
    },
    categoryId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Category',
      required: [true, 'القسم مطلوب'],
    },
    isAvailable: {
      type: Boolean,
      default: true,
    },
    soldCount: {
      type: Number,
      default: 0,
    },
  },
  { timestamps: true }
);

productSchema.index({ categoryId: 1, isAvailable: -1, soldCount: -1, createdAt: -1 });
productSchema.index({ isAvailable: 1, soldCount: -1 });

export default mongoose.models.Product ||
  mongoose.model('Product', productSchema);
