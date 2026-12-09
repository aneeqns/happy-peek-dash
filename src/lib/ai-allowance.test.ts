import { test } from 'node:test';
import assert from 'node:assert/strict';
import { aiQuotaBuckets, consumeAIAllowance } from './security-rules';

test('demo gets three shared AI requests per rolling 24-hour window', async () => {
  const counts = new Map<string, number>();
  const consume = async (bucket: string, limit: number) => {
    const count = (counts.get(bucket) ?? 0) + 1;
    counts.set(bucket, count);
    return count <= limit;
  };
  for (let i = 0; i < 3; i++) assert.equal(await consumeAIAllowance(null, 'network', consume), null);
  assert.deepEqual(await consumeAIAllowance(null, 'network', consume), { bucket: 'ai:demo:network', limit: 3, seconds: 86400 });
});

test('demo global spending is limited to twenty requests per hour', async () => {
  let count = 0;
  const consume = async (bucket: string, limit: number) => bucket === 'ai:demo:global' ? ++count <= limit : true;
  for (let i = 0; i < 20; i++) assert.equal(await consumeAIAllowance(null, `network-${i}`, consume), null);
  assert.deepEqual(await consumeAIAllowance(null, 'another', consume), { bucket: 'ai:demo:global', limit: 20, seconds: 3600 });
});

test('demo exhaustion cannot consume or block the separate verified-account allowance', async () => {
  const seen: string[] = [];
  const consume = async (bucket: string) => { seen.push(bucket); return !bucket.startsWith('ai:demo:'); };
  assert.ok(await consumeAIAllowance(null, 'network', consume));
  assert.equal(await consumeAIAllowance('verified-id', 'network', consume), null);
  assert.deepEqual(seen, ['ai:demo:network', 'ai:user:verified-id', 'ai:global']);
  assert.deepEqual(aiQuotaBuckets('verified-id', 'network'), [
    { bucket: 'ai:user:verified-id', limit: 10, seconds: 60 },
    { bucket: 'ai:global', limit: 100, seconds: 3600 },
  ]);
});