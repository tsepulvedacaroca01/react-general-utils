import type { JWTPayload, JWTVerifyResult } from 'jose';
import { decodeProtectedHeader, importSPKI, jwtVerify } from 'jose';

type JwtVerifier = {
  key: Uint8Array | Awaited<ReturnType<typeof importSPKI>>;
  /** Siempre un único algoritmo por llave para impedir ataques de confusión de algoritmo. */
  algorithms: [string];
};

let verifiersPromise: Promise<JwtVerifier[]> | null = null;

/**
 * Normaliza un PEM con saltos de línea reales o literales `\n` (archivos `.env` de una línea)
 * y tolera comillas envolventes.
 */
function normalizePem(value: string): string {
  return value
    .trim()
    .replace(/^(["'])([\s\S]*)\1$/, '$2')
    .replace(/\\n/g, '\n')
    .trim();
}

async function buildJwtVerifiers(): Promise<JwtVerifier[]> {
  const verifiers: JwtVerifier[] = [];

  const publicKey = process.env.JWT_PUBLIC_KEY?.trim();

  if (publicKey) {
    const algorithm = process.env.JWT_ALGORITHM?.trim() || 'ES256';

    try {
      if (algorithm.startsWith('HS')) {
        throw new Error(`JWT_PUBLIC_KEY requires an asymmetric JWT_ALGORITHM (got ${algorithm}).`);
      }

      verifiers.push({
        key: await importSPKI(normalizePem(publicKey), algorithm),
        algorithms: [algorithm],
      });
    } catch (error) {
      console.error('[jwt] Could not load JWT_PUBLIC_KEY; ignoring it.', error);
    }
  }

  const secret = process.env.JWT_SECRET?.trim();

  if (secret) verifiers.push({ key: new TextEncoder().encode(secret), algorithms: ['HS256'] });

  return verifiers;
}

function getJwtVerifiers(): Promise<JwtVerifier[]> {
  if (!verifiersPromise) {
    verifiersPromise = buildJwtVerifiers().catch((error: unknown) => {
      verifiersPromise = null;
      console.error('[jwt] Could not load the JWT verification keys.', error);

      return [];
    });
  }

  return verifiersPromise;
}

/** Limpia la caché interna de llaves de verificación (útil en tests). */
export function resetJwtVerifiersForTests(): void {
  verifiersPromise = null;
}

/** Devuelve `true` cuando existe al menos una llave pública o secreto configurado. */
export async function isJwtVerificationConfigured(): Promise<boolean> {
  return (await getJwtVerifiers()).length > 0;
}

/**
 * Verifica firma, expiración y estructura de un JWT seleccionando la llave por el header `alg`.
 * Cada llave queda fijada a un único algoritmo para prevenir confusión de algoritmo y rechazar
 * siempre `alg: none`. Lanza si el token no es válido.
 */
export async function verifyJwt<P extends JWTPayload = JWTPayload>(
  token: string,
): Promise<JWTVerifyResult<P>> {
  const verifiers = await getJwtVerifiers();
  const { alg } = decodeProtectedHeader(token);
  const verifier = verifiers.find((candidate) => alg !== undefined && candidate.algorithms[0] === alg);

  if (!verifier) throw new Error('No verification key configured for this token.');

  return jwtVerify<P>(token, verifier.key, { algorithms: verifier.algorithms });
}
