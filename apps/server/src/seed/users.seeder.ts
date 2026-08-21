import bcrypt from 'bcryptjs';
import { Role, User } from '../models/index.js';

interface SeedUser {
  fullName: string;
  email: string;
  phone: string;
  password: string;
  roleName: string;
}

const DEMO_USERS: SeedUser[] = [
  {
    fullName: 'Super Admin',
    email: 'admin@restaurant.com',
    phone: '9000000001',
    password: 'Admin@1234',
    roleName: 'admin',
  },
  {
    fullName: 'Restaurant Manager',
    email: 'manager@restaurant.com',
    phone: '9000000002',
    password: 'Manager@1234',
    roleName: 'manager',
  },
  {
    fullName: 'John Cashier',
    email: 'cashier@restaurant.com',
    phone: '9000000003',
    password: 'Cashier@1234',
    roleName: 'cashier',
  },
  {
    fullName: 'Kitchen Staff',
    email: 'kitchen@restaurant.com',
    phone: '9000000004',
    password: 'Kitchen@1234',
    roleName: 'kitchen',
  },
  {
    fullName: 'Waiter Staff',
    email: 'waiter@restaurant.com',
    phone: '9000000005',
    password: 'Waiter@1234',
    roleName: 'waiter',
  },
];

export async function seedUsers() {
  console.log('Seeding demo users...');

  const SALT_ROUNDS = 10;

  for (const userData of DEMO_USERS) {
    const role = await Role.findOne({ name: userData.roleName });
    if (!role) {
      console.warn(`  ⚠ Role "${userData.roleName}" not found — skipping ${userData.email}`);
      continue;
    }

    const existing = await User.findOne({ email: userData.email });
    if (existing) {
      console.log(`  ↩ User already exists: ${userData.email}`);
      continue;
    }

    const hashedPassword = await bcrypt.hash(userData.password, SALT_ROUNDS);

    await User.create({
      fullName: userData.fullName,
      email: userData.email,
      phone: userData.phone,
      password: hashedPassword,
      role: role._id,
      isActive: true,
    });

    console.log(`  ✔ Created user: ${userData.email} (${userData.roleName})`);
  }

  console.log('Demo users seeded successfully.');
}
