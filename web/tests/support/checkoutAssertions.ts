import { strict as assert } from 'node:assert';

export function assertCheckoutAmount(
  actualCents: number,
  expectedCents: number,
  message: string,
): void {
  assert.equal(actualCents, expectedCents, message);
}