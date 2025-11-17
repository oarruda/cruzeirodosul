/**
 * Usage: node scripts/set-admin.js <SERVICE_ACCOUNT_JSON> <UID>
 * Example: node scripts/set-admin.js ./serviceAccountKey.json tG6ie9GMnhfASCDngdIEskMzl6v1
 *
 * This script sets a custom user claim { admin: true } for the specified UID.
 * You must run this from a trusted environment with the Firebase service account JSON.
 */

const admin = require('firebase-admin');
const path = require('path');

async function main() {
  const [ , , keyPath, uid ] = process.argv;
  if (!keyPath || !uid) {
    console.error('Usage: node scripts/set-admin.js <SERVICE_ACCOUNT_JSON> <UID>');
    process.exit(1);
  }

  const serviceAccount = require(path.resolve(process.cwd(), keyPath));

  admin.initializeApp({
    credential: admin.credential.cert(serviceAccount)
  });

  try {
    await admin.auth().setCustomUserClaims(uid, { admin: true });
    console.log('Custom claim admin=true set for', uid);
    process.exit(0);
  } catch (err) {
    console.error('Error setting custom claim:', err);
    process.exit(1);
  }
}

main();
