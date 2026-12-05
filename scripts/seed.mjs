import mongoose from 'mongoose';
import bcrypt from 'bcryptjs';

const MONGODB_URI = process.env.MONGODB_URI || 'mongodb://127.0.0.1:27017/halawiano';

const userSchema = new mongoose.Schema(
  {
    fullName: String,
    phone: { type: String, unique: true },
    passwordHash: String,
    defaultAddress: String,
    role: { type: String, default: 'customer' },
    status: { type: String, default: 'active' },
  },
  { timestamps: true }
);

const categorySchema = new mongoose.Schema(
  {
    name: { type: String, unique: true },
    slug: { type: String, unique: true },
    image: String,
    isActive: { type: Boolean, default: true },
    sortOrder: { type: Number, default: 0 },
  },
  { timestamps: true }
);

const productSchema = new mongoose.Schema(
  {
    name: String,
    description: String,
    price: Number,
    image: String,
    categoryId: { type: mongoose.Schema.Types.ObjectId, ref: 'Category' },
    isAvailable: { type: Boolean, default: true },
    soldCount: { type: Number, default: 0 },
  },
  { timestamps: true }
);

const User = mongoose.models.User || mongoose.model('User', userSchema);
const Category = mongoose.models.Category || mongoose.model('Category', categorySchema);
const Product = mongoose.models.Product || mongoose.model('Product', productSchema);

async function seed() {
  await mongoose.connect(MONGODB_URI);
  console.log('✓ تم الاتصال بقاعدة البيانات:', MONGODB_URI);

  // 1. إنشاء حساب الأدمن الأول إذا لم يكن موجوداً
  const existingAdmin = await User.findOne({ role: 'admin' });
  if (!existingAdmin) {
    const adminPhone = process.env.SEED_ADMIN_PHONE || '01000000000';
    const adminPass = process.env.SEED_ADMIN_PASSWORD || 'admin123456';
    const passwordHash = await bcrypt.hash(adminPass, 10);

    await User.create({
      fullName: 'أدمن حلويانو',
      phone: adminPhone,
      passwordHash,
      defaultAddress: 'الإدارة الرئيسية',
      role: 'admin',
      status: 'active',
    });

    console.log('✓ تم إنشاء حساب الأدمن:');
    console.log('  رقم الموبايل:', adminPhone);
    console.log('  كلمة المرور:', adminPass);
  } else {
    console.log('• حساب الأدمن موجود بالفعل:', existingAdmin.phone);
  }

  // 2. إضافة أقسام ومنتجات مبدئية لتجربة المتجر فوراً
  const categoryCount = await Category.countDocuments();
  if (categoryCount === 0) {
    const categories = await Category.insertMany([
      { name: 'تورت وكيك', slug: 'cakes', sortOrder: 1, isActive: true },
      { name: 'حلويات شرقية', slug: 'oriental', sortOrder: 2, isActive: true },
      { name: 'دوناتس', slug: 'donuts', sortOrder: 3, isActive: true },
      { name: 'كوكيز وبراونيز', slug: 'cookies', sortOrder: 4, isActive: true },
      { name: 'تشيز كيك', slug: 'cheesecake', sortOrder: 5, isActive: true },
    ]);
    console.log(`✓ تم إضافة ${categories.length} أقسام مبدئية`);

    const bySlug = Object.fromEntries(categories.map((c) => [c.slug, c._id]));

    const products = await Product.insertMany([
      {
        name: 'تورتة فراولة وكريمة فانيليا',
        description: 'إسفنجة فانيليا هشة مع طبقات كريمة خفيفة وقطع فراولة طازجة.',
        price: 380,
        image: '/images/products/strawberry-cake.jpg',
        categoryId: bySlug.cakes,
        isAvailable: true,
        soldCount: 14,
      },
      {
        name: 'تورتة شوكولاتة جاناش',
        description: 'كيك شوكولاتة غني مغطى بجاناش الشوكولاتة الداكنة.',
        price: 420,
        image: '/images/products/chocolate-ganache-cake.jpg',
        categoryId: bySlug.cakes,
        isAvailable: true,
        soldCount: 19,
      },
      {
        name: 'كنافة بالمانجو والقشطة',
        description: 'كنافة ذهبية مقرمشة محشوة قشطة طازجة وقطع مانجو طبيعي.',
        price: 220,
        image: '/images/products/mango-kunafa.jpg',
        categoryId: bySlug.oriental,
        isAvailable: true,
        soldCount: 25,
      },
      {
        name: 'بسبوسة بالبندق (كيلو)',
        description: 'بسبوسة مرملة بالسمن البلدي مزينة بالبندق المحمص.',
        price: 190,
        image: '/images/products/hazelnut-basbousa.jpg',
        categoryId: bySlug.oriental,
        isAvailable: true,
        soldCount: 11,
      },
      {
        name: 'بوكس دوناتس مشكل (6 قطع)',
        description: 'تشكيلة دوناتس طرية بصوص الشوكولاتة والفراولة والفستق.',
        price: 165,
        image: '/images/products/glazed-donuts-box.jpg',
        categoryId: bySlug.donuts,
        isAvailable: true,
        soldCount: 30,
      },
      {
        name: 'كوكيز شوكولاتة دبل تشيب',
        description: 'كوكيز طري من الداخل ومقرمش من الأطراف بقطع الشوكولاتة.',
        price: 95,
        image: '/images/products/double-chip-cookies.jpg',
        categoryId: bySlug.cookies,
        isAvailable: true,
        soldCount: 22,
      },
      {
        name: 'تشيز كيك توت أزرق',
        description: 'طبقة بسكويت مقرمشة مع كريمة تشيز غنية وصوص توت.',
        price: 145,
        image: '/images/products/blueberry-cheesecake.jpg',
        categoryId: bySlug.cheesecake,
        isAvailable: true,
        soldCount: 16,
      },
    ]);
    console.log(`✓ تم إضافة ${products.length} حلويات مبدئية`);
  }

  await mongoose.disconnect();
  console.log('✓ اكتملت تهيئة البيانات بنجاح');
}

seed().catch((err) => {
  console.error('خطأ أثناء تهيئة البيانات:', err);
  process.exit(1);
});
