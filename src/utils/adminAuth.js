const ADMIN_SALT = 'zentro-lk-salt-v1';
const ADMIN_PASSWORD_HASH =
  import.meta.env.VITE_ADMIN_PASSWORD_HASH ||
  '76516227116f54eca175e3ea7d0fdfa958f23996bbfbbf0af2cc20437c6a58ea';

const ALLOWED_ADMIN_EMAILS = ['zentrolanka36@gmail.com', 'admin@zentro.lk'];

// Pure-JS SHA-256 fallback for non-HTTPS LAN previews where crypto.subtle may be unavailable
function sha256Fallback(ascii) {
  const rightRotate = (value, amount) => (value >>> amount) | (value << (32 - amount));
  const mathPow = Math.pow;
  const maxWord = mathPow(2, 32);
  let result = '';

  const words = [];
  const asciiBitLength = ascii.length * 8;
  const hash = (sha256Fallback.h = sha256Fallback.h || []);
  const k = (sha256Fallback.k = sha256Fallback.k || []);
  let primeCounter = k.length;

  const isComposite = {};
  for (let candidate = 2; primeCounter < 64; candidate++) {
    if (!isComposite[candidate]) {
      for (let i = 0; i < 313; i += candidate) {
        isComposite[i] = candidate;
      }
      hash[primeCounter] = (mathPow(candidate, 0.5) * maxWord) | 0;
      k[primeCounter++] = (mathPow(candidate, 1 / 3) * maxWord) | 0;
    }
  }

  const padded = ascii + '\x80';
  let str = padded;
  while ((str.length % 64) - 56) str += '\x00';
  for (let i = 0; i < str.length; i++) {
    const j = str.charCodeAt(i);
    if (j >> 8) return '';
    words[i >> 2] |= j << (((3 - i) % 4) * 8);
  }
  words[words.length] = (asciiBitLength / maxWord) | 0;
  words[words.length] = asciiBitLength;

  const workingHash = hash.slice(0);
  for (let j = 0; j < words.length; ) {
    const w = words.slice(j, (j += 16));
    const oldHash = workingHash.slice(0);

    for (let i = 0; i < 64; i++) {
      const w15 = w[i - 15];
      const w2 = w[i - 2];

      const a = workingHash[0];
      const e = workingHash[4];
      const temp1 =
        workingHash[7] +
        (rightRotate(e, 6) ^ rightRotate(e, 11) ^ rightRotate(e, 25)) +
        ((e & workingHash[5]) ^ (~e & workingHash[6])) +
        k[i] +
        (w[i] =
          i < 16
            ? w[i]
            : (w[i - 16] +
                (rightRotate(w15, 7) ^ rightRotate(w15, 18) ^ (w15 >>> 3)) +
                w[i - 7] +
                (rightRotate(w2, 17) ^ rightRotate(w2, 19) ^ (w2 >>> 10))) |
              0);
      const temp2 =
        (rightRotate(a, 2) ^ rightRotate(a, 13) ^ rightRotate(a, 22)) +
        ((a & workingHash[1]) ^ (a & workingHash[2]) ^ (workingHash[1] & workingHash[2]));

      workingHash.unshift((temp1 + temp2) | 0);
      workingHash[4] = (workingHash[4] + temp1) | 0;
      workingHash.pop();
    }

    for (let i = 0; i < 8; i++) {
      workingHash[i] = (workingHash[i] + oldHash[i]) | 0;
    }
  }

  for (let i = 0; i < 8; i++) {
    for (let j = 3; j + 1; j--) {
      const b = (workingHash[i] >> (j * 8)) & 255;
      result += (b < 16 ? 0 : '') + b.toString(16);
    }
  }
  return result;
}

async function computeSaltedSha256(password) {
  const payload = `${ADMIN_SALT}:${password}`;
  if (typeof window !== 'undefined' && window.crypto?.subtle) {
    const encoded = new TextEncoder().encode(payload);
    const digest = await window.crypto.subtle.digest('SHA-256', encoded);
    return Array.from(new Uint8Array(digest))
      .map((b) => b.toString(16).padStart(2, '0'))
      .join('');
  }
  const utf8Bytes = unescape(encodeURIComponent(payload));
  return sha256Fallback(utf8Bytes);
}

function constantTimeEqual(a, b) {
  if (typeof a !== 'string' || typeof b !== 'string' || a.length !== b.length) {
    return false;
  }
  let diff = 0;
  for (let i = 0; i < a.length; i++) {
    diff |= a.charCodeAt(i) ^ b.charCodeAt(i);
  }
  return diff === 0;
}

export async function verifyAdminCredentials(emailInput, passwordInput) {
  const normalizedEmail = (emailInput || '').trim().toLowerCase();
  if (!ALLOWED_ADMIN_EMAILS.includes(normalizedEmail) || !passwordInput) {
    return { ok: false };
  }

  const candidateHash = await computeSaltedSha256(passwordInput);
  if (!constantTimeEqual(candidateHash, ADMIN_PASSWORD_HASH)) {
    return { ok: false };
  }

  return { ok: true, email: normalizedEmail };
}
