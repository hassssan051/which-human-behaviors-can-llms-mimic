/* eslint-disable @typescript-eslint/no-require-imports */
const fs = require('fs');
const xml = fs.readFileSync('scratch/unzipped/word/document.xml', 'utf8');
const text = xml.replace(/<w:p[^>]*>/g, '\n').replace(/<[^>]+>/g, '');
fs.writeFileSync('scratch/spec_text.txt', text);
console.log('Extracted to scratch/spec_text.txt');
