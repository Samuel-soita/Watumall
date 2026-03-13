import { db } from './db';
import { users } from './schema';
import bcrypt from 'bcrypt';

const createAdmin = async () => {
  try {
    const password = 'adminpassword';
    const hashedPassword = await bcrypt.hash(password, 10);
    
    await db.insert(users).values({
      name: 'Watu Admin',
      email: 'admin@watumall.com',
      password: hashedPassword,
      role: 'admin',
    });
    
    console.log('Admin user created successfully:');
    console.log('Email: admin@watumall.com');
    console.log('Password: adminpassword');
    process.exit(0);
  } catch (error: any) {
    if (error.code === 'ER_DUP_ENTRY') {
      console.log('Admin already exists.');
    } else {
      console.error('Error creating admin:', error);
    }
    process.exit(1);
  }
};

createAdmin();
