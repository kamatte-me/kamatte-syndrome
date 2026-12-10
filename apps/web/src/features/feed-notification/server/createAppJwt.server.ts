import { createSign } from 'node:crypto';

const CLOCK_DRIFT_SECONDS = 60;
const LIFETIME_SECONDS = 600;

function encodeSegment(value: object): string {
  return Buffer.from(JSON.stringify(value)).toString('base64url');
}

export function createAppJwt(
  clientId: string,
  privateKey: string,
  now: Date = new Date(),
): string {
  const issuedAt = Math.floor(now.getTime() / 1000) - CLOCK_DRIFT_SECONDS;
  const unsignedToken = [
    encodeSegment({ alg: 'RS256', typ: 'JWT' }),
    encodeSegment({
      iat: issuedAt,
      exp: issuedAt + LIFETIME_SECONDS,
      iss: clientId,
    }),
  ].join('.');
  const signature = createSign('RSA-SHA256')
    .update(unsignedToken)
    .sign(privateKey.replaceAll('\\n', '\n'), 'base64url');

  return `${unsignedToken}.${signature}`;
}
