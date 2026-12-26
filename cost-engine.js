/**
 * AZIAR FOURNITURE — Cost Engine v0.8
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
 * Estimate board count using area + kerf waste factor for standard Egger/MDF sheets (default 2800x2070 mm).
 */
export function calculateBoardsNeeded({
  parts = [],
  boardLengthMm = 2800,
  boardWidthMm = 2070,
  kerfMm = 4,
  wasteFactor = 1.18,
}) {
  const boardAreaM2 = (boardLengthMm * boardWidthMm) / 1e6;
  if (boardAreaM2 <= 0) return { totalAreaM2: 0, boardsCount: 0 };

  let totalAreaM2 = 0;
  for (const part of parts) {
    const qty = Math.max(0, Number(part.quantity) || 0);
    const l = Math.max(0, (Number(part.lengthMm) || 0) + kerfMm);
    const w = Math.max(0, (Number(part.widthMm) || 0) + kerfMm);
    totalAreaM2 += (l * w * qty) / 1e6;
  }

  const adjustedArea = totalAreaM2 * wasteFactor;
  return {
    totalAreaM2: roundMmToMetres(totalAreaM2),
    adjustedAreaM2: roundMmToMetres(adjustedArea),
    boardsCount: adjustedArea > 0 ? Math.max(1, Math.ceil(adjustedArea / boardAreaM2)) : 0,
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
    throw new Error('sellingMarginPercent must be in [0, 100)');
  }

  const directCostsDzd = roundDZD(directCostLines.reduce((sum, line, index) => {
    if (!line || typeof line !== 'object') throw new Error(`directCostLines[${index}] must be an object`);
    assertFiniteNonNegative(line.quantity, `directCostLines[${index}].quantity`);
    assertFiniteNonNegative(line.unitPriceDzd, `directCostLines[${index}].unitPriceDzd`);
    return sum + line.quantity * line.unitPriceDzd;
  }, 0));

  const overheadDzd = roundDZD(directCostsDzd * (overheadPercent / 100));
  const totalCostDzd = roundDZD(directCostsDzd + overheadDzd + exceptionalCostsDzd);
  const sellingPriceDzd = roundDZD(totalCostDzd / (1 - sellingMarginPercent / 100));
  const profitDzd = roundDZD(sellingPriceDzd - totalCostDzd);

  return {
    directCostsDzd,
    overheadPercent,
    overheadDzd,
    exceptionalCostsDzd: roundDZD(exceptionalCostsDzd),
    totalCostDzd,
    sellingMarginPercent,
    sellingPriceDzd,
    profitDzd,
  };
}

/** Calculate equal or custom installment amounts; last installment absorbs rounding. */
export function calculateInstallments(totalDzd, countOrShares) {
  assertFiniteNonNegative(totalDzd, 'totalDzd');
  const shares = Array.isArray(countOrShares)
    ? countOrShares
    : Array.from({ length: countOrShares }, () => 1);
  if (!shares.length || shares.some((s) => !Number.isFinite(s) || s <= 0)) {
    throw new Error('shares must be positive numbers');
  }
  const shareSum = shares.reduce((a, b) => a + b, 0);
  let allocated = 0;
  return shares.map((share, i) => {
    if (i === shares.length - 1) return roundDZD(totalDzd - allocated);
    const amount = roundDZD((totalDzd * share) / shareSum);
    allocated = roundDZD(allocated + amount);
    return amount;
  });
}
