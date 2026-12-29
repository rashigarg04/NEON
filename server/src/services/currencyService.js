import ExchangeRate from '../models/ExchangeRate.js';
import { isDbConnected } from '../utils/productNormalizer.js';

const CACHE_TTL_MS = 6 * 60 * 60 * 1000;

export async function getCurrencyRates(base = 'USD') {
  const normalizedBase = String(base || 'USD').trim().toUpperCase();
  const apiUrl = String(process.env.EXCHANGE_RATE_API_URL || '').trim();

  if (isDbConnected()) {
    const cached = await ExchangeRate.findOne({ base: normalizedBase }).lean();
    if (
      cached &&
      cached.fetchedAt &&
      Date.now() - new Date(cached.fetchedAt).getTime() < CACHE_TTL_MS &&
      cached.rates
    ) {
      return {
        liveRatesAvailable: true,
        base: normalizedBase,
        rates: cached.rates,
        updatedAt: cached.fetchedAt,
        disclaimer:
          'Converted prices are estimates based on cached exchange rates. Original product currency remains authoritative.',
      };
    }
  }

  if (!apiUrl) {
    return {
      liveRatesAvailable: false,
      base: normalizedBase,
      rates: null,
      updatedAt: null,
      disclaimer:
        'External exchange-rate API is not configured (EXCHANGE_RATE_API_URL is unset). Showing original product currency only.',
    };
  }

  const controller = new AbortController();
  const timeout = setTimeout(() => controller.abort(), 5000);
  try {
    const res = await fetch(apiUrl, { signal: controller.signal });
    if (!res.ok) throw new Error(`Exchange API HTTP ${res.status}`);
    const data = await res.json();
    const rates = data?.rates || data?.conversion_rates;
    if (!rates || typeof rates !== 'object') {
      throw new Error('Invalid exchange rate response payload');
    }

    const fetchedAt = new Date();
    if (isDbConnected()) {
      await ExchangeRate.findOneAndUpdate(
        { base: normalizedBase },
        { base: normalizedBase, rates, source: 'external_api', fetchedAt },
        { upsert: true, new: true }
      );
    }

    return {
      liveRatesAvailable: true,
      base: normalizedBase,
      rates,
      updatedAt: fetchedAt.toISOString(),
      disclaimer:
        'Converted prices are estimates only. Original product currency remains authoritative.',
    };
  } catch (error) {
    console.warn(`[CURRENCY] Rate fetch failed: ${error.message}`);
    return {
      liveRatesAvailable: false,
      base: normalizedBase,
      rates: null,
      updatedAt: null,
      disclaimer:
        'Exchange rate service temporarily unavailable. Showing original product currency only.',
    };
  } finally {
    clearTimeout(timeout);
  }
}
