import { jwtVerify } from "jose";

export async function verifyToken(token) {
  try {
    if (!token) return null;
    const rawSecret = process.env.SECRET_KEY || process.env.NEXTAUTH_SECRET;
    if (!rawSecret) return null;

    const secret = new TextEncoder().encode(rawSecret);
    const { payload } = await jwtVerify(token, secret);
    return payload;
  } catch {
    return null;
  }
}
