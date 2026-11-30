const { spawn } = require('child_process');
const path = require('path');

const nodeBin = 'C:\\Users\\User\\AppData\\Local\\Programs\\DeepSeek Harness\\resources\\runtime\\primary-runtime\\dependencies\\node\\bin\\node.exe';
const viteCli = 'D:\\User\\Desktop\\wishlist ux\\node_modules\\vite\\bin\\vite.js';
const projectRoot = 'D:\\User\\Desktop\\wishlist ux';

const child = spawn(nodeBin, [viteCli], {
  cwd: projectRoot,
  stdio: 'inherit',
  env: {
    ...process.env,
    NODE_OPTIONS: '--no-warnings',
  }
});

child.on('error', (err) => {
  console.error('Failed:', err);
});
