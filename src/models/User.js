import mongoose from 'mongoose';

const userSchema = new mongoose.Schema(
  {
    fullName: {
      type: String,
      required: [true, 'الاسم بالكامل مطلوب'],
      trim: true,
      minlength: [2, 'الاسم يجب أن يكون حرفين على الأقل'],
    },
    phone: {
      type: String,
      required: [true, 'رقم الموبايل مطلوب'],
      unique: true,
      trim: true,
    },
    passwordHash: {
      type: String,
      required: true,
    },
    defaultAddress: {
      type: String,
      trim: true,
      default: '',
    },
    avatar: {
      type: String,
      trim: true,
      default: '',
    },
    role: {
      type: String,
      enum: ['customer', 'admin'],
      default: 'customer',
    },
    status: {
      type: String,
      enum: ['active', 'blocked'],
      default: 'active',
    },
  },
  { timestamps: true }
);

if (mongoose.models.User && !mongoose.models.User.schema.path('avatar')) {
  delete mongoose.models.User;
}

export default mongoose.models.User || mongoose.model('User', userSchema);
