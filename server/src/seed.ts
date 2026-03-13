import { db } from './db';
import { products } from './schema';

const sampleProducts = [
  {
    name: 'Holographic Neural Link',
    description: 'Experience pure digital consciousness with the latest neural interface.',
    price: '1299.99',
    category: 'Electronics',
    imageUrl: 'https://images.unsplash.com/photo-1622979135225-d2ba269cf1ac?auto=format&fit=crop&q=80&w=800',
    stock: 15,
  },
  {
    name: 'Quantum Precision Watch',
    description: 'Timekeeping accurate to the atomic level, wrapped in obsidian glass.',
    price: '549.50',
    category: 'Accessories',
    imageUrl: 'https://images.unsplash.com/photo-1523275335684-37898b6baf30?auto=format&fit=crop&q=80&w=800',
    stock: 25,
  },
  {
    name: 'Iridescent Glide Drone',
    description: 'Silent propulsion system with 8K holographic imaging capabilities.',
    price: '899.00',
    category: 'Electronics',
    imageUrl: 'https://images.unsplash.com/photo-1473968512647-3e44a224fe8f?auto=format&fit=crop&q=80&w=800',
    stock: 10,
  },
  {
    name: 'Neon Flux Sneakers',
    description: 'Adaptive cushioning that glows with your biometric rhythm.',
    price: '210.00',
    category: 'Fashion',
    imageUrl: 'https://images.unsplash.com/photo-1542291026-7eec264c27ff?auto=format&fit=crop&q=80&w=800',
    stock: 50,
  },
  {
    name: 'Glassmorphic Smart Home Hub',
    description: 'Control your entire ecosystem through a single sheet of intelligent glass.',
    price: '349.99',
    category: 'Smart Home',
    imageUrl: 'https://images.unsplash.com/photo-1558346490-a72e53ae2d4f?auto=format&fit=crop&q=80&w=800',
    stock: 30,
  },
  {
    name: 'Cyberpunk Leather Jacket',
    description: 'Self-repairing smart fabric with integrated HUD feedback.',
    price: '450.00',
    category: 'Fashion',
    imageUrl: 'https://images.unsplash.com/photo-1551028711-0303b2184582?auto=format&fit=crop&q=80&w=800',
    stock: 12,
  }
];

async function seed() {
  console.log('🌱 Seeding products...');
  for (const product of sampleProducts) {
    // @ts-ignore
    await db.insert(products).values(product);
  }
  console.log('✅ Seeding complete!');
  process.exit(0);
}

seed().catch(err => {
  console.error('❌ Seeding failed:', err);
  process.exit(1);
});
