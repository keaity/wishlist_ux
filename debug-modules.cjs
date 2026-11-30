const { spawn } = require('child_process');
const path = require('path');
const fs = require('fs');

const nodeBin = 'C:\\Users\\User\\AppData\\Local\\Programs\\DeepSeek Harness\\resources\\runtime\\primary-runtime\\dependencies\\node\\bin';
const projectRoot = 'D:\\User\\Desktop\\wishlist ux';

// Try to find pnpm.cmd or pnpm.ps1 in common locations
function findPnpm() {
  const candidates = [
    path.join(nodeBin, 'pnpm.cmd'),
    path.join(nodeBin, 'pnpm.ps1'),
    path.join(process.env.APPDATA, 'npm', 'pnpm.cmd'),
    path.join(process.env.LOCALAPPDATA, 'pnpm', 'pnpm.cmd'),
    path.join(projectRoot, 'node_modules', '.pnpm', 'node_modules', '.bin', 'pnpm.cmd'),
  ];
  
  for (const c of candidates) {
    if (fs.existsSync(c)) {
      return c;
    }
  }
  return null;
}

const pnpmPath = findPnpm();
if (pnpmPath) {
  console.log('Found pnpm at:', pnpmPath);
} else {
  console.log('pnpm not found, trying npx approach...');
}

// Try running vite via node with proper module resolution
const viteCliPath = path.join(projectRoot, 'node_modules', 'vite', 'dist', 'node', 'cli.js');
console.log('Looking for vite CLI at:', viteCliPath);
console.log('Exists:', fs.existsSync(viteCliPath));

// List node_modules/vite/dist if exists
const viteDist = path.join(projectRoot, 'node_modules', 'vite', 'dist');
if (fs.existsSync(viteDist)) {
  console.log('vite/dist contents:', fs.readdirSync(viteDist));
} else {
  console.log('vite/dist does not exist');
}

// List node_modules/.pnpm
const pnpmDir = path.join(projectRoot, 'node_modules', '.pnpm');
if (fs.existsSync(pnpmDir)) {
  const items = fs.readdirSync(pnpmDir);
  console.log('.pnpm contents (first 10):', items.slice(0, 10));
} else {
  console.log('.pnpm does not exist');
}

// Check for rolldown
const rolldownPath = path.join(projectRoot, 'node_modules', 'rolldown');
console.log('rolldown exists:', fs.existsSync(rolldownPath));
