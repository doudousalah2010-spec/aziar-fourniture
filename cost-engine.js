/**
 * AZIAR FOURNITURE — Cost Engine v0.1
 * Currency: DZD. Pure functions; no database or network dependency.
 * IMPORTANT: quantities and unit prices must come from verified project data.
 */

const roundDZD = (value) => Math.round((value + Number.EPSILON) * 100) / 100;
const roundMmToMetres = (value) => Math.round((value + Number.EPSILON) * 1000) / 1000;

function assertFiniteNonNegative(value, field) {
  if (!Number.isFinite(value) || value < 0) {
    throw new Error(`${field} must be a finite, non-negative number`);
  }
}

/** Calculate PVC length for all selected edges of one part, in metres. */
export function calculatePvc(part, pricePerMeterDzd) {
  const { lengthMm, widthMm, quantity = 1, edges = {} } = part;
  assertFiniteNonNegative(lengthMm, 'lengthMm');
  assertFiniteNonNegative(widthMm, 'widthMm');
  assertFiniteNonNegative(pricePerMeterDzd, 'pricePerMeterDzd');
  if (!Number.isInteger(quantity) || quantity < 1) throw new Error('quantity must be a positive integer');

  const selected = {
    top: Boolean(edges.top),
    bottom: Boolean(edges.bottom),
    left: Boolean(edges.left),
    right: Boolean(edges.right),
  };
  const edgeLengthMm = (selected.top || selected.bottom ? lengthMm * (Number(selected.top) + Number(selected.bottom)) : 0)
    + widthMm * (Number(selected.left) + Number(selected.right));
  const totalLengthM = (edgeLengthMm * quantity) / 1000;
  return {
    selectedEdges: selected,
    totalLengthM: roundMmToMetres(totalLengthM),
    costDzd: roundDZD(totalLengthM * pricePerMeterDzd),
  };
}

/**
 * Calculate project cost and selling price.
 * directCostLines: [{name, quantity, unitPriceDzd}] — include MDF, PVC, glue,
 * accessories, hardware and any other direct project materials/services exactly once.
 * overheadPercent: workshop overhead applied to direct costs (default 30%).
 * exceptionalCostsDzd: separately entered costs outside the normal 30% overhead.
 * sellingMarginPercent: profit as a percentage of final selling price (0.. <100).
 */
export function calculateProjectPrice({
  directCostLines,
  overheadPercent = 30,
  exceptionalCostsDzd = 0,
  sellingMarginPercent,
}) {
  if (!Array.isArray(directCostLines)) throw new Error('directCostLines must be an array');
  assertFiniteNonNegative(overheadPercent, 'overheadPercent');
  assertFiniteNonNegative(exceptionalCostsDzd, 'exceptionalCostsDzd');
  if (!Number.isFinite(sellingMarginPercent) || sellingMarginPercent < 0 || sellingMarginPercent >= 100) {
    throw new Error('sellingMarginPercent must be between 0 (inclusive) and 100 (exclusive)');
  }

  const lines = directCostLines.map((line, index) => {
    assertFiniteNonNegative(line.quantity, `directCostLines[${index}].quantity`);
    assertFiniteNonNegative(line.unitPriceDzd, `directCostLines[${index}].unitPriceDzd`);
    return {
      name: String(line.name ?? `Line ${index + 1}`),
      quantity: line.quantity,
      unitPriceDzd: line.unitPriceDzd,
      totalDzd: roundDZD(line.quantity * line.unitPriceDzd),
    };
  });

  const directMaterialsTotalDzd = roundDZD(lines.reduce((sum, line) => sum + line.totalDzd, 0));
  const overheadTotalDzd = roundDZD(directMaterialsTotalDzd * overheadPercent / 100);
  const totalCostDzd = roundDZD(directMaterialsTotalDzd + overheadTotalDzd + exceptionalCostsDzd);
  const sellingPriceDzd = roundDZD(totalCostDzd / (1 - sellingMarginPercent / 100));
  const profitDzd = roundDZD(sellingPriceDzd - totalCostDzd);
  const effectiveMarginPercent = sellingPriceDzd === 0 ? 0 : roundDZD(profitDzd / sellingPriceDzd * 100);

  return {
    currency: 'DZD',
    lines,
    directMaterialsTotalDzd,
    overheadPercent,
    overheadTotalDzd,
    exceptionalCostsDzd: roundDZD(exceptionalCostsDzd),
    totalCostDzd,
    sellingMarginPercent,
    sellingPriceDzd,
    profitDzd,
    effectiveMarginPercent,
  };
}

/** Validate a flexible payment schedule. Percentages must total exactly 100 (0.001 tolerance). */
export function validatePaymentSchedule(schedule) {
  if (!Array.isArray(schedule) || schedule.length === 0) throw new Error('Payment schedule must contain at least one installment');
  let total = 0;
  for (const [index, item] of schedule.entries()) {
    if (!Number.isFinite(item.percentage) || item.percentage < 0 || item.percentage > 100) {
      throw new Error(`schedule[${index}].percentage must be between 0 and 100`);
    }
    total += item.percentage;
  }
  if (Math.abs(total - 100) > 0.001) throw new Error(`Payment percentages must total 100%; received ${roundDZD(total)}%`);
  return true;
}

/** Calculate installment amounts from the approved selling price. */
export function calculateInstallments(sellingPriceDzd, schedule) {
  assertFiniteNonNegative(sellingPriceDzd, 'sellingPriceDzd');
  validatePaymentSchedule(schedule);
  let allocated = 0;
  return schedule.map((item, index) => {
    const amountDzd = index === schedule.length - 1
      ? roundDZD(sellingPriceDzd - allocated)
      : roundDZD(sellingPriceDzd * item.percentage / 100);
    allocated = roundDZD(allocated + amountDzd);
    return { ...item, amountDzd };
  });
}

// Example: direct costs 100,000 DZD; 30% overhead; 20% margin on selling price.
// Result: total cost 130,000 DZD; selling price 162,500 DZD; profit 32,500 DZD.
