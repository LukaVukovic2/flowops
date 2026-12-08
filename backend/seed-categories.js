/**
 * Quick script to seed announcement categories
 * Run with: node seed-categories.js
 */

import supabase from './src/config/database.js';

const categories = [
  {
    id: 'aaaaaaaa-aaaa-aaaa-aaaa-aaaaaaaaaaaa',
    name: 'Održavanje',
    description: 'Planirano održavanje sustava',
    color: '#3B82F6'
  },
  {
    id: 'bbbbbbbb-bbbb-bbbb-bbbb-bbbbbbbbbbbb',
    name: 'Sigurnost',
    description: 'Sigurnosne obavijesti i upozorenja',
    color: '#EF4444'
  },
  {
    id: 'cccccccc-cccc-cccc-cccc-cccccccccccc',
    name: 'Nadogradnje',
    description: 'Nove značajke i nadogradnje sustava',
    color: '#10B981'
  },
  {
    id: 'dddddddd-dddd-dddd-dddd-dddddddddddd',
    name: 'Obavijesti',
    description: 'Opće obavijesti za korisnike',
    color: '#8B5CF6'
  }
];

async function seedCategories() {
  console.log('🌱 Seeding announcement categories...\n');

  try {
    // Check if categories already exist
    const { data: existing, error: checkError } = await supabase
      .from('announcement_categories')
      .select('id, name')
      .limit(1);

    if (checkError) {
      console.error('❌ Error checking categories:', checkError.message);
      process.exit(1);
    }

    if (existing && existing.length > 0) {
      console.log('✓ Categories already exist. Skipping seed.');
      
      // Show existing categories
      const { data: all } = await supabase
        .from('announcement_categories')
        .select('*')
        .order('name');
      
      console.log('\n📋 Existing categories:');
      all?.forEach(cat => {
        console.log(`  - ${cat.name} (${cat.color})`);
      });
      
      process.exit(0);
    }

    // Insert categories
    const { data, error } = await supabase
      .from('announcement_categories')
      .insert(categories)
      .select();

    if (error) {
      console.error('❌ Error inserting categories:', error.message);
      process.exit(1);
    }

    console.log('✓ Successfully seeded categories:\n');
    data.forEach(cat => {
      console.log(`  ✓ ${cat.name} - ${cat.description}`);
    });

    console.log('\n🎉 Categories seeded successfully!');
    process.exit(0);
  } catch (error) {
    console.error('❌ Unexpected error:', error.message);
    process.exit(1);
  }
}

seedCategories();
