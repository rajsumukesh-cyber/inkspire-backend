require('dotenv').config();

module.exports = {
  PORT: process.env.PORT || 5000,
  JWT_SECRET: process.env.JWT_SECRET || 'inkspire_super_secret_jwt_key_2026',
  JWT_EXPIRES_IN: process.env.JWT_EXPIRES_IN || '7d',
  BCRYPT_SALT_ROUNDS: 10,
  CATEGORIES: [
    'Technology',
    'Design',
    'Web Development',
    'Career & Growth',
    'Artificial Intelligence',
    'Cloud Computing'
  ]
};
