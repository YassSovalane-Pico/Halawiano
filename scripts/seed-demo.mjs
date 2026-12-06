import crypto from 'node:crypto';
import mongoose from 'mongoose';

const MONGODB_URI = process.env.MONGODB_URI || 'mongodb://127.0.0.1:27017/halawiano';
const DEMO_PASSWORD = process.env.DEMO_USER_PASSWORD || 'Demo@1234';

// Schemas with timestamps: false so we can set realistic historical createdAt/updatedAt dates
const userSchema = new mongoose.Schema(
  {
    fullName: String,
    phone: { type: String, unique: true },
    passwordHash: String,
    defaultAddress: String,
    avatar: { type: String, default: '' },
    role: { type: String, default: 'customer' },
    status: { type: String, default: 'active' },
    createdAt: Date,
    updatedAt: Date,
  },
  { timestamps: false }
);

const productSchema = new mongoose.Schema(
  {
    name: String,
    price: Number,
    image: String,
    isAvailable: Boolean,
    soldCount: Number,
  },
  { timestamps: false }
);

const orderItemSchema = new mongoose.Schema(
  {
    productId: mongoose.Schema.Types.ObjectId,
    name: String,
    price: Number,
    quantity: Number,
    image: String,
  },
  { _id: false }
);

const orderSchema = new mongoose.Schema(
  {
    orderNumber: { type: String, unique: true },
    userId: mongoose.Schema.Types.ObjectId,
    items: [orderItemSchema],
    totalAmount: Number,
    deliveryAddress: String,
    phone: String,
    notes: String,
    paymentMethod: { type: String, default: 'cod' },
    status: String,
    createdAt: Date,
    updatedAt: Date,
  },
  { timestamps: false }
);

const auditLogSchema = new mongoose.Schema(
  {
    action: String,
    actorId: mongoose.Schema.Types.ObjectId,
    actorRole: String,
    targetType: String,
    targetId: String,
    details: String,
    ip: String,
    createdAt: Date,
    updatedAt: Date,
  },
  { timestamps: false }
);

const counterSchema = new mongoose.Schema({
  _id: String,
  seq: Number,
});

const User = mongoose.models.User || mongoose.model('User', userSchema);
const Product = mongoose.models.Product || mongoose.model('Product', productSchema);
const Order = mongoose.models.Order || mongoose.model('Order', orderSchema);
const AuditLog = mongoose.models.AuditLog || mongoose.model('AuditLog', auditLogSchema);
const Counter = mongoose.models.Counter || mongoose.model('Counter', counterSchema);

async function hashScryptPassword(password) {
  const salt = crypto.randomBytes(16).toString('hex');
  const derivedKey = await new Promise((resolve, reject) => {
    crypto.scrypt(
      password,
      salt,
      64,
      { N: 16384, r: 8, p: 1, maxmem: 32 * 1024 * 1024 },
      (err, key) => {
        if (err) reject(err);
        else resolve(key);
      }
    );
  });
  return `scrypt$${salt}$${derivedKey.toString('hex')}`;
}

/**
 * Returns a Date offset by `daysAgo` days from local today at `hour:minute` UTC-safe daytime
 * (using hours 09..19 local / 07..17 UTC ensures UTC date matches local date for dailySales chart).
 */
function daysAgoAt(daysAgo, hour = 14, minute = 0) {
  const now = new Date();
  const d = new Date(now.getFullYear(), now.getMonth(), now.getDate(), hour, minute, 0, 0);
  d.setDate(d.getDate() - daysAgo);
  return d;
}

const DEMO_CUSTOMERS = [
  {
    fullName: 'سارة محمود عبد الرحمن',
    phone: '01012340001',
    defaultAddress: '18 شارع عباس العقاد، مدينة نصر، القاهرة',
    status: 'active',
    joinedDaysAgo: 28,
  },
  {
    fullName: 'أحمد طارق السعيد',
    phone: '01012340002',
    defaultAddress: '42 شارع 9، المعادي، القاهرة',
    status: 'active',
    joinedDaysAgo: 25,
  },
  {
    fullName: 'نورهان خالد حسن',
    phone: '01012340003',
    defaultAddress: '7 شارع البرازيل، الزمالك، القاهرة',
    status: 'active',
    joinedDaysAgo: 21,
  },
  {
    fullName: 'كريم عادل مصطفى',
    phone: '01112340004',
    defaultAddress: '105 شارع جامعة الدول العربية، المهندسين، الجيزة',
    status: 'active',
    joinedDaysAgo: 18,
  },
  {
    fullName: 'مريم يوسف حنا',
    phone: '01212340005',
    defaultAddress: 'كمبوند ميفيدا، شارع التسعين الجنوبي، التجمع الخامس',
    status: 'active',
    joinedDaysAgo: 15,
  },
  {
    fullName: 'عمر حسام الدين',
    phone: '01512340006',
    defaultAddress: '14 ميدان المساحة، الدقي، الجيزة',
    status: 'active',
    joinedDaysAgo: 12,
  },
  {
    fullName: 'ياسمين أشرف فؤاد',
    phone: '01012340007',
    defaultAddress: '23 شارع بغداد، الكوربة، مصر الجديدة',
    status: 'active',
    joinedDaysAgo: 9,
  },
  {
    fullName: 'مصطفى جمال علي',
    phone: '01112340008',
    defaultAddress: 'فيلا 12، بيفرلي هيلز، الشيخ زايد، الجيزة',
    status: 'active',
    joinedDaysAgo: 6,
  },
  {
    fullName: 'دينا وائل شوقي',
    phone: '01212340009',
    defaultAddress: '55 شارع فوزي معاذ، سموحة، الإسكندرية',
    status: 'active',
    joinedDaysAgo: 3,
  },
  {
    fullName: 'رامي نبيل فتحي',
    phone: '01012340010',
    defaultAddress: '88 شارع شبرا، روض الفرج، القاهرة',
    status: 'blocked',
    joinedDaysAgo: 19,
  },
];

async function seedDemo() {
  await mongoose.connect(MONGODB_URI);
  console.log('✓ تم الاتصال بقاعدة البيانات:', MONGODB_URI);

  const products = await Product.find().lean();
  if (products.length === 0) {
    console.error('✗ لا توجد منتجات في قاعدة البيانات. شغّل "npm run seed" أولاً.');
    process.exit(1);
  }

  // Helper to resolve product by partial name or fallback index
  const findProd = (keyword, fallbackIdx = 0) =>
    products.find((p) => p.name.includes(keyword)) || products[fallbackIdx % products.length];

  const P = {
    strawberry: findProd('فراولة', 0),
    ganache: findProd('جاناش', 1),
    kunafa: findProd('كنافة', 2),
    basbousa: findProd('بسبوسة', 3),
    donuts: findProd('دوناتس', 4),
    cookies: findProd('كوكيز', 5),
    cheesecake: findProd('تشيز كيك', 6),
    special: findProd('جنجن', 7),
  };

  const adminUser = await User.findOne({ role: 'admin' }).lean();
  const passwordHash = await hashScryptPassword(DEMO_PASSWORD);

  // 1. إنشاء العملاء المتنوعين
  const userByPhone = new Map();
  let createdUsers = 0;

  for (const c of DEMO_CUSTOMERS) {
    let existing = await User.findOne({ phone: c.phone }).lean();
    if (!existing) {
      const joinedAt = daysAgoAt(c.joinedDaysAgo, 11, 30);
      const doc = await User.create({
        fullName: c.fullName,
        phone: c.phone,
        passwordHash,
        defaultAddress: c.defaultAddress,
        avatar: '',
        role: 'customer',
        status: c.status,
        createdAt: joinedAt,
        updatedAt: joinedAt,
      });
      existing = doc.toObject();
      createdUsers += 1;

      await AuditLog.create({
        action: 'USER_REGISTERED',
        actorId: existing._id,
        actorRole: 'customer',
        targetType: 'User',
        targetId: String(existing._id),
        details: `تسجيل عميل جديد: ${c.phone}`,
        ip: '197.54.12.40',
        createdAt: joinedAt,
        updatedAt: joinedAt,
      });

      if (c.status === 'blocked' && adminUser) {
        const blockedAt = daysAgoAt(14, 15, 10);
        await AuditLog.create({
          action: 'USER_STATUS_CHANGED',
          actorId: adminUser._id,
          actorRole: 'admin',
          targetType: 'User',
          targetId: String(existing._id),
          details: `تعديل حالة العميل ${c.fullName} إلى blocked`,
          ip: '127.0.0.1',
          createdAt: blockedAt,
          updatedAt: blockedAt,
        });
      }
    }
    userByPhone.set(c.phone, existing);
  }

  console.log(`✓ العملاء جاهزون (${createdUsers} جدد، ${DEMO_CUSTOMERS.length} إجمالاً)`);

  // 2. تجهيز الطلبات المتنوعة عبر الأسابيع السابقة والأيام السبعة الأخيرة واليوم
  const ORDER_SPECS = [
    // --- منذ 3 إلى 4 أسابيع (أسابيع سابقة) ---
    {
      orderNumber: 'HLW-2001-W4A1',
      phone: '01012340001',
      daysAgo: 26,
      hour: 13,
      minute: 15,
      status: 'delivered',
      notes: 'تورتة عيد ميلاد — يرجى كتابة "كل سنة وأنتِ طيبة يا ليلى"',
      items: [
        { prod: P.strawberry, qty: 1 },
        { prod: P.donuts, qty: 2 },
      ],
    },
    {
      orderNumber: 'HLW-2002-W4B2',
      phone: '01012340002',
      daysAgo: 24,
      hour: 16,
      minute: 40,
      status: 'delivered',
      notes: 'التوصيل أمام البوابة الرئيسية للعمارة',
      items: [
        { prod: P.kunafa, qty: 2 },
        { prod: P.basbousa, qty: 1 },
      ],
    },
    {
      orderNumber: 'HLW-2003-W3C3',
      phone: '01012340003',
      daysAgo: 20,
      hour: 14,
      minute: 20,
      status: 'delivered',
      notes: 'يرجى إرفاق شموع صغيرة مع الطلب',
      items: [
        { prod: P.ganache, qty: 1 },
        { prod: P.cheesecake, qty: 2 },
      ],
    },
    {
      orderNumber: 'HLW-2004-W3D4',
      phone: '01112340004',
      daysAgo: 17,
      hour: 18,
      minute: 5,
      status: 'delivered',
      notes: '',
      items: [
        { prod: P.donuts, qty: 3 },
        { prod: P.cookies, qty: 2 },
      ],
    },
    {
      orderNumber: 'HLW-2005-W3E5',
      phone: '01012340010',
      daysAgo: 16,
      hour: 12,
      minute: 50,
      status: 'cancelled',
      notes: 'لم يرد العميل على المندوب عند الوصول',
      items: [{ prod: P.kunafa, qty: 2 }],
    },

    // --- الأسبوع قبل الماضي / الماضي (من 14 إلى 8 أيام) ---
    {
      orderNumber: 'HLW-2006-W2A6',
      phone: '01212340005',
      daysAgo: 14,
      hour: 15,
      minute: 10,
      status: 'delivered',
      notes: 'تجهيز هدية مع كارت تهنئة',
      items: [
        { prod: P.ganache, qty: 1 },
        { prod: P.cookies, qty: 3 },
      ],
    },
    {
      orderNumber: 'HLW-2007-W2B7',
      phone: '01012340001',
      daysAgo: 13,
      hour: 17,
      minute: 25,
      status: 'delivered',
      notes: '',
      items: [
        { prod: P.basbousa, qty: 2 },
        { prod: P.kunafa, qty: 1 },
      ],
    },
    {
      orderNumber: 'HLW-2008-W2C8',
      phone: '01512340006',
      daysAgo: 11,
      hour: 13,
      minute: 45,
      status: 'delivered',
      notes: 'تغليف محكم للسفر',
      items: [
        { prod: P.cheesecake, qty: 2 },
        { prod: P.donuts, qty: 1 },
      ],
    },
    {
      orderNumber: 'HLW-2009-W2D9',
      phone: '01112340004',
      daysAgo: 10,
      hour: 19,
      minute: 0,
      status: 'cancelled',
      notes: 'طلب العميل الإلغاء لتأجيل العزومة',
      items: [{ prod: P.strawberry, qty: 1 }],
    },
    {
      orderNumber: 'HLW-2010-W1A0',
      phone: '01012340007',
      daysAgo: 8,
      hour: 14,
      minute: 30,
      status: 'delivered',
      notes: '',
      items: [
        { prod: P.kunafa, qty: 2 },
        { prod: P.special, qty: 2 },
      ],
    },

    // --- آخر 7 أيام (لرسم مبيعات آخر 7 أيام يومياً) ---
    {
      orderNumber: 'HLW-2011-D6A1',
      phone: '01012340002',
      daysAgo: 6,
      hour: 12,
      minute: 15,
      status: 'delivered',
      notes: 'توصيل سريع للمكتب',
      items: [
        { prod: P.donuts, qty: 2 },
        { prod: P.cookies, qty: 2 },
      ],
    },
    {
      orderNumber: 'HLW-2012-D5B2',
      phone: '01112340008',
      daysAgo: 5,
      hour: 16,
      minute: 20,
      status: 'delivered',
      notes: 'عزومة عائلية',
      items: [
        { prod: P.strawberry, qty: 1 },
        { prod: P.kunafa, qty: 1 },
        { prod: P.basbousa, qty: 1 },
      ],
    },
    {
      orderNumber: 'HLW-2013-D4C3',
      phone: '01212340005',
      daysAgo: 4,
      hour: 15,
      minute: 0,
      status: 'delivered',
      notes: '',
      items: [
        { prod: P.cheesecake, qty: 3 },
        { prod: P.special, qty: 2 },
      ],
    },
    {
      orderNumber: 'HLW-2014-D3D4',
      phone: '01012340003',
      daysAgo: 3,
      hour: 18,
      minute: 10,
      status: 'delivered',
      notes: 'بدون صوص إضافي على الجاناش',
      items: [
        { prod: P.ganache, qty: 1 },
        { prod: P.cookies, qty: 1 },
      ],
    },
    {
      orderNumber: 'HLW-2015-D2E5',
      phone: '01212340009',
      daysAgo: 2,
      hour: 14,
      minute: 50,
      status: 'delivered',
      notes: 'التواصل واتساب عند الوصول',
      items: [
        { prod: P.donuts, qty: 2 },
        { prod: P.cheesecake, qty: 1 },
      ],
    },
    {
      orderNumber: 'HLW-2016-D1F6',
      phone: '01112340008',
      daysAgo: 1,
      hour: 13,
      minute: 30,
      status: 'delivered',
      notes: '',
      items: [
        { prod: P.kunafa, qty: 2 },
        { prod: P.basbousa, qty: 2 },
      ],
    },
    {
      orderNumber: 'HLW-2017-D1G7',
      phone: '01212340005',
      daysAgo: 1,
      hour: 19,
      minute: 20,
      status: 'preparing',
      notes: 'تجهيز لمناسبة صباح الغد',
      items: [
        { prod: P.strawberry, qty: 1 },
        { prod: P.cheesecake, qty: 2 },
      ],
    },

    // --- طلبات اليوم (تشمل طلبات مُسلّمة + طلبات لسه قيد التنفيذ وجديدة) ---
    {
      orderNumber: 'HLW-2018-T0A1',
      phone: '01012340001',
      daysAgo: 0,
      hour: 10,
      minute: 15,
      status: 'delivered',
      notes: 'إفطار المكتب الصباحي',
      items: [
        { prod: P.donuts, qty: 3 },
        { prod: P.cookies, qty: 2 },
      ],
    },
    {
      orderNumber: 'HLW-2019-T0B2',
      phone: '01012340002',
      daysAgo: 0,
      hour: 12,
      minute: 40,
      status: 'out_for_delivery',
      notes: 'الاتصال قبل الوصول بـ 10 دقائق',
      items: [
        { prod: P.ganache, qty: 1 },
        { prod: P.special, qty: 3 },
      ],
    },
    {
      orderNumber: 'HLW-2020-T0C3',
      phone: '01512340006',
      daysAgo: 0,
      hour: 13,
      minute: 55,
      status: 'out_for_delivery',
      notes: 'الدور الثالث شقة 6',
      items: [
        { prod: P.kunafa, qty: 1 },
        { prod: P.cheesecake, qty: 2 },
      ],
    },
    {
      orderNumber: 'HLW-2021-T0D4',
      phone: '01012340001',
      daysAgo: 0,
      hour: 15,
      minute: 10,
      status: 'preparing',
      notes: 'كتابة اسم "آدم" على التورتة',
      items: [
        { prod: P.strawberry, qty: 1 },
        { prod: P.cookies, qty: 2 },
      ],
    },
    {
      orderNumber: 'HLW-2022-T0E5',
      phone: '01012340003',
      daysAgo: 0,
      hour: 16,
      minute: 25,
      status: 'new',
      notes: 'طلب جديد لمناسبة عائلية مساء اليوم',
      items: [
        { prod: P.ganache, qty: 1 },
        { prod: P.donuts, qty: 1 },
        { prod: P.cheesecake, qty: 1 },
      ],
    },
    {
      orderNumber: 'HLW-2023-T0F6',
      phone: '01112340004',
      daysAgo: 0,
      hour: 17,
      minute: 5,
      status: 'new',
      notes: 'يرجى إرسال شوك ومناديل إضافية',
      items: [
        { prod: P.kunafa, qty: 2 },
        { prod: P.basbousa, qty: 1 },
      ],
    },
    {
      orderNumber: 'HLW-2024-T0G7',
      phone: '01012340007',
      daysAgo: 0,
      hour: 17,
      minute: 45,
      status: 'new',
      notes: 'أول طلبية تجربة لبوكس الكوكيز وجنجن',
      items: [
        { prod: P.cookies, qty: 3 },
        { prod: P.special, qty: 4 },
      ],
    },
  ];

  let insertedOrders = 0;
  const soldIncrementMap = new Map();

  for (const spec of ORDER_SPECS) {
    const exists = await Order.findOne({ orderNumber: spec.orderNumber }).lean();
    if (exists) continue;

    const customer = userByPhone.get(spec.phone);
    if (!customer) continue;

    const items = spec.items.map(({ prod, qty }) => ({
      productId: prod._id,
      name: prod.name,
      price: prod.price,
      quantity: qty,
      image: prod.image || '',
    }));

    const totalAmount = items.reduce((sum, it) => sum + it.price * it.quantity, 0);
    const createdAt = daysAgoAt(spec.daysAgo, spec.hour, spec.minute);
    const updatedAt =
      spec.status === 'new'
        ? createdAt
        : new Date(createdAt.getTime() + 45 * 60 * 1000);

    const orderDoc = await Order.create({
      orderNumber: spec.orderNumber,
      userId: customer._id,
      items,
      totalAmount,
      deliveryAddress: customer.defaultAddress,
      phone: customer.phone,
      notes: spec.notes,
      paymentMethod: 'cod',
      status: spec.status,
      createdAt,
      updatedAt,
    });

    insertedOrders += 1;

    if (spec.status !== 'cancelled') {
      for (const it of items) {
        const key = it.productId.toString();
        soldIncrementMap.set(key, (soldIncrementMap.get(key) || 0) + it.quantity);
      }
    }

    // تسجيل تفاعلات وتحديثات حالة الطلب في سجل التدقيق
    if (adminUser && spec.status !== 'new') {
      await AuditLog.create({
        action: 'ORDER_STATUS_CHANGED',
        actorId: adminUser._id,
        actorRole: 'admin',
        targetType: 'Order',
        targetId: String(orderDoc._id),
        details: `تحديث حالة الطلب ${spec.orderNumber} إلى ${spec.status}`,
        ip: '127.0.0.1',
        createdAt: updatedAt,
        updatedAt,
      });
    }
  }

  // تحديث مبيعات الأصناف بناءً على الطلبات المضافة فقط
  if (soldIncrementMap.size > 0) {
    await Product.bulkWrite(
      Array.from(soldIncrementMap.entries()).map(([id, qty]) => ({
        updateOne: {
          filter: { _id: new mongoose.Types.ObjectId(id) },
          update: { $inc: { soldCount: qty } },
        },
      }))
    );
  }

  // تحديث العداد حتى لا يحدث تضارب مع أرقام الطلبات الجديدة من الواجهة
  if (insertedOrders > 0) {
    await Counter.findOneAndUpdate(
      { _id: 'orderNumber' },
      { $inc: { seq: insertedOrders } },
      { upsert: true }
    );
  }

  // إضافة أحداث تفاعل متنوعة (تسجيل دخول ناجح ومحاولات فاشلة) إذا لم تُسجل مسبقاً
  const demoLoginLogsCount = await AuditLog.countDocuments({
    details: { $regex: /^\[تفاعل تجريبي\]/ },
  });
  if (demoLoginLogsCount === 0) {
    const sampleEvents = [
      {
        action: 'LOGIN_SUCCESS',
        actorId: userByPhone.get('01012340001')?._id || null,
        actorRole: 'customer',
        targetType: 'User',
        targetId: String(userByPhone.get('01012340001')?._id || ''),
        details: '[تفاعل تجريبي] تسجيل دخول ناجح للعميلة سارة محمود',
        ip: '197.54.18.22',
        createdAt: daysAgoAt(0, 15, 2),
      },
      {
        action: 'LOGIN_SUCCESS',
        actorId: userByPhone.get('01012340003')?._id || null,
        actorRole: 'customer',
        targetType: 'User',
        targetId: String(userByPhone.get('01012340003')?._id || ''),
        details: '[تفاعل تجريبي] تسجيل دخول ناجح للعميلة نورهان خالد',
        ip: '156.201.44.9',
        createdAt: daysAgoAt(0, 16, 18),
      },
      {
        action: 'LOGIN_FAILED',
        actorId: null,
        actorRole: 'anonymous',
        targetType: 'Auth',
        targetId: '01012340010',
        details: '[تفاعل تجريبي] محاولة دخول لحساب موقوف: 01012340010',
        ip: '41.233.19.77',
        createdAt: daysAgoAt(2, 18, 45),
      },
      {
        action: 'LOGIN_FAILED',
        actorId: null,
        actorRole: 'anonymous',
        targetType: 'Auth',
        targetId: '01112340004',
        details: '[تفاعل تجريبي] كلمة مرور غير صحيحة للرقم 01112340004',
        ip: '197.60.11.5',
        createdAt: daysAgoAt(4, 12, 10),
      },
    ];

    await AuditLog.insertMany(
      sampleEvents.map((ev) => ({ ...ev, updatedAt: ev.createdAt }))
    );
  }

  // ملخص نهائي
  const [totalUsers, totalOrders, statusAgg] = await Promise.all([
    User.countDocuments({ role: 'customer' }),
    Order.countDocuments(),
    Order.aggregate([{ $group: { _id: '$status', count: { $sum: 1 } } }]),
  ]);

  console.log(`✓ تم إدراج ${insertedOrders} طلب جديد بنجاح`);
  console.log(`• إجمالي العملاء الآن: ${totalUsers}`);
  console.log(`• إجمالي الطلبات الآن: ${totalOrders}`);
  console.log('• توزيع الحالات:', Object.fromEntries(statusAgg.map((s) => [s._id, s.count])));
  console.log(`• كلمة المرور الموحدة لحسابات العملاء التجريبية: ${DEMO_PASSWORD}`);

  await mongoose.disconnect();
}

seedDemo().catch((err) => {
  console.error('خطأ أثناء إنشاء البيانات التجريبية:', err);
  process.exit(1);
});
