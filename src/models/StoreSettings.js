import mongoose from 'mongoose';

const promoBundleSchema = new mongoose.Schema(
  {
    id: { type: String, required: true, trim: true },
    badge: { type: String, trim: true, default: '' },
    highlight: { type: String, trim: true, default: '' },
    title: { type: String, required: true, trim: true },
    description: { type: String, trim: true, default: '' },
    image: { type: String, trim: true, default: '' },
    categoryHref: { type: String, trim: true, default: '/menu' },
    productIds: [{ type: mongoose.Schema.Types.ObjectId, ref: 'Product' }],
    targetQty: { type: Number, default: 3, min: 1 },
    isActive: { type: Boolean, default: true },
  },
  { _id: false }
);

const storeSettingsSchema = new mongoose.Schema(
  {
    key: {
      type: String,
      default: 'default',
      unique: true,
    },
    whatsappPhone: {
      type: String,
      trim: true,
      default: '',
    },
    offersEnabled: {
      type: Boolean,
      default: true,
    },
    tier1MinQty: { type: Number, default: 3, min: 1 },
    tier1DiscountPct: { type: Number, default: 10, min: 0, max: 90 },
    tier2MinQty: { type: Number, default: 5, min: 1 },
    tier2DiscountPct: { type: Number, default: 15, min: 0, max: 90 },
    tier3MinQty: { type: Number, default: 7, min: 1 },
    tier3DiscountPct: { type: Number, default: 20, min: 0, max: 90 },
    giftMinQty: { type: Number, default: 4, min: 1 },
    giftLabel: {
      type: String,
      trim: true,
      default: 'كوكيز شوكولاتة دبل تشيب (هدية مجانية)',
    },
    giftWrapMinAmount: { type: Number, default: 500, min: 0 },
    promoBundles: {
      type: [promoBundleSchema],
      default: [],
    },
  },
  { timestamps: true }
);

export default mongoose.models.StoreSettings ||
  mongoose.model('StoreSettings', storeSettingsSchema);
