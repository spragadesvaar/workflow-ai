import bcrypt from 'bcryptjs';

export async function hashPassword(password: string): Promise<string> {
  const salt = await bcrypt.genSalt(10);
  return bcrypt.hash(password, salt);
}

export async function comparePassword(password: string, hash: string): Promise<boolean> {
  return bcrypt.compare(password, hash);
}

/**
 * SSRF Protection: Ensure URLs passed to HTTP actions do not target internal networks or cloud metadata
 */
export function isUrlSafe(urlString: string): { safe: boolean; reason?: string } {
  try {
    const parsed = new URL(urlString);
    
    // Protocol check
    if (parsed.protocol !== 'http:' && parsed.protocol !== 'https:') {
      return { safe: false, reason: 'Protocol must be http or https' };
    }

    const hostname = parsed.hostname.toLowerCase();

    // Loopback checks
    if (
      hostname === 'localhost' ||
      hostname === '127.0.0.1' ||
      hostname === '0.0.0.0' ||
      hostname === '::1' ||
      hostname.endsWith('.localhost')
    ) {
      return { safe: false, reason: 'Access to localhost/loopback addresses is forbidden' };
    }

    // AWS/GCP/Azure instance metadata service (169.254.169.254)
    if (hostname === '169.254.169.254' || hostname.startsWith('169.254.')) {
      return { safe: false, reason: 'Access to cloud instance metadata service is forbidden' };
    }

    // Private IP ranges (RFC 1918)
    // 10.0.0.0/8
    if (/^10\.\d{1,3}\.\d{1,3}\.\d{1,3}$/.test(hostname)) {
      return { safe: false, reason: 'Access to private 10.0.0.0/8 network is forbidden' };
    }

    // 172.16.0.0/12
    if (/^172\.(1[6-9]|2\d|3[01])\.\d{1,3}\.\d{1,3}$/.test(hostname)) {
      return { safe: false, reason: 'Access to private 172.16.0.0/12 network is forbidden' };
    }

    // 192.168.0.0/16
    if (/^192\.168\.\d{1,3}\.\d{1,3}$/.test(hostname)) {
      return { safe: false, reason: 'Access to private 192.168.0.0/16 network is forbidden' };
    }

    return { safe: true };
  } catch (err: any) {
    return { safe: false, reason: `Malformed URL: ${err.message}` };
  }
}

/**
 * Recursively redacts sensitive keys in objects before persisting to logs or sending to frontend
 */
export function redactSecrets(data: any): any {
  if (!data || typeof data !== 'object') {
    return data;
  }

  if (Array.isArray(data)) {
    return data.map(item => redactSecrets(item));
  }

  const SENSITIVE_KEY_REGEX = /(password|secret|token|apikey|api_key|auth|bearer|credential|private_key)/i;
  const result: Record<string, any> = {};

  for (const [key, value] of Object.entries(data)) {
    if (SENSITIVE_KEY_REGEX.test(key) && typeof value === 'string') {
      result[key] = value.length > 8 ? `${value.substring(0, 3)}***${value.substring(value.length - 2)}` : '***REDACTED***';
    } else if (typeof value === 'object' && value !== null) {
      result[key] = redactSecrets(value);
    } else {
      result[key] = value;
    }
  }

  return result;
}
