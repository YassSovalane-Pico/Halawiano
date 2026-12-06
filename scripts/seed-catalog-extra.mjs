import { connectDB } from '../src/lib/db.js';
import Category from '../src/models/Category.js';
import Product from '../src/models/Product.js';

const EXTRA_PRODUCTS = [
  // تورت وكيك (cakes)
  {
    categorySlug: 'cakes',
    name: 'تورتة ريد فيلفيت بالكريمة',
    description:
      'طبقات مخملية غنية بالكاكاو الأحمر الفاخر محشوة بكريمة التشيز الفانيليا الخفيفة.',
    price: 395,
    image: '/images/products/red-velvet-cake.jpg',
    soldCount: 28,
  },
  {
    categorySlug: 'cakes',
    name: 'تيراميسو إيطالي كلاسيك',
    description:
      'كيك إسفنجي مشرب بالقهوة المختصة مع كريمة الماسكاربوني المخفوقة ورشة كاكاو داكن.',
    price: 360,
    image: '/images/products/tiramisu-cake.jpg',
    soldCount: 24,
  },
  {
    categorySlug: 'cakes',
    name: 'تورتة فستق وكراميل مملح',
    description:
      'طبقات فستق حلبي محمص مع صوص الكراميل المملح الذهبي وكريمة الزبدة الناعمة.',
    price: 450,
    image: '/images/products/pistachio-caramel-cake.jpg',
    soldCount: 19,
  },

  // حلويات شرقية (oriental)
  {
    categorySlug: 'oriental',
    name: 'بقلاوة بالفستق الحلبي (نصف كيلو)',
    description:
      'رقائق جلاش مقرمشة بالسمن البلدي محشوة فستق حلبي أخضر فاخر ومُسقاة بشربات خفيف.',
    price: 260,
    image: '/images/products/pistachio-baklava.jpg',
    soldCount: 41,
  },
  {
    categorySlug: 'oriental',
    name: 'كنافة نابلسية بالجبن الساخن',
    description:
      'كنافة ناعمة مقرمشة محشوة بالجبنة العكاوي الذائبة ورشة فستق أخضر وشربات الورد.',
    price: 210,
    image: '/images/products/nabulsi-kunafa.jpg',
    soldCount: 33,
  },
  {
    categorySlug: 'oriental',
    name: 'طاجن أم علي بالمكسرات والقشطة',
    description:
      'رقائق ميل فوي مخبوزة في الحليب المحلى والفانيليا مع القشطة الطازجة والمكسرات المحمصة.',
    price: 135,
    image: '/images/products/om-ali-dessert.jpg',
    soldCount: 29,
  },

  // دوناتس (donuts)
  {
    categorySlug: 'donuts',
    name: 'دوناتس كراميل مملح (4 قطع)',
    description:
      'أربع قطع دوناتس هشة مغطاة بطبقة كراميل مملح لامع ورشة ملح بحري خفيف.',
    price: 130,
    image: '/images/products/salted-caramel-donuts.jpg',
    soldCount: 27,
  },
  {
    categorySlug: 'donuts',
    name: 'دوناتس محشية نوتيلا (4 قطع)',
    description:
      'دوناتس طرية محشوة بكريمة الشوكولاتة والبندق الغنية ومزينة بخطوط الجاناش.',
    price: 145,
    image: '/images/products/nutella-donuts.jpg',
    soldCount: 34,
  },
  {
    categorySlug: 'donuts',
    name: 'دوناتس فستق وشوكولاتة بيضاء (4 قطع)',
    description:
      'مزيج الشوكولاتة البيضاء البلجيكية والفستق الحلبي المجروش على عجينة مخبوزة طازجاً.',
    price: 155,
    image: '/images/products/pistachio-donuts.jpg',
    soldCount: 22,
  },
  {
    categorySlug: 'donuts',
    name: 'دوناتس قرفة وسكر ذهبي (6 قطع)',
    description:
      'ست قطع دوناتس خفيفة مغلفة بمزيج السكر الذهبي والقرفة السيلانية الدافئة.',
    price: 140,
    image: '/images/products/cinnamon-donuts.jpg',
    soldCount: 25,
  },

  // كوكيز وبراونيز (cookies)
  {
    categorySlug: 'cookies',
    name: 'براونيز دارك تشوكليت بالبندق',
    description:
      'قطع براونيز فادج كثيفة بالشوكولاتة الداكنة 70% والبندق المحمص بطعم غني.',
    price: 125,
    image: '/images/products/hazelnut-brownies.jpg',
    soldCount: 38,
  },
  {
    categorySlug: 'cookies',
    name: 'كوكيز ريد فيلفيت بالشوكولاتة البيضاء',
    description:
      'كوكيز مخبوزة طازجاً بعجينة الكاكاو المخملي وقطع الشوكولاتة البيضاء الكريمية.',
    price: 105,
    image: '/images/products/red-velvet-cookies.jpg',
    soldCount: 21,
  },
  {
    categorySlug: 'cookies',
    name: 'كوكيز لوتس محشي كراميل',
    description:
      'كوكيز هشة من الخارج محشوة بقلب كريمي دافئ من زبدة بسكويت اللوتس المتبّل.',
    price: 115,
    image: '/images/products/lotus-stuffed-cookies.jpg',
    soldCount: 31,
  },
  {
    categorySlug: 'cookies',
    name: 'بوكس ميني كوكيز مشكل (12 قطعة)',
    description:
      'علبة ضيافة أنيقة تضم 12 قطعة ميني كوكيز بالشوكولاتة الداكنة والحليب والفانيليا.',
    price: 185,
    image: '/images/products/mini-cookies-box.jpg',
    soldCount: 26,
  },

  // تشيز كيك (cheesecake)
  {
    categorySlug: 'cheesecake',
    name: 'سان سيباستيان تشيز كيك بالجاناش',
    description:
      'تشيز كيك إسباني محمر الحواف بقلب كريمي ذائب يُقدم مع جاناش الشوكولاتة الساخن.',
    price: 175,
    image: '/images/products/san-sebastian-cheesecake.jpg',
    soldCount: 44,
  },
  {
    categorySlug: 'cheesecake',
    name: 'تشيز كيك لوتس بيسكوف',
    description:
      'طبقة بسكويت اللوتس المقرمشة تعلوها كريمة الجبن المخملية وصوص اللوتس الدافئ.',
    price: 155,
    image: '/images/products/lotus-cheesecake.jpg',
    soldCount: 32,
  },
  {
    categorySlug: 'cheesecake',
    name: 'تشيز كيك فستق حلبي',
    description:
      'تشيز كيك بارد بصوص البرالين والفستق الحلبي الطبيعي مع رشة مكسرات محمصة.',
    price: 170,
    image: '/images/products/pistachio-cheesecake.jpg',
    soldCount: 23,
  },
  {
    categorySlug: 'cheesecake',
    name: 'تشيز كيك مانجو وفانيليا',
    description:
      'كريمة تشيز بالفانيليا المدغشقرية مع طبقة بيوريه المانجو الطازج وشرائح الفاكهة.',
    price: 150,
    image: '/images/products/mango-cheesecake.jpg',
    soldCount: 27,
  },
];

async function run() {
  await connectDB();
  const categories = await Category.find({ isActive: true }).lean();
  const catBySlug = new Map(categories.map((c) => [c.slug, c._id]));

  let inserted = 0;
  let updated = 0;

  for (const item of EXTRA_PRODUCTS) {
    const categoryId = catBySlug.get(item.categorySlug);
    if (!categoryId) {
      console.warn(`Category slug missing: ${item.categorySlug}`);
      continue;
    }

    const res = await Product.updateOne(
      { name: item.name },
      {
        $set: {
          description: item.description,
          price: item.price,
          image: item.image,
          categoryId,
          isAvailable: true,
        },
        $setOnInsert: {
          soldCount: item.soldCount,
        },
      },
      { upsert: true }
    );

    if (res.upsertedCount > 0) inserted++;
    else if (res.modifiedCount > 0) updated++;
  }

  const totalProducts = await Product.countDocuments({});
  console.log(
    `Catalog expansion complete: inserted=${inserted}, updated=${updated}, total=${totalProducts}`
  );
  process.exit(0);
}

run().catch((err) => {
  console.error(err);
  process.exit(1);
});
