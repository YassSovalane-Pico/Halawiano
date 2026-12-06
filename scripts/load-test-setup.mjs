import crypto from 'node:crypto';
import fs from 'node:fs';
import path from 'node:path';
import mongoose from 'mongoose';

const MONGODB_URI = process.env.MONGODB_URI;
if (!MONGODB_URI) {
  console.error('Missing MONGODB_URI in environment (run with --env-file=.env.local).');
  process.exit(1);
}

const TEST_USERS_COUNT = 1000;
const TEST_PASSWORD = process.env.LOADTEST_PASSWORD || 'LoadTest123';
const SCRIPTS_DIR = path.resolve(process.cwd(), 'scripts');
const DATA_PATH = path.join(SCRIPTS_DIR, '.loadtest-data.json');
const SNAPSHOT_PATH = path.join(SCRIPTS_DIR, '.loadtest-snapshot.json');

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

const categorySchema = new mongoose.Schema({
  name: String,
  slug: String,
  isActive: Boolean,
});

const productSchema = new mongoose.Schema({
  name: String,
  price: Number,
  categoryId: mongoose.Schema.Types.ObjectId,
  isAvailable: Boolean,
  soldCount: Number,
});

const User = mongoose.models.User || mongoose.model('User', userSchema);
const Category = mongoose.models.Category || mongoose.model('Category', categorySchema);
const Product = mongoose.models.Product || mongoose.model('Product', productSchema);

async function setup() {
  await mongoose.connect(MONGODB_URI);
  console.log('✓ Connected to MongoDB for load test setup');

  const categories = await Category.find({ isActive: true }).lean();
  const activeCatIds = categories.map((c) => c._id);
  const products = await Product.find({
    categoryId: { $in: activeCatIds },
    isAvailable: true,
  }).lean();

  if (categories.length === 0 || products.length === 0) {
    console.error('✗ No active categories/products found. Run "npm run seed" first.');
    process.exit(1);
  }

  // Save baseline soldCount snapshot (preserve original snapshot if cleanup wasn't run yet)
  if (!fs.existsSync(SNAPSHOT_PATH)) {
    const allProducts = await Product.find({}, { _id: 1, soldCount: 1 }).lean();
    const snapshot = allProducts.map((p) => ({
      id: p._id.toString(),
      soldCount: p.soldCount || 0,
    }));
    fs.writeFileSync(SNAPSHOT_PATH, JSON.stringify(snapshot, null, 2), 'utf8');
    console.log(`✓ Saved baseline soldCount snapshot for ${snapshot.length} products`);
  } else {
    console.log('• Using existing .loadtest-snapshot.json');
  }

  // Create/ensure 1000 test customer accounts using a single precomputed scrypt hash
  const salt = crypto.randomBytes(16).toString('hex');
  const derivedKey = await new Promise((resolve, reject) => {
    crypto.scrypt(TEST_PASSWORD, salt, 64, { N: 16384, r: 8, p: 1, maxmem: 32 * 1024 * 1024 }, (err, key) => {
      if (err) reject(err);
      else resolve(key);
    });
  });
  const passwordHash = `scrypt$${salt}$${derivedKey.toString('hex')}`;
  const bulkOps = [];

  for (let i = 1; i <= TEST_USERS_COUNT; i++) {
    const phone = `0199000${String(i).padStart(4, '0')}`;
    bulkOps.push({
      updateOne: {
        filter: { phone },
        update: {
          $setOnInsert: {
            fullName: `LoadTest User ${i}`,
            phone,
            passwordHash,
            defaultAddress: `شارع الاختبار رقم ${i}، القاهرة`,
            role: 'customer',
            status: 'active',
          },
        },
        upsert: true,
      },
    });
  }

  const bulkResult = await User.bulkWrite(bulkOps, { ordered: false });
  console.log(
    `✓ Ready ${TEST_USERS_COUNT} load-test users (inserted: ${bulkResult.upsertedCount}, existing: ${
      TEST_USERS_COUNT - bulkResult.upsertedCount
    })`
  );

  const secret = process.env.JWT_SECRET || 'halawiano-dev-location-hmac-key';
  const signLoc = (lat, lng, formattedAddress) => {
    const payload = `${Number(lat).toFixed(6)},${Number(lng).toFixed(6)}|${formattedAddress}`;
    const locationToken = crypto.createHmac('sha256', secret).update(payload).digest('hex');
    return { lat: Number(lat.toFixed(6)), lng: Number(lng.toFixed(6)), formattedAddress, locationToken };
  };

  const testData = {
    usersCount: TEST_USERS_COUNT,
    password: TEST_PASSWORD,
    locations: [
      signLoc(30.04442, 31.235712, 'شارع التحرير، وسط البلد، القاهرة'),
      signLoc(30.05611, 31.33012, 'شارع عباس العقاد، مدينة نصر، القاهرة'),
      signLoc(29.96018, 31.25694, 'شارع 9، المعادي، القاهرة'),
    ],
    categories: categories.map((c) => ({
      id: c._id.toString(),
      slug: c.slug,
      name: c.name,
    })),
    products: products.map((p) => ({
      id: p._id.toString(),
      name: p.name,
      price: p.price,
    })),
  };

  fs.writeFileSync(DATA_PATH, JSON.stringify(testData, null, 2), 'utf8');
  console.log(`✓ Wrote ${DATA_PATH} (${products.length} products, ${categories.length} categories)`);

  await mongoose.disconnect();
}

setup().catch((err) => {
  console.error('Setup failed:', err);
  process.exit(1);
});
