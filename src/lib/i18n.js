export const DEFAULT_LANG = 'ar';
export const LANG_STORAGE_KEY = 'halawiano_lang';

export const CATEGORY_TRANSLATIONS = {
  cakes: { name: 'Cakes & Gateaux' },
  oriental: { name: 'Oriental Pastries' },
  donuts: { name: 'Artisan Donuts' },
  cookies: { name: 'Cookies & Brownies' },
  cheesecake: { name: 'Cheesecake' },
  'تورت وكيك': { name: 'Cakes & Gateaux' },
  'حلويات شرقية': { name: 'Oriental Pastries' },
  دوناتس: { name: 'Artisan Donuts' },
  'كوكيز وبراونيز': { name: 'Cookies & Brownies' },
  'تشيز كيك': { name: 'Cheesecake' },
};

export const PRODUCT_TRANSLATIONS = {
  'تورتة فراولة وكريمة فانيليا': {
    name: 'Strawberry & Vanilla Cream Cake',
    description:
      'Delicate vanilla sponge layered with fresh strawberries and whipped Madagascar vanilla cream.',
  },
  'تورتة شوكولاتة جاناش': {
    name: 'Belgian Chocolate Ganache Cake',
    description:
      'Rich dark chocolate sponge coated in silky Belgian cocoa ganache and hazelnut praline crunch.',
  },
  'تورتة ريد فيلفيت بالكريمة': {
    name: 'Red Velvet Cream Cheese Cake',
    description:
      'Velvety crimson cocoa layers paired with light whipped cream cheese frosting.',
  },
  'تيراميسو إيطالي كلاسيك': {
    name: 'Classic Italian Tiramisu',
    description:
      'Espresso-soaked sponge layered with whipped mascarpone cream and dark cocoa dusting.',
  },
  'تورتة فستق وكراميل مملح': {
    name: 'Pistachio & Salted Caramel Cake',
    description:
      'Roasted Aleppo pistachio layers drizzled with glossy amber salted caramel and silky buttercream.',
  },
  'كنافة بالمانجو والقشطة': {
    name: 'Mango & Fresh Cream Kunafa',
    description:
      'Crisp golden kunafa pastry layered with fresh cream and ripe sweet mango chunks.',
  },
  'بسبوسة بالبندق (كيلو)': {
    name: 'Roasted Hazelnut Basbousa (1kg)',
    description:
      'Traditional semolina basbousa baked in pure ghee and topped generously with roasted hazelnuts.',
  },
  'بقلاوة بالفستق الحلبي (نصف كيلو)': {
    name: 'Aleppo Pistachio Baklava (500g)',
    description:
      'Crisp golden phyllo layers stuffed with premium green pistachios and lightly glazed with syrup.',
  },
  'كنافة نابلسية بالجبن الساخن': {
    name: 'Warm Cheese Nabulsi Kunafa',
    description:
      'Fine golden kunafa filled with stretchy melted Akkawi cheese, pistachios, and rose syrup.',
  },
  'طاجن أم علي بالمكسرات والقشطة': {
    name: 'Oven-Baked Om Ali with Cream & Nuts',
    description:
      'Flaky mille-feuille baked in sweet vanilla milk with fresh clotted cream and roasted nuts.',
  },
  'بوكس دوناتس مشكل (6 قطع)': {
    name: 'Assorted Glazed Donuts Box (6 pcs)',
    description:
      'Six hand-glazed artisan donuts in chocolate, caramel, pistachio, vanilla, and berry flavors.',
  },
  'دوناتس كراميل مملح (4 قطع)': {
    name: 'Salted Caramel Donuts (4 pcs)',
    description:
      'Four fluffy brioche donuts coated in glossy salted caramel glaze and crisp sea salt flakes.',
  },
  'دوناتس محشية نوتيلا (4 قطع)': {
    name: 'Nutella-Stuffed Donuts (4 pcs)',
    description:
      'Pillow-soft donuts generously filled with rich hazelnut chocolate cream and ganache drizzle.',
  },
  'دوناتس فستق وشوكولاتة بيضاء (4 قطع)': {
    name: 'Pistachio & White Choc Donuts (4 pcs)',
    description:
      'Belgian white chocolate glaze topped with crushed roasted Aleppo pistachios.',
  },
  'دوناتس قرفة وسكر ذهبي (6 قطع)': {
    name: 'Golden Cinnamon Sugar Donuts (6 pcs)',
    description:
      'Six warm airy donuts tossed in fragrant Ceylon cinnamon and golden cane sugar.',
  },
  'كوكيز شوكولاتة دبل تشيب': {
    name: 'Double Chocolate Chip Cookies',
    description:
      'Soft-baked gourmet cocoa cookies loaded with dark and milk Belgian chocolate chunks.',
  },
  'براونيز دارك تشوكليت بالبندق': {
    name: 'Dark Chocolate Hazelnut Brownies',
    description:
      'Dense fudgy 70% dark chocolate brownies studded with roasted hazelnuts.',
  },
  'كوكيز ريد فيلفيت بالشوكولاتة البيضاء': {
    name: 'Red Velvet White-Choc Cookies',
    description:
      'Freshly baked crimson velvet cookies studded with creamy white chocolate chunks.',
  },
  'كوكيز لوتس محشي كراميل': {
    name: 'Lotus Biscoff Stuffed Cookies',
    description:
      'Crisp golden cookies hiding a molten caramelized Lotus cookie butter center.',
  },
  'بوكس ميني كوكيز مشكل (12 قطعة)': {
    name: 'Assorted Mini Cookies Box (12 pcs)',
    description:
      'Elegant 12-piece sharing box of mini dark cocoa, milk chip, and white chocolate cookies.',
  },
  'تشيز كيك توت أزرق': {
    name: 'Blueberry Mirror-Glaze Cheesecake',
    description:
      'Velvety cream cheese over toasted biscuit crust topped with glossy wild blueberry compote.',
  },
  'سان سيباستيان تشيز كيك بالجاناش': {
    name: 'San Sebastian Basque Cheesecake',
    description:
      'Caramelized crust Basque cheesecake with a creamy molten center and warm chocolate ganache.',
  },
  'تشيز كيك لوتس بيسكوف': {
    name: 'Lotus Biscoff Cheesecake',
    description:
      'Crunchy spiced biscuit base topped with smooth cream cheese and warm Lotus glaze.',
  },
  'تشيز كيك فستق حلبي': {
    name: 'Aleppo Pistachio Cheesecake',
    description:
      'Chilled creamy cheesecake finished with emerald pistachio praline glaze and roasted nuts.',
  },
  'تشيز كيك مانجو وفانيليا': {
    name: 'Vanilla & Mango Cheesecake',
    description:
      'Madagascar vanilla bean cheesecake crowned with fresh mango puree and ripe fruit slices.',
  },
};

export const OFFER_TRANSLATIONS = {
  'night-bundle': {
    badge: 'Evening Pack',
    title: 'Royal Evening Trio (3 Items)',
    description: 'Chocolate Ganache Cake + Assorted Donuts Box + Double Chip Cookies with automatic tier savings.',
  },
  'oriental-feast': {
    badge: 'Oriental Feast',
    title: 'Grand Oriental Collection (4 Items + Gift)',
    description: 'Mango Kunafa + Pistachio Baklava + Nabulsi Kunafa + Hazelnut Basbousa with discount & free gift.',
  },
  'choco-lovers': {
    badge: 'Cocoa Lovers',
    title: 'Ganache & Cocoa Reserve Box',
    description: 'Hazelnut Brownies + Nutella Donuts + San Sebastian Cheesecake + Double Chip Cookies.',
  },
  'pistachio-gold': {
    badge: 'Pistachio Elite',
    title: 'Golden Aleppo Pistachio Collection',
    description: 'Pistachio Caramel Cake + Pistachio Cheesecake + Pistachio Donuts + Baklava with free gift wrap.',
  },
  'coffee-cheesecake': {
    badge: 'Coffee Pairing',
    title: 'Coffee & Cheesecake Selection',
    description: 'Classic Tiramisu + Blueberry Cheesecake + Lotus Stuffed Cookies ready for instant checkout.',
  },
  'donuts-party': {
    badge: 'Donuts Deal',
    title: 'Signature Donuts Assortment',
    description: 'Bundle Caramel, Nutella, Pistachio, Cinnamon & Assorted Donuts for automatic Hospitality savings.',
  },
  'celebration-max': {
    badge: 'Occasions Pack',
    title: 'Grand Celebration Box (Max Discount)',
    description: 'Curated 7-piece party selection unlocking the highest tier discount, free gift & luxury gift wrap.',
  },
  'lotus-caramel-duo': {
    badge: 'Caramel Gold',
    title: 'Lotus & Salted Caramel Bundle',
    description: 'Lotus Cheesecake + Lotus Stuffed Cookies + Salted Caramel Donuts + Mango Cheesecake + free gift.',
  },
  'tasting-starter': {
    badge: 'Tasting Pack',
    title: 'Quick Tasting Trio (3 Items)',
    description: 'Blueberry Cheesecake + Baked Om Ali + Red Velvet Cookies with instant tasting tier discount.',
  },
};

export const BENEFIT_LABELS_EN = {
  'باقة التذوق': 'Tasting Bundle',
  'باقة الضيافة': 'Hospitality Bundle',
  'باقة المناسبات': 'Celebration Bundle',
  هدية: 'Gift',
  فاخر: 'Luxury',
  مجاني: 'Free',
  'كوكيز شوكولاتة دبل تشيب (هدية مجانية)': 'Double Chip Cookies (Free Gift)',
};

export const ORDER_STATUS_EN = {
  new: 'New Order',
  preparing: 'Preparing',
  out_for_delivery: 'Out for Delivery',
  delivered: 'Delivered',
  cancelled: 'Cancelled',
};

export const UI_DICT = {
  ar: {
    brandName: 'حلويانو',
    brandTagline: 'دار الحلويات الفاخرة',
    nav: {
      home: 'الرئيسية',
      menu: 'القائمة',
      orders: 'طلباتي',
      cart: 'السلة',
      admin: 'لوحة الإدارة',
      login: 'دخول',
      register: 'حساب جديد',
      loginRegister: 'تسجيل الدخول / إنشاء حساب',
      profile: 'الملف الشخصي',
      settings: 'الإعدادات',
      language: 'اللغة',
      arabic: 'العربية',
      english: 'English',
      menuOpen: 'فتح القائمة',
      menuClose: 'إغلاق القائمة',
      guest: 'عميل الدار',
      adminRole: 'مدير النظام',
    },
    footer: {
      copyright: 'دار حلويانو — جميع الحقوق محفوظة',
      whatsapp: 'تواصل معنا عبر واتساب',
    },
    home: {
      headlinePre: 'حلويات فاخرة ',
      headlineItalic: 'بلا تنازلات',
      support:
        'اطلب أرقى التورت والحلويات الشرقية والكوكيز المحضرة يومياً من مطبخ الدار، مع تتبع فوري لمراحل التجهيز والتوصيل.',
      searchPlaceholder: 'ابحث في القائمة',
      searchLabel: 'ابحث في قائمة الحلويات',
      searchBtn: 'استعراض',
      proofLabel: 'أقسام الدار',
      showcaseHeadingPre: 'تشكيلة صيغت ',
      showcaseHeadingItalic: 'بدقة',
      showcaseHeadingPost: ' تليق بضيوفكم',
      showcaseSupport:
        'انتقل بين أقسام الدار مباشرة لاستكشاف تورت الجاناش البلجيكي والكنافة بالمانجو والكوكيز المخبوزة طازجاً.',
      featuredTab: 'المختارات المميزة',
      emptyCategory: 'لا توجد أصناف متاحة ضمن هذا القسم في الوقت الحالي.',
      browseFullMenu: 'استعراض القائمة الكاملة ←',
      browseCategory: 'عرض جميع أصناف هذا القسم ←',
      offersHeadingPre: 'عروض ',
      offersHeadingItalic: 'وباقات',
      offersHeadingPost: ' الدار',
      offersSupport: 'خصومات وهدايا تُطبّق تلقائياً داخل سلتك عند طلب أكثر من صنف.',
      closingPre: 'اطلب حلواك الفاخرة ',
      closingItalic: 'في أقل من دقيقة',
      warmSupport: 'أنشئ حسابك برقم الهاتف أو تصفح القائمة مباشرة لتجربة طلب سلسة.',
      phonePlaceholder: 'رقم الهاتف',
      startNow: 'ابدأ الآن',
    },
    offers: {
      ariaLabel: 'عروض وباقات حلويانو',
      quickViewPrefix: 'عرض سريع لـ',
      itemsUnit: 'أصناف وطلب الباقة ←',
      browseDetails: 'تصفح تفاصيل العرض الآن ←',
      featureBadge: 'ميزة العرض:',
      includedLabel: 'مكونات العرض المشمولة (يمكنك تعديل الكميات قبل التأكيد):',
      perPiece: 'للقطعة',
      subtotalPrefix: 'إجمالي المكونات',
      piecesUnit: 'قطع',
      freeGiftPrefix: '✓ هدية مجانية مضافة تلقائياً:',
      freeWrap: '✓ يشمل تغليف هدايا فاخر مجاني',
      netTotal: 'الصافي النهائي للعرض',
      confirmGoCart: 'تأكيد طلب العرض والانتقال للسلة ←',
      addOnly: 'إضافة للسلة فقط',
      addedOnly: '✓ تمت الإضافة للسلة',
      browseList: 'استعراض القائمة',
      exploreAndApply: 'استعراض الأصناف وتطبيق العرض ←',
      closeLabel: 'إغلاق المعاينة',
    },
    product: {
      soldOut: 'نفدت الكمية',
      unavailable: 'غير متاح',
      added: 'تمت الإضافة',
      addToCart: 'إضافة للسلة',
      defaultDesc: 'حلوى فاخرة محضرة يومياً بعناية فائقة في دار حلويانو.',
      backToMenu: '→ العودة إلى قائمة الحلويات',
      availableBadge: 'متاح للطلب',
      unavailableNow: 'غير متاح حالياً',
      addedToCart: 'تمت الإضافة إلى السلة',
      addWithTotal: 'إضافة إلى السلة',
      relatedTitle: 'أصناف مشابهة',
      showMore: 'عرض المزيد ←',
    },
    menu: {
      title: 'قائمة الحلويات الفاخرة',
      subtitle: 'تصفح أصناف الدار وابحث حسب القسم أو الفئة السعرية',
      searchByName: 'البحث بالاسم',
      minPrice: 'الحد الأدنى للسعر (ج.م)',
      maxPrice: 'الحد الأقصى للسعر (ج.م)',
      allCategories: 'جميع الأقسام',
      offersTitle: 'عروض وباقات الدار',
      offersHint: 'اضغط على أي عرض لمعاينة مكوناته وطلب الباقة مباشرة',
      noResults: 'لا توجد أصناف مطابقة لخيارات البحث الحالية.',
      resetFilters: 'إعادة تعيين الفلاتر',
      activeOfferTag: 'عرض مفعّل',
      cartOffersTag: 'عروض السلة',
      reviewCart: 'مراجعة السلة',
    },
    cart: {
      loading: 'جاري تحميل سلة المشتريات...',
      title: 'سلة المشتريات',
      clear: 'إفراغ السلة',
      emptyTitle: 'سلة المشتريات فارغة حالياً',
      emptyDesc: 'يمكنكم استعراض قائمة الحلويات واختيار أصنافكم المفضلة',
      browseMenu: 'استعراض القائمة',
      perUnit: 'للوحدة',
      remove: 'حذف',
      summary: 'ملخص الطلب',
      totalItems: 'إجمالي القطع',
      subtotal: 'المجموع الفرعي',
      giftAdded: 'هدية مضافة',
      giftWrap: 'تغليف الهدايا',
      free: 'مجاني',
      grandTotal: 'الإجمالي النهائي',
      proceed: 'المتابعة لتأكيد الطلب',
      addMore: 'إضافة أصناف أخرى',
    },
    checkout: {
      loading: 'جاري التحميل...',
      emptyTitle: 'سلة المشتريات فارغة',
      emptyDesc: 'يرجى إضافة أصناف إلى السلة قبل إتمام الطلب.',
      backMenu: 'العودة إلى القائمة',
      title: 'تأكيد وإرسال الطلب',
      deliveryTitle: 'بيانات التوصيل',
      phone: 'رقم الهاتف للتواصل',
      address: 'عنوان التوصيل بالتفصيل',
      notes: 'ملاحظات إضافية',
      paymentLabel: 'طريقة السداد:',
      cod: 'الدفع نقداً عند الاستلام',
      submitting: 'جاري إرسال الطلب...',
      confirmOrder: 'تأكيد الطلب',
      reviewItems: 'مراجعة الأصناف',
      subtotal: 'المجموع الفرعي',
      freeGift: 'هدية مجانية',
      amountDue: 'المبلغ المستحق عند الاستلام',
      connectionError: 'حدث خطأ في الاتصال بالخادم.',
      orderFailed: 'تعذر تأكيد الطلب.',
    },
    orders: {
      title: 'متابعة الطلبات',
      lastUpdated: 'آخر تحديث:',
      refreshNow: 'تحديث الآن',
      placedBannerPre: 'تم استلام طلبكم بنجاح برقم ',
      placedBannerPost: '، ويمكنكم متابعة حالته من هذه الصفحة أولاً بأول.',
      loading: 'جاري تحميل الطلبات...',
      emptyTitle: 'لا توجد طلبات مسجلة حتى الآن',
      emptyDesc: 'يمكنكم استعراض قائمة الحلويات وتقديم أول طلب لكم.',
      browseMenu: 'استعراض القائمة',
      cancelledNote: 'تم إلغاء هذا الطلب.',
      bundleDiscount: 'خصم باقة',
      giftAdded: 'هدية مضافة',
      addressLabel: 'العنوان:',
      totalLabel: 'الإجمالي:',
    },
    profile: {
      loading: 'جاري تحميل الملف الشخصي...',
      avatarUpdated: 'تم تحديث الصورة الشخصية بنجاح.',
      avatarRemoved: 'تمت إزالة الصورة الشخصية.',
      infoSaved: 'تم حفظ بيانات الحساب بنجاح.',
      passSaved: 'تم تغيير كلمة المرور بنجاح.',
      memberSince: 'عضو منذ',
      phoneLabel: 'رقم الهاتف:',
      addressPreview: 'العنوان الافتراضي:',
      totalOrders: 'إجمالي الطلبات',
      totalSpent: 'إجمالي المشتريات',
      ordersHistory: 'سجل الطلبات',
      trackOrders: 'متابعة الطلبات ←',
      personalFormTitle: 'البيانات الشخصية وعنوان التوصيل',
      fullName: 'الاسم الكامل',
      defaultAddress: 'العنوان الافتراضي للتوصيل',
      saving: 'جاري الحفظ...',
      saveInfo: 'حفظ البيانات',
      securityTitle: 'الأمان وكلمة المرور',
      currentPass: 'كلمة المرور الحالية',
      newPass: 'كلمة المرور الجديدة (8 أحرف على الأقل تشمل حروفاً وأرقاماً)',
      updating: 'جاري التحديث...',
      updatePass: 'تحديث كلمة المرور',
      endSessionTitle: 'إنهاء الجلسة',
      endSessionHint: 'يمكنك تسجيل الخروج من حسابك على هذا المتصفح في أي وقت.',
      logoutBtn: 'تسجيل الخروج',
    },
    auth: {
      loginTitle: 'تسجيل الدخول',
      loginSubtitle: 'مرحباً بكم في دار حلويانو للحلويات الفاخرة',
      adminRequired:
        'هذا القسم مخصص لحساب الإدارة فقط؛ يرجى تسجيل الدخول بحساب المدير للمتابعة.',
      phone: 'رقم الهاتف',
      password: 'كلمة المرور',
      verifying: 'جاري التحقق...',
      loginBtn: 'دخول إلى الحساب',
      noAccount: 'ليس لديكم حساب بعد؟',
      createAccountLink: 'إنشاء حساب جديد',
      registerTitle: 'إنشاء حساب جديد',
      registerSubtitle: 'سجّلوا بياناتكم مرة واحدة لتسهيل طلباتكم القادمة',
      fullName: 'الاسم الكامل',
      defaultAddress: 'العنوان الافتراضي للتوصيل',
      strongPassLabel: 'كلمة المرور (8 أحرف على الأقل تشمل حروفاً وأرقاماً)',
      registering: 'جاري التسجيل...',
      registerBtn: 'إنشاء الحساب',
      hasAccount: 'لديكم حساب مسجل مسبقاً؟',
      signInLink: 'تسجيل الدخول',
    },
  },
  en: {
    brandName: 'HALAWIANO',
    brandTagline: 'Maison de Pâtisserie',
    nav: {
      home: 'Home',
      menu: 'Menu',
      orders: 'My Orders',
      cart: 'Cart',
      admin: 'Admin',
      login: 'Sign In',
      register: 'Sign Up',
      loginRegister: 'Sign In / Create Account',
      profile: 'Profile',
      settings: 'Settings',
      language: 'Language',
      arabic: 'العربية',
      english: 'English',
      menuOpen: 'Open menu',
      menuClose: 'Close menu',
      guest: 'Valued Guest',
      adminRole: 'Administrator',
    },
    footer: {
      copyright: 'Halawiano Patisserie — All rights reserved',
      whatsapp: 'Message us on WhatsApp',
    },
    home: {
      headlinePre: 'Luxury Patisserie, ',
      headlineItalic: 'Uncompromised',
      support:
        'Order fine cakes, authentic oriental sweets, and warm artisan cookies baked fresh daily with live order tracking.',
      searchPlaceholder: 'Search the menu',
      searchLabel: 'Search the patisserie menu',
      searchBtn: 'Explore',
      proofLabel: 'COLLECTIONS',
      showcaseHeadingPre: 'Crafted with ',
      showcaseHeadingItalic: 'precision',
      showcaseHeadingPost: ' for your table',
      showcaseSupport:
        'Switch between signature collections from Belgian chocolate ganache cakes to mango kunafa and freshly baked cookies.',
      featuredTab: 'Featured Selection',
      emptyCategory: 'No items are currently available in this collection.',
      browseFullMenu: 'Explore Full Menu →',
      browseCategory: 'View All Items in Collection →',
      offersHeadingPre: 'Curated ',
      offersHeadingItalic: 'Bundles',
      offersHeadingPost: ' & Offers',
      offersSupport: 'Automatic bundle discounts and complimentary gifts applied right in your cart.',
      closingPre: 'Order artisan desserts ',
      closingItalic: 'in under a minute',
      warmSupport: 'Create an account with your phone number or explore the menu for seamless checkout.',
      phonePlaceholder: 'Phone number',
      startNow: 'Get Started',
    },
    offers: {
      ariaLabel: 'Halawiano offers and bundles',
      quickViewPrefix: 'Quick view',
      itemsUnit: 'items & order bundle →',
      browseDetails: 'Explore offer details →',
      featureBadge: 'Offer perk:',
      includedLabel: 'Included items (adjust quantities before confirming):',
      perPiece: 'per item',
      subtotalPrefix: 'Items subtotal',
      piecesUnit: 'items',
      freeGiftPrefix: '✓ Complimentary gift included:',
      freeWrap: '✓ Includes complimentary luxury gift wrapping',
      netTotal: 'Final Bundle Total',
      confirmGoCart: 'Confirm Bundle & Go to Cart →',
      addOnly: 'Add to Cart Only',
      addedOnly: '✓ Added to Cart',
      browseList: 'Browse Collection',
      exploreAndApply: 'Explore Menu & Apply Offer →',
      closeLabel: 'Close preview',
    },
    product: {
      soldOut: 'Sold Out',
      unavailable: 'Unavailable',
      added: 'Added',
      addToCart: 'Add to Cart',
      defaultDesc: 'Handcrafted daily with premium ingredients at Halawiano Patisserie.',
      backToMenu: '← Back to Full Menu',
      availableBadge: 'Available Now',
      unavailableNow: 'Currently Unavailable',
      addedToCart: 'Added to Cart',
      addWithTotal: 'Add to Cart',
      relatedTitle: 'Similar Desserts',
      showMore: 'View More →',
    },
    menu: {
      title: 'Fine Patisserie Menu',
      subtitle: 'Explore handcrafted creations by collection or price range',
      searchByName: 'Search by name',
      minPrice: 'Min price (EGP)',
      maxPrice: 'Max price (EGP)',
      allCategories: 'All Collections',
      offersTitle: 'Curated Bundles & Offers',
      offersHint: 'Click any offer card to preview included items and order immediately',
      noResults: 'No desserts match your current filters.',
      resetFilters: 'Reset Filters',
      activeOfferTag: 'Active Offer',
      cartOffersTag: 'Cart Offers',
      reviewCart: 'Review Cart',
    },
    cart: {
      loading: 'Loading your cart...',
      title: 'Shopping Cart',
      clear: 'Clear Cart',
      emptyTitle: 'Your cart is currently empty',
      emptyDesc: 'Browse our patisserie menu to pick your favorite handcrafted sweets.',
      browseMenu: 'Browse Menu',
      perUnit: 'each',
      remove: 'Remove',
      summary: 'Order Summary',
      totalItems: 'Total Pieces',
      subtotal: 'Subtotal',
      giftAdded: 'Complimentary Gift',
      giftWrap: 'Gift Wrapping',
      free: 'Free',
      grandTotal: 'Grand Total',
      proceed: 'Proceed to Checkout',
      addMore: 'Add More Items',
    },
    checkout: {
      loading: 'Loading...',
      emptyTitle: 'Your cart is empty',
      emptyDesc: 'Please add items to your cart before completing your order.',
      backMenu: 'Back to Menu',
      title: 'Confirm & Place Order',
      deliveryTitle: 'Delivery Details',
      phone: 'Contact Phone',
      address: 'Full Delivery Address',
      notes: 'Additional Notes',
      paymentLabel: 'Payment Method:',
      cod: 'Cash on Delivery',
      submitting: 'Submitting order...',
      confirmOrder: 'Confirm Order',
      reviewItems: 'Order Items',
      subtotal: 'Subtotal',
      freeGift: 'Free Gift',
      amountDue: 'Amount Due on Delivery',
      connectionError: 'Server connection error.',
      orderFailed: 'Could not place order.',
    },
    orders: {
      title: 'Track Your Orders',
      lastUpdated: 'Last updated:',
      refreshNow: 'Refresh Now',
      placedBannerPre: 'Your order ',
      placedBannerPost: ' has been received. Track its live preparation progress below.',
      loading: 'Loading your orders...',
      emptyTitle: 'No orders yet',
      emptyDesc: 'Explore our fine patisserie menu and place your first order.',
      browseMenu: 'Browse Menu',
      cancelledNote: 'This order was cancelled.',
      bundleDiscount: 'Bundle Discount',
      giftAdded: 'Free Gift',
      addressLabel: 'Address:',
      totalLabel: 'Total:',
    },
    profile: {
      loading: 'Loading profile...',
      avatarUpdated: 'Profile picture updated successfully.',
      avatarRemoved: 'Profile picture removed.',
      infoSaved: 'Account details saved successfully.',
      passSaved: 'Password updated successfully.',
      memberSince: 'Member since',
      phoneLabel: 'Phone:',
      addressPreview: 'Default Address:',
      totalOrders: 'Total Orders',
      totalSpent: 'Total Spent',
      ordersHistory: 'Order History',
      trackOrders: 'Track Orders →',
      personalFormTitle: 'Personal Info & Delivery Address',
      fullName: 'Full Name',
      defaultAddress: 'Default Delivery Address',
      saving: 'Saving...',
      saveInfo: 'Save Changes',
      securityTitle: 'Security & Password',
      currentPass: 'Current Password',
      newPass: 'New Password (at least 8 chars with letters & numbers)',
      updating: 'Updating...',
      updatePass: 'Update Password',
      endSessionTitle: 'Session Management',
      endSessionHint: 'Sign out of your account on this browser whenever needed.',
      logoutBtn: 'Sign Out',
    },
    auth: {
      loginTitle: 'Sign In',
      loginSubtitle: 'Welcome back to Halawiano Patisserie',
      adminRequired: 'This area requires an Administrator account. Please sign in as admin.',
      phone: 'Phone Number',
      password: 'Password',
      verifying: 'Verifying...',
      loginBtn: 'Sign In',
      noAccount: "Don't have an account yet?",
      createAccountLink: 'Create Account',
      registerTitle: 'Create Account',
      registerSubtitle: 'Save your delivery info once for faster future orders',
      fullName: 'Full Name',
      defaultAddress: 'Default Delivery Address',
      strongPassLabel: 'Password (at least 8 characters with letters & numbers)',
      registering: 'Creating account...',
      registerBtn: 'Create Account',
      hasAccount: 'Already have an account?',
      signInLink: 'Sign In',
    },
  },
};

export function getLocalizedCategory(category, lang = 'ar') {
  if (!category) return { name: '' };
  if (lang !== 'en') return { name: category.name || '' };
  const bySlug = category.slug ? CATEGORY_TRANSLATIONS[category.slug] : null;
  const byName = category.name ? CATEGORY_TRANSLATIONS[category.name] : null;
  return {
    name: category.nameEn || bySlug?.name || byName?.name || category.name || '',
  };
}

export function getLocalizedProduct(product, lang = 'ar') {
  if (!product) return { name: '', description: '', categoryName: '' };
  const catName = getLocalizedCategory(product.categoryId, lang).name;
  if (lang !== 'en') {
    return {
      name: product.name || '',
      description: product.description || UI_DICT.ar.product.defaultDesc,
      categoryName: catName,
    };
  }
  const translated = PRODUCT_TRANSLATIONS[product.name];
  return {
    name: product.nameEn || translated?.name || product.name || '',
    description:
      product.descriptionEn ||
      translated?.description ||
      UI_DICT.en.product.defaultDesc,
    categoryName: catName,
  };
}

export function getLocalizedBenefitLabel(rawLabel, lang = 'ar') {
  if (!rawLabel || lang !== 'en') return rawLabel || '';
  if (BENEFIT_LABELS_EN[rawLabel]) return BENEFIT_LABELS_EN[rawLabel];
  return rawLabel
    .replace('باقة التذوق', 'Tasting Bundle')
    .replace('باقة الضيافة', 'Hospitality Bundle')
    .replace('باقة المناسبات', 'Celebration Bundle')
    .replace('خصم', 'Save')
    .replace('كوكيز شوكولاتة دبل تشيب (هدية مجانية)', 'Double Chip Cookies (Free Gift)');
}

export function getLocalizedOffer(offer, lang = 'ar') {
  if (!offer || lang !== 'en') return offer;
  const tr = OFFER_TRANSLATIONS[offer.id];
  const highlightRaw = String(offer.highlight || '');
  const highlightEn = BENEFIT_LABELS_EN[highlightRaw] || highlightRaw;

  return {
    ...offer,
    badge: tr?.badge || offer.badge,
    highlight: highlightEn,
    title: tr?.title || offer.title,
    description: tr?.description || offer.description,
  };
}

export function formatLocalizedPrice(amount, lang = 'ar') {
  const num = Number(amount || 0);
  if (lang === 'en') {
    return `${num.toLocaleString('en-US')} EGP`;
  }
  return `${num.toLocaleString('ar-EG')} ج.م`;
}

export function formatLocalizedDate(dateValue, lang = 'ar') {
  if (!dateValue) return '';
  return new Date(dateValue).toLocaleDateString(lang === 'en' ? 'en-US' : 'ar-EG', {
    year: 'numeric',
    month: 'short',
    day: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
  });
}
