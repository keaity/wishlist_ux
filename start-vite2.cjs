const { spawn } = require('child_process');
const path = require('path');

const nodeBin = 'C:\\Users\\User\\AppData\\Local\\Programs\\DeepSeek Harness\\resources\\runtime\\primary-runtime\\dependencies\\node\\bin\\node.exe';
const viteCli = 'D:\\User\\Desktop\\wishlist ux\\node_modules\\vite\\bin\\vite.js';
const projectRoot = 'D:\\User\\Desktop\\wishlist ux';

console.log('Starting Vite dev server...');

const child = spawn(nodeBin, [viteCli], {
  cwd: projectRoot,
  stdio: 'pipe',
  env: {
    ...process.env,
    NODE_PATH: path.join(projectRoot, 'node_modules'),
  }
});

let output = '';
child.stdout.on('data', (data) => {
  const text = data.toString();
  output += text;
  console.log(text.trim());
  
  // Check for the URL
  const match = text.match(/Local:\s+(https?:\/\/[^\s]+)/);
  if (match) {
    console.log('\n=== URL ===');
    console.log(match[1]);
    console.log('============\n');
  }
});

child.stderr.on('data', (data) => {
  console.error(data.toString().trim());
});

child.on('error', (err) => {
  console.error('Failed to start:', err);
});

// Keep alive
setTimeout(() => {
  console.log('Server still running...');
}, 60000);
