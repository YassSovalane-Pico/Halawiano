import fs from 'node:fs';
import path from 'node:path';
import mongoose from 'mongoose';

const MONGODB_URI = process.env.MONGODB_URI;
if (!MONGODB_URI) {
  console.error('Missing MONGODB_URI in environment (run with --env-file=.env.local).');
  process.exit(1);
}

const SCRIPTS_DIR = path.resolve(process.cwd(), 'scripts');
const DATA_PATH = path.join(SCRIPTS_DIR, '.loadtest-data.json');
const SNAPSHOT_PATH = path.join(SCRIPTS_DIR, '.loadtest-snapshot.json');

const TEST_PHONE_REGEX = /^0199000\d{4}$|^0198\d{7}$/;

const userSchema = new mongoose.Schema({ phone: String });
const orderSchema = new mongoose.Schema({ userId: mongoose.Schema.Types.ObjectId, phone: String });
const auditSchema = new mongoose.Schema({ ip: String, details: String });
const productSchema = new mongoose.Schema({ soldCount: Number });

const User = mongoose.models.User || mongoose.model('User', userSchema);
const Order = mongoose.models.Order || mongoose.model('Order', orderSchema);
const AuditLog = mongoose.models.AuditLog || mongoose.model('AuditLog', auditSchema);
const Product = mongoose.models.Product || mongoose.model('Product', productSchema);

async function cleanup() {
  await mongoose.connect(MONGODB_URI);
  console.log('✓ Connected to MongoDB for load test cleanup');

  const testUsers = await User.find({ phone: { $regex: TEST_PHONE_REGEX } }, { _id: 1 }).lean();
  const testUserIds = testUsers.map((u) => u._id);

  const orderDeleteRes = await Order.deleteMany({
    $or: [
      { userId: { $in: testUserIds } },
      { phone: { $regex: TEST_PHONE_REGEX } },
    ],
  });

  const userDeleteRes = await User.deleteMany({ phone: { $regex: TEST_PHONE_REGEX } });

  const auditDeleteRes = await AuditLog.deleteMany({
    $or: [
      { ip: { $regex: /^10\.99\./ } },
      { details: { $regex: /0199000\d{4}|0198\d{7}/ } },
    ],
  });

  if (fs.existsSync(SNAPSHOT_PATH)) {
    const snapshot = JSON.parse(fs.readFileSync(SNAPSHOT_PATH, 'utf8'));
    if (Array.isArray(snapshot) && snapshot.length > 0) {
      await Product.bulkWrite(
        snapshot.map((p) => ({
          updateOne: {
            filter: { _id: new mongoose.Types.ObjectId(p.id) },
            update: { $set: { soldCount: p.soldCount } },
          },
        }))
      );
      console.log(`✓ Restored soldCount for ${snapshot.length} products`);
    }
    fs.unlinkSync(SNAPSHOT_PATH);
  }

  if (fs.existsSync(DATA_PATH)) {
    fs.unlinkSync(DATA_PATH);
  }

  console.log(
    `✓ Cleanup complete — deleted users: ${userDeleteRes.deletedCount}, orders: ${orderDeleteRes.deletedCount}, audit logs: ${auditDeleteRes.deletedCount}`
  );

  await mongoose.disconnect();
}

cleanup().catch((err) => {
  console.error('Cleanup failed:', err);
  process.exit(1);
});
