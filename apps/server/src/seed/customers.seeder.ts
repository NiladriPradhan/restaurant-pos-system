import { Customer } from '../models/index.js';

const DEMO_CUSTOMERS = [
  {
    customerCode: 'CUS00001',
    customerType: 'Walk-in',
    name: 'Walk-in Customer',
    phone: '',
    email: '',
    address: 'In-store',
    status: 'Active',
    loyaltyPoints: 0,
    totalOrders: 0,
    totalSpending: 0,
    notes: 'Default walk-in profile for quick billing',
  },
  {
    customerCode: 'CUS00002',
    customerType: 'Registered',
    name: 'Rahul Sharma',
    phone: '9876543210',
    email: 'rahul.sharma@example.com',
    gender: 'Male',
    address: 'Connaught Place, New Delhi',
    status: 'Active',
    loyaltyPoints: 120,
    totalOrders: 8,
    totalSpending: 4500,
    notes: 'Prefers less spicy food. Regular weekend visitor.',
  },
  {
    customerCode: 'CUS00003',
    customerType: 'Registered',
    name: 'Priya Patel',
    phone: '9876543211',
    email: 'priya.p@example.com',
    gender: 'Female',
    address: 'MG Road, Bengaluru',
    status: 'Active',
    loyaltyPoints: 350,
    totalOrders: 15,
    totalSpending: 12400,
    notes: 'VIP Customer. Corporate employee discount eligible.',
  },
  {
    customerCode: 'CUS00004',
    customerType: 'Registered',
    name: 'Amit Verma',
    phone: '9876543212',
    email: 'amit.v@example.com',
    gender: 'Male',
    address: 'Andheri West, Mumbai',
    status: 'Active',
    loyaltyPoints: 45,
    totalOrders: 3,
    totalSpending: 1850,
    notes: 'Takes away coffee every morning.',
  },
];

export async function seedCustomers() {
  console.log('Seeding customers...');

  for (const customerData of DEMO_CUSTOMERS) {
    const existing = await Customer.findOne({
      $or: [
        { customerCode: customerData.customerCode },
        { phone: customerData.phone && customerData.phone !== '' ? customerData.phone : null },
      ].filter((condition) => Object.values(condition)[0] !== null),
    });

    if (existing) {
      console.log(`  ↩ Customer already exists: ${customerData.name}`);
      continue;
    }

    await Customer.create(customerData);
    console.log(`  ✔ Created customer: ${customerData.name} (${customerData.customerCode})`);
  }

  console.log('Customers seeded successfully.');
}
