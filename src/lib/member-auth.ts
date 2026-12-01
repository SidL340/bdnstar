import { SignJWT, jwtVerify } from 'jose';
import { cookies } from 'next/headers';

export const MEMBER_COOKIE_NAME = 'member_session';

export interface MemberJwtPayload {
  memberId: string;
  membershipId: string;
}

function getJwtSecretKey(): Uint8Array {
  const secret =
    process.env.JWT_SECRET ||
    'brightstar-dev-fallback-secret-change-in-production-2083';
  return new TextEncoder().encode(secret);
}

export async function signMemberToken(payload: MemberJwtPayload): Promise<string> {
  return new SignJWT({
    memberId: payload.memberId,
    membershipId: payload.membershipId,
  })
    .setProtectedHeader({ alg: 'HS256' })
    .setIssuedAt()
    .setExpirationTime('7d')
    .sign(getJwtSecretKey());
}

export async function verifyMemberToken(
  token: string
): Promise<MemberJwtPayload | null> {
  try {
    const { payload } = await jwtVerify(token, getJwtSecretKey());
    if (
      typeof payload.memberId === 'string' &&
      typeof payload.membershipId === 'string'
    ) {
      return {
        memberId: payload.memberId,
        membershipId: payload.membershipId,
      };
    }
    return null;
  } catch {
    return null;
  }
}

export async function getMemberSession(): Promise<MemberJwtPayload | null> {
  const cookieStore = await cookies();
  const token = cookieStore.get(MEMBER_COOKIE_NAME)?.value;
  if (!token) return null;
  return verifyMemberToken(token);
}
