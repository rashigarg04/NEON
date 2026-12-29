export function formatEstimatedConversion({
  amount,
  fromCurrency = 'USD',
  targetCurrency,
  ratesData,
}) {
  if (amount === null || amount === undefined || Number.isNaN(Number(amount))) {
    return null;
  }
  const targetCode = targetCurrency?.code || 'USD';
  const sourceCode = String(fromCurrency || 'USD').toUpperCase();

  if (sourceCode === targetCode) return null;
  if (!ratesData?.liveRatesAvailable || !ratesData?.rates) {
    return null;
  }

  const rates = ratesData.rates;
  const fromRate = sourceCode === ratesData.base ? 1 : Number(rates[sourceCode]);
  const toRate = targetCode === ratesData.base ? 1 : Number(rates[targetCode]);
  if (!fromRate || !toRate || !Number.isFinite(fromRate) || !Number.isFinite(toRate)) {
    return null;
  }

  const converted = (Number(amount) / fromRate) * toRate;
  const decimals = targetCode === 'JPY' ? 0 : 2;
  const symbol = targetCurrency?.symbol || `${targetCode} `;
  return `Est. ${symbol}${converted.toLocaleString(undefined, {
    minimumFractionDigits: decimals,
    maximumFractionDigits: decimals,
  })} ${targetCode}`;
}
