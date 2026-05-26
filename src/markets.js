export const SUPPORTED_MARKETS = ['CA', 'US', 'AU'];

const DEFAULT_MARKET = 'AU';

/** @param {string | undefined} value */
export function resolveMarketCountry(value) {
  if (value && SUPPORTED_MARKETS.includes(value)) {
    return value;
  }
  return DEFAULT_MARKET;
}

export const MARKET_LABELS = {
  CA: 'Canada',
  US: 'USA',
  AU: 'Australia',
};
