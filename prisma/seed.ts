import { PrismaClient } from '@prisma/client';
import bcrypt from 'bcryptjs';

const prisma = new PrismaClient();

async function main() {
  console.log('🌱 Seeding database...');

  // Create admin user
  const adminPassword = await bcrypt.hash('admin123', 12);
  const admin = await prisma.user.upsert({
    where: { email: 'admin@bazaar.com' },
    update: {},
    create: {
      email: 'admin@bazaar.com',
      username: 'admin',
      password: adminPassword,
      role: 'ADMIN',
      verified: true,
      trustScore: 5.0,
      city: 'Oslo',
      region: 'Oslo',
    },
  });
  console.log('✅ Admin user created:', admin.email);

  // Create test users
  const testUserPassword = await bcrypt.hash('test123', 12);
  const testUser = await prisma.user.upsert({
    where: { email: 'test@example.com' },
    update: {},
    create: {
      email: 'test@example.com',
      username: 'testuser',
      password: testUserPassword,
      role: 'USER',
      verified: true,
      trustScore: 4.5,
      city: 'Bergen',
      region: 'Vestland',
    },
  });
  console.log('✅ Test user created:', testUser.email);

  // Create categories
  const categories = [
    { name: 'Electronics', icon: 'smartphone', color: '#3B82F6', slug: 'electronics' },
    { name: 'Vehicles', icon: 'car', color: '#EF4444', slug: 'vehicles' },
    { name: 'Real Estate', icon: 'home', color: '#10B981', slug: 'real-estate' },
    { name: 'Fashion', icon: 'shirt', color: '#8B5CF6', slug: 'fashion' },
    { name: 'Home & Garden', icon: 'sofa', color: '#F59E0B', slug: 'home-garden' },
    { name: 'Sports', icon: 'dumbbell', color: '#06B6D4', slug: 'sports' },
    { name: 'Books', icon: 'book', color: '#6366F1', slug: 'books' },
    { name: 'Pets', icon: 'dog', color: '#EC4899', slug: 'pets' },
  ];

  for (const category of categories) {
    await prisma.category.upsert({
      where: { slug: category.slug },
      update: {},
      create: category,
    });
  }
  console.log('✅ Categories created');

  // Create sample listings
  const sampleListings = [
    {
      title: 'iPhone 14 Pro Max 256GB',
      description: 'Excellent condition, barely used. Includes original box and charger.',
      price: 8500,
      currency: 'NOK',
      category: 'electronics',
      condition: 'LIKE_NEW',
      city: 'Oslo',
      region: 'Oslo',
      images: [],
      tags: ['smartphone', 'apple', 'iphone'],
      userId: testUser.id,
    },
    {
      title: 'BMW 3-Series 2019',
      description: 'Well maintained, full service history. One owner.',
      price: 350000,
      currency: 'NOK',
      category: 'vehicles',
      condition: 'GOOD',
      city: 'Bergen',
      region: 'Vestland',
      images: [],
      tags: ['car', 'bmw', 'sedan'],
      userId: testUser.id,
    },
    {
      title: 'Modern 2-Bedroom Apartment',
      description: 'Bright and spacious apartment in central location. Recently renovated.',
      price: 3500000,
      currency: 'NOK',
      category: 'real-estate',
      city: 'Oslo',
      region: 'Oslo',
      images: [],
      tags: ['apartment', 'real-estate', 'oslo'],
      userId: admin.id,
    },
    {
      title: 'Designer Winter Jacket',
      description: 'Canada Goose jacket, size M. Perfect condition.',
      price: 4500,
      currency: 'NOK',
      category: 'fashion',
      condition: 'NEW',
      city: 'Trondheim',
      region: 'Trøndelag',
      images: [],
      tags: ['jacket', 'winter', 'fashion'],
      userId: testUser.id,
    },
  ];

  for (const listing of sampleListings) {
    await prisma.listing.create({
      data: listing,
    });
  }
  console.log('✅ Sample listings created');

  console.log('🎉 Seeding completed!');
}

main()
  .catch((e) => {
    console.error('❌ Seeding error:', e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
