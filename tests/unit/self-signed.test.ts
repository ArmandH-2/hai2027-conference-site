import { X509Certificate, createPrivateKey } from 'node:crypto';
import { describe, expect, it } from 'vitest';
import { selfSignedCertificate } from '../e2e/self-signed';

describe('selfSignedCertificate', () => {
  const { key, cert } = selfSignedCertificate('localhost');
  const x509 = new X509Certificate(cert);

  it('is a certificate for the host, signed by its own key', () => {
    expect(x509.subject).toBe('CN=localhost');
    expect(x509.issuer).toBe(x509.subject);
    expect(x509.checkHost('localhost')).toBe('localhost');
    expect(x509.verify(x509.publicKey)).toBe(true);
    expect(x509.checkPrivateKey(createPrivateKey(key))).toBe(true);
  });

  it('is valid now', () => {
    const now = Date.now();
    expect(Date.parse(x509.validFrom)).toBeLessThan(now);
    expect(Date.parse(x509.validTo)).toBeGreaterThan(now);
  });

  it('gets a new key on every call', () => {
    expect(selfSignedCertificate('localhost').key).not.toBe(key);
  });
});
