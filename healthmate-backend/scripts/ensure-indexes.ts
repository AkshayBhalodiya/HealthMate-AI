import 'dotenv/config';
import mongoose from 'mongoose';

async function ensureIndexes() {
  const uri = process.env.MONGODB_URI;
  if (!uri) {
    throw new Error('MONGODB_URI is required to run ensure-indexes');
  }

  await mongoose.connect(uri);
  const db = mongoose.connection.db;
  if (!db) {
    throw new Error('Database connection failed');
  }

  await db.collection('users').createIndex({ email: 1 }, { unique: true });
  await db.collection('users').createIndex({ role: 1, status: 1 });
  await db.collection('patientProfiles').createIndex({ userId: 1 }, { unique: true });
  await db.collection('reports').createIndex({ patientId: 1, createdAt: -1 });
  await db.collection('reports').createIndex({ patientId: 1, checksumSha256: 1 });
  await db.collection('labResults').createIndex({ reportId: 1 });
  await db.collection('labResults').createIndex({
    patientId: 1,
    normalizedParameter: 1,
    testDate: -1,
  });
  await db.collection('aiAnalyses').createIndex({
    reportId: 1,
    version: -1,
    language: 1,
  });
  await db.collection('shares').createIndex({ tokenHash: 1 }, { unique: true });
  await db.collection('shares').createIndex({ expiresAt: 1 });
  await db.collection('auditLogs').createIndex({ actorId: 1, createdAt: -1 });
  await db.collection('auditLogs').createIndex({ createdAt: -1 });

  console.log('MongoDB indexes verified successfully.');
  await mongoose.disconnect();
}

ensureIndexes().catch((err) => {
  console.error(err);
  process.exit(1);
});
