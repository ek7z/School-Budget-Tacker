import {
  computeAllocatedAmountCents,
  computeTotalBudgetCents,
  fromCents
} from './budgetMath.js';

test('computes the workbook total budget formula', () => {
  const total = computeTotalBudgetCents('15.00', 938, 10);
  expect(fromCents(total)).toBe('140700.00');
});

test('computes category allocation from percentage', () => {
  const total = computeTotalBudgetCents('15.00', 938, 10);
  const feeding = computeAllocatedAmountCents(total, 0.35);
  expect(fromCents(feeding)).toBe('49245.00');
});
