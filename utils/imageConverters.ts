export interface ConversionResult {
  code: string;
  language: string;
  description: string;
}

// Base64 Data URI
export function toBase64DataURI(imageData: string): ConversionResult {
  return {
    code: `const imageDataURI = "${imageData}";
// To use:
// const img = new Image();
// img.src = imageDataURI;
// Or in HTML: <img src="\${imageDataURI}" />`,
    language: 'javascript',
    description: 'Base64 Data URI - Most common format, works directly in browsers'
  };
}

// Python bytes array
export function toPythonBytes(imageData: string): ConversionResult {
  const base64Data = imageData.split(',')[1];
  return {
    code: `import base64
from io import BytesIO
from PIL import Image

# Base64 encoded image data
image_base64 = "${base64Data}"

# Decode and reconstruct image
image_bytes = base64.b64decode(image_base64)
image = Image.open(BytesIO(image_bytes))

# Save or display
image.save("reconstructed_image.png")
# image.show()`,
    language: 'python',
    description: 'Python bytes with PIL/Pillow - Convert to image object'
  };
}

// Node.js Buffer
export function toNodeBuffer(imageData: string): ConversionResult {
  const base64Data = imageData.split(',')[1];
  return {
    code: `const fs = require('fs');

// Base64 encoded image data
const imageBase64 = "${base64Data}";

// Convert to buffer and save
const imageBuffer = Buffer.from(imageBase64, 'base64');
fs.writeFileSync('reconstructed_image.png', imageBuffer);

// Or use directly in Node.js
// const imageStream = Buffer.from(imageBase64, 'base64');`,
    language: 'javascript',
    description: 'Node.js Buffer - For server-side JavaScript image processing'
  };
}

// Hex string representation
export function toHexString(canvas: HTMLCanvasElement): ConversionResult {
  const ctx = canvas.getContext('2d');
  if (!ctx) return { code: '', language: 'javascript', description: '' };

  const imageData = ctx.getImageData(0, 0, canvas.width, canvas.height);
  const hexArray: string[] = [];

  for (let i = 0; i < imageData.data.length; i += 4) {
    const r = imageData.data[i].toString(16).padStart(2, '0');
    const g = imageData.data[i + 1].toString(16).padStart(2, '0');
    const b = imageData.data[i + 2].toString(16).padStart(2, '0');
    const a = imageData.data[i + 3].toString(16).padStart(2, '0');
    hexArray.push(`${r}${g}${b}${a}`);
  }

  const hexString = hexArray.join('');
  const preview = hexString.length > 500 ? hexString.substring(0, 500) + '...' : hexString;

  return {
    code: `// Image dimensions: ${canvas.width}x${canvas.height}
// Hex pixel data (RGBA format)
const width = ${canvas.width};
const height = ${canvas.height};
const hexPixels = "${preview}";

// Reconstruct image
function hexToImage(hexString, width, height) {
  const canvas = document.createElement('canvas');
  canvas.width = width;
  canvas.height = height;
  const ctx = canvas.getContext('2d');
  const imageData = ctx.createImageData(width, height);

  for (let i = 0; i < hexString.length; i += 8) {
    const pixelIndex = (i / 8) * 4;
    imageData.data[pixelIndex] = parseInt(hexString.substr(i, 2), 16);     // R
    imageData.data[pixelIndex + 1] = parseInt(hexString.substr(i + 2, 2), 16); // G
    imageData.data[pixelIndex + 2] = parseInt(hexString.substr(i + 4, 2), 16); // B
    imageData.data[pixelIndex + 3] = parseInt(hexString.substr(i + 6, 2), 16); // A
  }

  ctx.putImageData(imageData, 0, 0);
  return canvas.toDataURL();
}`,
    language: 'javascript',
    description: 'Hex String (Raw Pixel Data) - Low-level RGBA pixel representation'
  };
}

// RGB Array format
export function toRGBArray(canvas: HTMLCanvasElement): ConversionResult {
  const ctx = canvas.getContext('2d');
  if (!ctx) return { code: '', language: 'javascript', description: '' };

  const imageData = ctx.getImageData(0, 0, canvas.width, canvas.height);
  const rgbArray: number[][] = [];

  for (let i = 0; i < imageData.data.length; i += 4) {
    rgbArray.push([
      imageData.data[i],
      imageData.data[i + 1],
      imageData.data[i + 2],
      imageData.data[i + 3]
    ]);
  }

  const preview = JSON.stringify(rgbArray.slice(0, 50)) + (rgbArray.length > 50 ? ',...' : '');

  return {
    code: `// Image dimensions: ${canvas.width}x${canvas.height}
// RGB pixel array format: [[R,G,B,A], [R,G,B,A], ...]
const width = ${canvas.width};
const height = ${canvas.height};
const pixels = ${preview};

// Reconstruct image from RGB array
function rgbArrayToImage(pixels, width, height) {
  const canvas = document.createElement('canvas');
  canvas.width = width;
  canvas.height = height;
  const ctx = canvas.getContext('2d');
  const imageData = ctx.createImageData(width, height);

  pixels.forEach((pixel, i) => {
    const offset = i * 4;
    imageData.data[offset] = pixel[0];     // R
    imageData.data[offset + 1] = pixel[1]; // G
    imageData.data[offset + 2] = pixel[2]; // B
    imageData.data[offset + 3] = pixel[3]; // A
  });

  ctx.putImageData(imageData, 0, 0);
  return canvas.toDataURL();
}`,
    language: 'javascript',
    description: 'RGB Array - Structured pixel data as nested arrays'
  };
}

// Binary String
export function toBinaryString(imageData: string): ConversionResult {
  const base64Data = imageData.split(',')[1];
  const binaryString = atob(base64Data);
  const preview = binaryString.substring(0, 200).split('').map(c =>
    c.charCodeAt(0).toString(2).padStart(8, '0')
  ).join('');

  return {
    code: `// Binary representation (first 200 chars shown)
const binaryData = "${preview}...";

// Full conversion in browser:
function base64ToBinary(base64) {
  const binary = atob(base64);
  const bytes = new Uint8Array(binary.length);
  for (let i = 0; i < binary.length; i++) {
    bytes[i] = binary.charCodeAt(i);
  }
  return bytes;
}

// Reconstruct image from binary
const imageBase64 = "${base64Data.substring(0, 100)}...";
const bytes = base64ToBinary(imageBase64);
const blob = new Blob([bytes], { type: 'image/png' });
const url = URL.createObjectURL(blob);
// Use url in <img> tag`,
    language: 'javascript',
    description: 'Binary String - Raw binary representation of image bytes'
  };
}

// ASCII Art representation (visual approximation)
export function toASCIIArt(canvas: HTMLCanvasElement): ConversionResult {
  const ctx = canvas.getContext('2d');
  if (!ctx) return { code: '', language: 'text', description: '' };

  const asciiChars = '@%#*+=-:. ';
  const targetWidth = 80;
  const targetHeight = Math.floor((canvas.height / canvas.width) * targetWidth * 0.5);

  const tempCanvas = document.createElement('canvas');
  tempCanvas.width = targetWidth;
  tempCanvas.height = targetHeight;
  const tempCtx = tempCanvas.getContext('2d');
  if (!tempCtx) return { code: '', language: 'text', description: '' };

  tempCtx.drawImage(canvas, 0, 0, targetWidth, targetHeight);
  const imageData = tempCtx.getImageData(0, 0, targetWidth, targetHeight);

  let asciiArt = '';
  for (let y = 0; y < targetHeight; y++) {
    for (let x = 0; x < targetWidth; x++) {
      const offset = (y * targetWidth + x) * 4;
      const r = imageData.data[offset];
      const g = imageData.data[offset + 1];
      const b = imageData.data[offset + 2];
      const brightness = (r + g + b) / 3;
      const charIndex = Math.floor((brightness / 255) * (asciiChars.length - 1));
      asciiArt += asciiChars[charIndex];
    }
    asciiArt += '\n';
  }

  return {
    code: `const asciiArt = \`${asciiArt}\`;

// This is a visual approximation of the image using ASCII characters
// Not suitable for exact reconstruction, but can be displayed in terminals
console.log(asciiArt);`,
    language: 'text',
    description: 'ASCII Art - Visual representation (not exact reconstruction)'
  };
}

// SVG Path data (for vector approximation)
export function toSVGData(canvas: HTMLCanvasElement): ConversionResult {
  return {
    code: `// SVG embedding of raster image
const svgCode = \`<svg xmlns="http://www.w3.org/2000/svg"
     xmlns:xlink="http://www.w3.org/1999/xlink"
     width="${canvas.width}"
     height="${canvas.height}">
  <image width="${canvas.width}"
         height="${canvas.height}"
         xlink:href="${canvas.toDataURL()}"/>
</svg>\`;

// Use in HTML:
// document.body.innerHTML = svgCode;
// Or save as .svg file`,
    language: 'xml',
    description: 'SVG with embedded image - Scalable vector format with raster data'
  };
}

// JSON pixel data
export function toJSONPixels(canvas: HTMLCanvasElement): ConversionResult {
  const ctx = canvas.getContext('2d');
  if (!ctx) return { code: '', language: 'json', description: '' };

  const imageData = ctx.getImageData(0, 0, canvas.width, canvas.height);
  const pixels = Array.from(imageData.data);
  const preview = JSON.stringify(pixels.slice(0, 100)) + '...';

  return {
    code: `{
  "width": ${canvas.width},
  "height": ${canvas.height},
  "format": "RGBA",
  "pixels": ${preview}
}

// Reconstruct from JSON:
function jsonToImage(jsonData) {
  const canvas = document.createElement('canvas');
  canvas.width = jsonData.width;
  canvas.height = jsonData.height;
  const ctx = canvas.getContext('2d');
  const imageData = ctx.createImageData(jsonData.width, jsonData.height);
  jsonData.pixels.forEach((value, i) => {
    imageData.data[i] = value;
  });
  ctx.putImageData(imageData, 0, 0);
  return canvas.toDataURL();
}`,
    language: 'json',
    description: 'JSON Pixel Data - Structured format with metadata'
  };
}
