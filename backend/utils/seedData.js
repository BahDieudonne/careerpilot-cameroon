const mongoose = require('mongoose');
const bcrypt = require('bcryptjs');
require('dotenv').config();

const seed = async () => {
  try {
    await mongoose.connect(process.env.MONGODB_URI || 'mongodb://localhost:27017/careerpilot-cameroon');
    console.log('Connected to MongoDB');

    const User = require('../models/User');

    const existing = await User.findOne({ email: 'admin@careerpilot.cm' });
    if (existing) {
      console.log('Admin user already exists:', existing.email);
      process.exit(0);
    }

    const admin = await User.create({
      fullName: 'CareerPilot Admin',
      email: 'admin@careerpilot.cm',
      password: 'Admin@1234',
      role: 'admin',
      region: 'South West',
      city: 'Buea',
      isEmailVerified: true,
      phone: '+237600000000',
    });

    console.log('\n✅ Admin user created:');
    console.log('   Email   :', admin.email);
    console.log('   Password: Admin@1234');
    console.log('   Role    :', admin.role);
    console.log('\nChange the password after first login!\n');

    process.exit(0);
  } catch (err) {
    console.error('Seed error:', err.message);
    process.exit(1);
  }
};

seed();
