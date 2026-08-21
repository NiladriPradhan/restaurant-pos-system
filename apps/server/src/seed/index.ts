import { connectDatabase, disconnectDatabase } from '../database/connection.js';
import { seedRoles } from './roles.seeder.js';
import { seedUsers } from './users.seeder.js';
import { seedCustomers } from './customers.seeder.js';

async function runSeeders() {
  try {
    await connectDatabase();
    await seedRoles();
    await seedUsers();
    await seedCustomers();
    console.log('All seeders executed successfully.');
  } catch (error) {
    console.error('Seeding failed:', error);
    process.exit(1);
  } finally {
    await disconnectDatabase();
  }
}

runSeeders();
