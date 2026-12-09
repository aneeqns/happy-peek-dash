export const REQUEST_LIMITS = {
  ai: { limit: 10, seconds: 60 },
  aiGlobal: { limit: 100, seconds: 3600 },
  aiDemo: { limit: 3, seconds: 86400 },
  aiDemoGlobal: { limit: 20, seconds: 3600 },
  quotes: { limit: 60, seconds: 60 },
  creator: { limit: 5, seconds: 900 },
};

/** Both AI experiences share these buckets; browser account labels never grant real-account limits. */
export function aiQuotaBuckets(userId: string | null, networkKey: string) {
  return userId
    ? [
        { bucket: `ai:user:${userId}`, ...REQUEST_LIMITS.ai },
        { bucket: 'ai:global', ...REQUEST_LIMITS.aiGlobal },
      ]
    : [
        { bucket: `ai:demo:${networkKey}`, ...REQUEST_LIMITS.aiDemo },
        { bucket: 'ai:demo:global', ...REQUEST_LIMITS.aiDemoGlobal },
      ];
}

export async function consumeAIAllowance(
  userId: string | null,
  networkKey: string,
  consume: (bucket: string, limit: number, seconds: number) => Promise<boolean>,
) {
  for (const rule of aiQuotaBuckets(userId, networkKey)) {
    if (!(await consume(rule.bucket, rule.limit, rule.seconds))) return rule;
  }
  return null;
}

export function validCreatorExpiry(raw: string, now = Date.now()) {
  const expiry = Number(raw);
  return Number.isSafeInteger(expiry) && expiry > now && expiry <= now + 12 * 60 * 60 * 1000;
}

export function sameOriginRequest(request: Request) {
  const origin = request.headers.get('origin');
  return origin === new URL(request.url).origin && request.headers.get('sec-fetch-site') !== 'cross-site';
}