export async function hashPassword(password) {
  const encoder = new TextEncoder();
  const data = encoder.encode(password + "::ELITE_SCHOOLS_SECRET");
  const hashBuffer = await crypto.subtle.digest("SHA-256", data);
  const hashArray = Array.from(new Uint8Array(hashBuffer));
  return hashArray.map(b => b.toString(16).padStart(2, "0")).join("");
}

export function generateOTP() {
  const num = Math.floor(1000 + Math.random() * 9000);
  return "TEMP-" + num;
}

export function requireRole(role) {
  const loggedRole = localStorage.getItem("loggedInRole");
  if (loggedRole !== role) {
    alert("Access denied! Please log in with the correct account.");
    window.location.href = "index.html";
  }
}