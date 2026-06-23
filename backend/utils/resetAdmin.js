const mongoose = require('mongoose');
const bcrypt = require('bcryptjs');
require('dotenv').config();

const reset = async () => {
  try {
    await mongoose.connect(process.env.MONGODB_URI || 'mongodb://localhost:27017/careerpilot-cameroon');
    console.log('Connected to MongoDB');

    const newPassword = 'Admin@1234';
    const hash = await bcrypt.hash(newPassword, 12);

    const result = await mongoose.connection.collection('users').updateOne(
      { email: 'admin@careerpilot.cm' },
      { $set: { password: hash } }
    );

    if (result.matchedCount === 0) {
      console.log('Admin user not found — run seedData.js first');
    } else {
      console.log('Password reset successfully');
      console.log('  Email   : admin@careerpilot.cm');
      console.log('  Password: Admin@1234');
    }

    process.exit(0);
  } catch (err) {
    console.error('Error:', err.message);
    process.exit(1);
  }
};

reset();
