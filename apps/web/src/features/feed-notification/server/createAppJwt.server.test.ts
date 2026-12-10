import { createVerify, generateKeyPairSync } from 'node:crypto';
import { describe, expect, it } from 'vitest';
import { createAppJwt } from './createAppJwt.server';

const { privateKey, publicKey } = generateKeyPairSync('rsa', {
  modulusLength: 2048,
  privateKeyEncoding: { type: 'pkcs1', format: 'pem' },
  publicKeyEncoding: { type: 'spki', format: 'pem' },
});
const now = new Date('2026-12-11T00:00:00Z');
const nowSeconds = now.getTime() / 1000;

function decodeSegment(segment: string | undefined): unknown {
  return JSON.parse(Buffer.from(segment ?? '', 'base64url').toString());
}

describe('createAppJwt', () => {
  it('signs an RS256 token issued by the client id that expires within ten minutes', () => {
    const [header, payload, signature] = createAppJwt(
      'test-client-id',
      privateKey,
      now,
    ).split('.');

    expect(decodeSegment(header)).toEqual({ alg: 'RS256', typ: 'JWT' });
    expect(decodeSegment(payload)).toEqual({
      iat: nowSeconds - 60,
      exp: nowSeconds + 540,
      iss: 'test-client-id',
    });
    expect(
      createVerify('RSA-SHA256')
        .update(`${header}.${payload}`)
        .verify(publicKey, signature ?? '', 'base64url'),
    ).toBe(true);
  });

  it('accepts a private key whose line breaks are escaped', () => {
    const escapedPrivateKey = privateKey.replaceAll('\n', '\\n');

    expect(createAppJwt('test-client-id', escapedPrivateKey, now)).toBe(
      createAppJwt('test-client-id', privateKey, now),
    );
  });

  it('fails without leaking the key when the private key is not a PEM key', () => {
    const sign = () => createAppJwt('test-client-id', 'not-a-private-key', now);

    expect(sign).toThrow(
      'Unable to sign the GitHub App JWT: the private key is not a valid PEM key.',
    );
    expect(sign).not.toThrow('not-a-private-key');
  });
});
