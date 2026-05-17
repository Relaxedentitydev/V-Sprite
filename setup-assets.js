#!/usr/bin/env node

/**
 * Asset Organization Helper
 * 
 * This script helps organize your PNG assets into the correct folder structure.
 * Usage: node setup-assets.js
 */

import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';
import Store from 'electron-store';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const ASSET_MAPPING = {
  'Body_base.png': 'characters/default/layers/body/Body_base.png',
  'Body_outline.png': 'characters/default/layers/body/Body_outline.png',
  'Face_base.png': 'characters/default/layers/face/Face_base.png',
  'Face_outline.png': 'characters/default/layers/face/Face_outline.png',
  'Eyes_open.png': 'characters/default/layers/face/Eyes_open.png',
  'Eyes_closed.png': 'characters/default/layers/face/Eyes_closed.png',
  'Hair_base.png': 'characters/default/layers/hair/Hair_base.png',
  'Hair_outline.png': 'characters/default/layers/hair/Hair_outline.png',
  'Mouth_closed.png': 'characters/default/layers/face/Mouth_closed.png',
  'Mouth_open.png': 'characters/default/layers/face/Mouth_open.png',
};

// Initialize store to persist character folder setting
const store = new Store({
  schema: {
    characterFolder: { type: 'string' },
    colours: { type: 'object' }
  }
});

async function setupAssets() {
  console.log('V-Sprite Asset Setup\n');

  // Check if assets folder exists
  const assetDir = path.join(__dirname, 'tuber assets');
  if (!fs.existsSync(assetDir)) {
    console.error('❌ Could not find "tuber assets" folder');
    console.log('\nPlease ensure your PNGs are in a "tuber assets" folder in the project root.');
    process.exit(1);
  }

  // Create destination folders
  const folders = [
    'characters/default/layers/body',
    'characters/default/layers/face',
    'characters/default/layers/hair',
    'characters/default/layers/effects',
  ];

  folders.forEach(folder => {
    const fullPath = path.join(__dirname, folder);
    if (!fs.existsSync(fullPath)) {
      fs.mkdirSync(fullPath, { recursive: true });
      console.log(`✓ Created ${folder}`);
    }
  });

  // Copy assets
  let copied = 0;
  let skipped = 0;

  for (const [source, dest] of Object.entries(ASSET_MAPPING)) {
    const sourcePath = path.join(assetDir, source);
    const destPath = path.join(__dirname, dest);

    if (fs.existsSync(sourcePath)) {
      fs.copyFileSync(sourcePath, destPath);
      console.log(`✓ Copied ${source} → ${path.relative(__dirname, destPath)}`);
      copied++;
    } else {
      console.log(`⊘ Not found: ${source}`);
      skipped++;
    }
  }

  // Set character folder in store for automatic loading
  const characterFolderPath = path.join(__dirname, 'characters/default');
  store.set('characterFolder', characterFolderPath);
  console.log(`\n✓ Character folder set to: ${characterFolderPath}`);

  console.log(`\n✓ Setup complete: ${copied} assets copied, ${skipped} not found\n`);
  console.log('Ready to run: npm install && npm start');
}

setupAssets().catch(error => {
  console.error('Setup failed:', error);
  process.exit(1);
});
