import mongoose from 'mongoose';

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
  },
  { timestamps: true }
);

export default mongoose.models.StoreSettings ||
  mongoose.model('StoreSettings', storeSettingsSchema);
