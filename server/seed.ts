import { db } from './db';
import { categories, products, users } from '@shared/schema';
import { nanoid } from 'nanoid';

async function seedDatabase() {
  console.log('🌱 Starting database seed...');

  try {
    // Create admin user
    await db.insert(users).values([
      {
        id: 8433549086,
        firstName: 'Admin',
        username: 'howoparts_admin',
        isAdmin: true,
        languageCode: 'ru',
        createdAt: new Date(),
      }
    ]).onConflictDoNothing();

    // Create categories with multi-language support
    const categoryData = [
      {
        id: nanoid(),
        name: 'Двигатель',
        nameUz: 'Dvigatel',
        nameUzCyrl: 'Двигател',
        icon: '🔧',
        createdAt: new Date(),
      },
      {
        id: nanoid(),
        name: 'Тормозная система',
        nameUz: 'Tormoz tizimi',
        nameUzCyrl: 'Тормоз тизими',
        icon: '🛡️',
        createdAt: new Date(),
      },
      {
        id: nanoid(),
        name: 'Трансмиссия',
        nameUz: 'Transmissiya',
        nameUzCyrl: 'Трансмиссия',
        icon: '⚙️',
        createdAt: new Date(),
      },
      {
        id: nanoid(),
        name: 'Электрооборудование',
        nameUz: 'Elektr jihozlari',
        nameUzCyrl: 'Електр жиҳозлари',
        icon: '⚡',
        createdAt: new Date(),
      },
      {
        id: nanoid(),
        name: 'Кузовные детали',
        nameUz: 'Kuzov qismlari',
        nameUzCyrl: 'Кузов қисмлари',
        icon: '🚗',
        createdAt: new Date(),
      }
    ];

    await db.insert(categories).values(categoryData).onConflictDoNothing();
    console.log('✅ Categories created');

    // Create sample products
    const sampleProducts = [
      {
        id: nanoid(),
        code: 'HW-ENG-001',
        name: 'Поршневой комплект HOWO A7',
        nameUz: 'Piston to\'plami HOWO A7',
        nameUzCyrl: 'Поршен тўплами HOWO A7',
        description: 'Оригинальный поршневой комплект для двигателей HOWO A7. Высокое качество, долговечность.',
        categoryId: categoryData[0].id,
        brand: 'HOWO',
        size: 'D12.42',
        priceUsd: 450,
        priceUzs: '5850000',
        quantity: 15,
        images: ['https://via.placeholder.com/300x300?text=Поршень'],
        isActive: true,
        createdAt: new Date(),
        updatedAt: new Date(),
      },
      {
        id: nanoid(),
        code: 'HW-BRK-002',
        name: 'Тормозные колодки передние',
        nameUz: 'Old tormoz plitalari',
        nameUzCyrl: 'Олд тормоз плиталари',
        description: 'Высококачественные тормозные колодки для передних осей HOWO',
        categoryId: categoryData[1].id,
        brand: 'HOWO',
        priceUsd: 85,
        priceUzs: '1105000',
        quantity: 25,
        images: ['https://via.placeholder.com/300x300?text=Колодки'],
        isActive: true,
        createdAt: new Date(),
        updatedAt: new Date(),
      },
      {
        id: nanoid(),
        code: 'HW-TRN-003',
        name: 'Сцепление в сборе ZF',
        nameUz: 'ZF debriyaj to\'plami',
        nameUzCyrl: 'ZF дебрияж тўплами',
        description: 'Комплект сцепления ZF для коробок передач HOWO. Оригинальное качество.',
        categoryId: categoryData[2].id,
        brand: 'ZF',
        diameter: '430mm',
        priceUsd: 890,
        priceUzs: '11570000',
        quantity: 8,
        images: ['https://via.placeholder.com/300x300?text=Сцепление'],
        isActive: true,
        createdAt: new Date(),
        updatedAt: new Date(),
      },
      {
        id: nanoid(),
        code: 'HW-ELC-004',
        name: 'Генератор 28V 100A',
        nameUz: 'Generator 28V 100A',
        nameUzCyrl: 'Генератор 28V 100A',
        description: 'Генератор переменного тока 28V 100A для грузовиков HOWO',
        categoryId: categoryData[3].id,
        brand: 'Bosch',
        priceUsd: 320,
        priceUzs: '4160000',
        quantity: 12,
        images: ['https://via.placeholder.com/300x300?text=Генератор'],
        isActive: true,
        createdAt: new Date(),
        updatedAt: new Date(),
      },
      {
        id: nanoid(),
        code: 'HW-BDY-005',
        name: 'Бампер передний HOWO A7',
        nameUz: 'Old bamper HOWO A7',
        nameUzCyrl: 'Олд бампер HOWO A7',
        description: 'Передний бампер для кабины HOWO A7. Усиленная конструкция.',
        categoryId: categoryData[4].id,
        brand: 'HOWO',
        priceUsd: 180,
        priceUzs: '2340000',
        quantity: 6,
        images: ['https://via.placeholder.com/300x300?text=Бампер'],
        isActive: true,
        createdAt: new Date(),
        updatedAt: new Date(),
      }
    ];

    await db.insert(products).values(sampleProducts).onConflictDoNothing();
    console.log('✅ Sample products created');

    console.log('🎉 Database seeding completed successfully!');
    
  } catch (error) {
    console.error('❌ Error seeding database:', error);
    throw error;
  }
}

// Run seed if this file is executed directly
seedDatabase()
  .then(() => {
    console.log('✅ Seeding complete');
    process.exit(0);
  })
  .catch((error) => {
    console.error('❌ Seeding failed:', error);
    process.exit(1);
  });

export { seedDatabase };