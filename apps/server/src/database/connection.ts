import mongoose from 'mongoose';
import dns from 'dns';

import { databaseConfig } from '../config/database.js';
import { env } from '../config/env.js';

export async function connectDatabase(): Promise<typeof mongoose> {
  mongoose.set('strictQuery', true);
  
  // Set DNS servers for MongoDB Atlas SRV lookup resilience across ISPs
  try {
    dns.setServers(['1.1.1.1', '8.8.8.8', '1.0.0.1', '8.8.4.4']);
  } catch {
    // Ignore if setting DNS servers fails
  }

  try {
    const connection = await mongoose.connect(databaseConfig.uri, databaseConfig.options);
    console.log(`MongoDB connected successfully ✅: ${connection.connection.host}`);
    return connection;
  } catch (primaryError: any) {
    // In development, attempt local MongoDB fallback if running locally
    if (env.NODE_ENV === 'development' && env.MONGODB_LOCAL_URI && databaseConfig.uri !== env.MONGODB_LOCAL_URI) {
      console.warn(`\n⚠️ Primary MongoDB connection failed (${primaryError.name || 'Error'}). Attempting local MongoDB fallback (${env.MONGODB_LOCAL_URI})...`);
      try {
        const localConnection = await mongoose.connect(env.MONGODB_LOCAL_URI, {
          ...databaseConfig.options,
          serverSelectionTimeoutMS: 3000,
        });
        console.log(`MongoDB connected to local instance successfully ✅: ${localConnection.connection.host}`);
        return localConnection;
      } catch {
        // Fallback also failed or not running, fall through to primary error diagnostic message
      }
    }

    console.error('\n' + '='.repeat(70));
    console.error('❌ MONGODB CONNECTION ERROR: Unable to reach MongoDB cluster');
    console.error('='.repeat(70));
    console.error('\n📌 ACTION REQUIRED (Fix Options):');
    console.error('1️⃣ Whitelist your IP Address in MongoDB Atlas:');
    console.error('   • Visit: https://cloud.mongodb.com');
    console.error('   • Go to Network Access -> Add IP Address');
    console.error('   • Click "Allow Access From Anywhere" (0.0.0.0/0) or add your current IP address.');
    console.error('\n2️⃣ Use a Local MongoDB Instance:');
    console.error('   • Update MONGODB_URI in your .env file:');
    console.error('     MONGODB_URI=mongodb://127.0.0.1:27017/restaurant_pos');
    console.error('   • Start MongoDB service locally.\n');
    console.error('=' + '='.repeat(69) + '\n');

    throw primaryError;
  }
}

export async function disconnectDatabase(): Promise<void> {
  await mongoose.disconnect();
}
