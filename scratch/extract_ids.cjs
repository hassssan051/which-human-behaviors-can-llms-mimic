/* eslint-disable @typescript-eslint/no-require-imports */
const fs = require('fs');

const specText = fs.readFileSync('scratch/spec_text.txt', 'utf8');

// The spec has tables. The first column of the atomic codes table contains the IDs.
// For Course:
// 3.4 Atomic Course coding rules
// Atomic code
// board_entered ...

// I can just manually write down the arrays from the files to verify. Or use regex to pull them.
console.log('Script loaded.');
