import { randomBytes, scryptSync } from 'crypto';
const pw = process.argv[2];
if (!pw) { console.error('Pemakaian: npm run hash -- "passwordmu"'); process.exit(1); }
const salt = randomBytes(16).toString('hex');
console.log(`${salt}:${scryptSync(pw, salt, 64).toString('hex')}`);
