const PASSWORD_HASH_ITERATIONS = 310000;
const PASSWORD_HASH_VERSION = "pbkdf2-sha256";

function bytesToHex(bytes) {
  return Array.from(bytes, byte => byte.toString(16).padStart(2, "0")).join("");
}

function hexToBytes(hex) {
  return new Uint8Array(hex.match(/.{2}/g).map(byte => parseInt(byte, 16)));
}

function equalHex(left, right) {
  if (left.length !== right.length) return false;
  let difference = 0;
  for (let index = 0; index < left.length; index++) {
    difference |= left.charCodeAt(index) ^ right.charCodeAt(index);
  }
  return difference === 0;
}

async function derivePasswordHash(password, salt, iterations) {
  const encoder = new TextEncoder();
  const key = await crypto.subtle.importKey(
    "raw",
    encoder.encode(password),
    "PBKDF2",
    false,
    ["deriveBits"]
  );
  const bits = await crypto.subtle.deriveBits(
    { name: "PBKDF2", salt, iterations, hash: "SHA-256" },
    key,
    256
  );
  return new Uint8Array(bits);
}

export async function legacyHashPassword(password) {
  const encoder = new TextEncoder();
  const data = encoder.encode(password + "::ELITE_SCHOOLS_SECRET");
  return bytesToHex(new Uint8Array(await crypto.subtle.digest("SHA-256", data)));
}

export async function hashPassword(password) {
  const salt = crypto.getRandomValues(new Uint8Array(16));
  const derived = await derivePasswordHash(password, salt, PASSWORD_HASH_ITERATIONS);
  return `${PASSWORD_HASH_VERSION}$${PASSWORD_HASH_ITERATIONS}$${bytesToHex(salt)}$${bytesToHex(derived)}`;
}

export function isCurrentPasswordHash(passwordHash) {
  return typeof passwordHash === "string" && passwordHash.startsWith(`${PASSWORD_HASH_VERSION}$`);
}

export async function verifyPassword(password, passwordHash) {
  if (typeof passwordHash !== "string") return false;
  if (/^[a-f0-9]{64}$/i.test(passwordHash)) {
    return equalHex(await legacyHashPassword(password), passwordHash.toLowerCase());
  }

  const [version, iterationText, saltHex, expectedHex] = passwordHash.split("$");
  const iterations = Number(iterationText);
  if (version !== PASSWORD_HASH_VERSION || !Number.isInteger(iterations) ||
      iterations < 100000 || iterations > 1000000 ||
      !/^[a-f0-9]{32}$/i.test(saltHex) || !/^[a-f0-9]{64}$/i.test(expectedHex)) {
    return false;
  }

  const actual = bytesToHex(await derivePasswordHash(password, hexToBytes(saltHex), iterations));
  return equalHex(actual, expectedHex.toLowerCase());
}

export function generateOTP() {
  const range = 90000000;
  const limit = Math.floor(0x100000000 / range) * range;
  const values = new Uint32Array(1);
  let random;
  do {
    crypto.getRandomValues(values);
    random = values[0];
  } while (random >= limit);
  const num = 10000000 + (random % range);
  return "TEMP-" + num;
}

export function requireRole(role) {
  const loggedRole = sessionStorage.getItem("loggedInRole");
  const hasIdentity = role === "admin"
    ? sessionStorage.getItem("loggedInReg") === "ADMIN"
    : Boolean(sessionStorage.getItem("loggedInId"));
  if (loggedRole !== role || !hasIdentity) {
    alert("Access denied! Please log in with the correct account.");
    window.location.href = "index.html";
  }
}