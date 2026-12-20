import { strict as assert } from 'node:assert';
import { assertCheckoutAmount } from './support/checkoutAssertions';

function runNegativeValidation(): void {
  // Correct value must pass.
  assertCheckoutAmount(3239, 3239, 'Correct total should pass');

  // Incorrect value must fail.
  assert.throws(
    () => assertCheckoutAmount(3339, 3239, 'Incorrect total should fail'),
    { name: 'AssertionError' },
  );

  // Incorrect subtotal must also fail.
  assert.throws(
    () => assertCheckoutAmount(3099, 2999, 'Incorrect subtotal should fail'),
    { name: 'AssertionError' },
  );

  console.log('Negative validation completed successfully.');
  console.log('Correct values: PASS');
  console.log('Incorrect values: correctly rejected');
}

// Execute only when this file is run directly.
if (require.main === module) {
  runNegativeValidation();
}