import mongoose from 'mongoose';

const orderItemSchema = new mongoose.Schema(
  {
    productId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Product',
      required: true,
    },
    name: {
      type: String,
      required: true,
    },
    price: {
      type: Number,
      required: true,
    },
    quantity: {
      type: Number,
      required: true,
      min: 1,
    },
    image: {
      type: String,
      default: '',
    },
  },
  { _id: false }
);

const orderSchema = new mongoose.Schema(
  {
    orderNumber: {
      type: String,
      required: true,
      unique: true,
    },
    userId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
    },
    items: {
      type: [orderItemSchema],
      validate: {
        validator: (arr) => Array.isArray(arr) && arr.length > 0,
        message: 'الطلب يجب أن يحتوي على منتج واحد على الأقل',
      },
    },
    totalAmount: {
      type: Number,
      required: true,
      min: 0,
    },
    subtotalAmount: {
      type: Number,
      default: 0,
      min: 0,
    },
    discountAmount: {
      type: Number,
      default: 0,
      min: 0,
    },
    discountLabel: {
      type: String,
      default: '',
    },
    freeGift: {
      type: String,
      default: '',
    },
    deliveryAddress: {
      type: String,
      required: [true, 'عنوان التوصيل مطلوب'],
      trim: true,
    },
    deliveryLat: {
      type: Number,
      default: null,
    },
    deliveryLng: {
      type: Number,
      default: null,
    },
    phone: {
      type: String,
      required: [true, 'رقم الموبايل مطلوب'],
      trim: true,
    },
    notes: {
      type: String,
      trim: true,
      default: '',
    },
    paymentMethod: {
      type: String,
      enum: ['cod'],
      default: 'cod',
    },
    status: {
      type: String,
      enum: ['new', 'preparing', 'out_for_delivery', 'delivered', 'cancelled'],
      default: 'new',
    },
  },
  { timestamps: true }
);

orderSchema.index({ userId: 1, createdAt: -1 });
orderSchema.index({ status: 1, createdAt: -1 });

if (mongoose.models.Order && !mongoose.models.Order.schema.path('discountAmount')) {
  delete mongoose.models.Order;
}

export default mongoose.models.Order || mongoose.model('Order', orderSchema);
