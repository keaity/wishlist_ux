const { spawn } = require('child_process');
const path = require('path');

const nodeBin = 'C:\\Users\\User\\AppData\\Local\\Programs\\DeepSeek Harness\\resources\\runtime\\primary-runtime\\dependencies\\node\\bin\\node.exe';
const viteCli = 'D:\\User\\Desktop\\wishlist ux\\node_modules\\vite\\bin\\vite.js';
const projectRoot = 'D:\\User\\Desktop\\wishlist ux';

console.log('Starting Vite dev server...');
console.log('Node:', nodeBin);
console.log('Vite CLI:', viteCli);
console.log('Project:', projectRoot);

const child = spawn(nodeBin, [viteCli, '--host'], {
  cwd: projectRoot,
  stdio: 'inherit',
  env: {
    ...process.env,
    NODE_PATH: path.join(projectRoot, 'node_modules'),
  }
});

child.on('error', (err) => {
  console.error('Failed to start:', err);
});
