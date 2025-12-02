#!/usr/bin/env node

const fs = require('fs');
const path = require('path');
const { execSync } = require('child_process');

console.log('🚀 TaskEarn Setup Script');
console.log('========================\n');

// Check if Node.js is installed
try {
  execSync('node --version', { stdio: 'ignore' });
  console.log('✅ Node.js is installed');
} catch (error) {
  console.error('❌ Node.js is not installed. Please install Node.js v16 or higher.');
  process.exit(1);
}

// Check if npm is installed
try {
  execSync('npm --version', { stdio: 'ignore' });
  console.log('✅ npm is installed');
} catch (error) {
  console.error('❌ npm is not installed. Please install npm.');
  process.exit(1);
}

// Install dependencies
console.log('\n📦 Installing dependencies...');
try {
  execSync('npm install', { stdio: 'inherit' });
  console.log('✅ Root dependencies installed');
} catch (error) {
  console.error('❌ Failed to install root dependencies');
  process.exit(1);
}

// Install client dependencies
console.log('\n📦 Installing client dependencies...');
try {
  process.chdir('client');
  execSync('npm install', { stdio: 'inherit' });
  console.log('✅ Client dependencies installed');
  process.chdir('..');
} catch (error) {
  console.error('❌ Failed to install client dependencies');
  process.exit(1);
}

// Install server dependencies
console.log('\n📦 Installing server dependencies...');
try {
  process.chdir('server');
  execSync('npm install', { stdio: 'inherit' });
  console.log('✅ Server dependencies installed');
  process.chdir('..');
} catch (error) {
  console.error('❌ Failed to install server dependencies');
  process.exit(1);
}

// Create environment files if they don't exist
console.log('\n🔧 Setting up environment files...');

// Server .env
const serverEnvPath = path.join(__dirname, 'server', '.env');
if (!fs.existsSync(serverEnvPath)) {
  const serverEnv = `NODE_ENV=development
PORT=5000
MONGODB_URI=mongodb://localhost:27017/task-earning
JWT_SECRET=your-super-secret-jwt-key-change-this-in-production
JWT_EXPIRE=30d
FRONTEND_URL=http://localhost:3000
UPLOAD_PATH=./uploads
MAX_FILE_SIZE=5MB
ADMIN_EMAIL=admin@taskearning.com
ADMIN_PASSWORD=admin123`;
  
  fs.writeFileSync(serverEnvPath, serverEnv);
  console.log('✅ Server .env file created');
} else {
  console.log('⚠️  Server .env file already exists');
}

// Client .env.local
const clientEnvPath = path.join(__dirname, 'client', '.env.local');
if (!fs.existsSync(clientEnvPath)) {
  const clientEnv = `NEXT_PUBLIC_API_URL=http://localhost:5000/api`;
  
  fs.writeFileSync(clientEnvPath, clientEnv);
  console.log('✅ Client .env.local file created');
} else {
  console.log('⚠️  Client .env.local file already exists');
}

// Create uploads directory
const uploadsDir = path.join(__dirname, 'server', 'uploads');
if (!fs.existsSync(uploadsDir)) {
  fs.mkdirSync(uploadsDir, { recursive: true });
  console.log('✅ Uploads directory created');
} else {
  console.log('⚠️  Uploads directory already exists');
}

console.log('\n🎉 Setup completed successfully!');
console.log('\nNext steps:');
console.log('1. Make sure MongoDB is running');
console.log('2. Update the environment variables in server/.env if needed');
console.log('3. Run "npm run dev" to start the development server');
console.log('4. Access the application at http://localhost:3000');
console.log('\nDemo Accounts:');
console.log('• User: user@demo.com / password: user123');
console.log('• Admin: admin@demo.com / password: admin123');
console.log('\nHappy earning! 💰');