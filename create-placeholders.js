#!/usr/bin/env node
// Create simple placeholder PNG files for testing

import fs from 'fs';
import path from 'path';

// Simple PNG file data (1x1 red pixel)
const createSimplePNG = (width = 100, height = 100, r = 200, g = 100, b = 100) => {
  // This creates a minimal valid PNG
  // PNG signature
  const signature = Buffer.from([137, 80, 78, 71, 13, 10, 26, 10]);
  
  // IHDR chunk (image header)
  const ihdr = Buffer.alloc(25);
  ihdr.writeUInt32BE(13, 0); // chunk length
  ihdr.write('IHDR', 4);
  ihdr.writeUInt32BE(width, 8); // width
  ihdr.writeUInt32BE(height, 12); // height
  ihdr.writeUInt8(8, 16); // bit depth
  ihdr.writeUInt8(2, 17); // color type (RGB)
  ihdr.writeUInt8(0, 18); // compression
  ihdr.writeUInt8(0, 19); // filter
  ihdr.writeUInt8(0, 20); // interlace
  // CRC (simplified, not actual CRC)
  ihdr.writeUInt32BE(0, 21);
  
  // IDAT chunk (image data) - single colored pixel
  const pixelData = Buffer.alloc(width * height * 3);
  for (let i = 0; i < pixelData.length; i += 3) {
    pixelData[i] = r;
    pixelData[i + 1] = g;
    pixelData[i + 2] = b;
  }
  
  const idat = Buffer.alloc(pixelData.length + 12);
  idat.writeUInt32BE(pixelData.length, 0);
  idat.write('IDAT', 4);
  pixelData.copy(idat, 8);
  idat.writeUInt32BE(0, idat.length - 4); // CRC
  
  // IEND chunk
  const iend = Buffer.from([0, 0, 0, 0, 73, 69, 78, 68, 174, 66, 96, 130]);
  
  return Buffer.concat([signature, ihdr, idat, iend]);
};

const layerFiles = [
  'layers/body/Body_base.png',
  'layers/body/Body_outline.png',
  'layers/face/Face_base.png',
  'layers/face/Face_outline.png',
  'layers/face/Eyes_open.png',
  'layers/face/Eyes_closed.png',
  'layers/face/Mouth_closed.png',
  'layers/face/Mouth_open.png',
  'layers/face/Mouth_scream.png',
  'layers/effects/Blush.png',
  'layers/effects/Sparkles.png',
  'layers/effects/Hearts.png',
  'layers/hair/Hair_back.png',
  'layers/hair/Hair_front.png'
];

const baseDir = new URL('.', import.meta.url).pathname;

layerFiles.forEach(file => {
  const fullPath = path.join(baseDir, 'characters/default', file);
  const dir = path.dirname(fullPath);
  
  // Create directory if it doesn't exist
  if (!fs.existsSync(dir)) {
    fs.mkdirSync(dir, { recursive: true });
  }
  
  // Create placeholder PNG
  const png = createSimplePNG(100, 100, 150, 100, 150);
  fs.writeFileSync(fullPath, png);
  console.log(`✓ Created ${file}`);
});

console.log('\n✓ All placeholder assets created!');
