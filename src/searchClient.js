import { liteClient as algoliasearch } from 'algoliasearch/lite';
import { resolveMarketCountry } from './markets.js';

const appId = import.meta.env.VITE_ALGOLIA_APP_ID;
const apiKey = import.meta.env.VITE_ALGOLIA_SEARCH_API_KEY;

const baseClient = algoliasearch(appId, apiKey);

let selectedCountry = resolveMarketCountry(
  import.meta.env.VITE_LOCAL_MARKET_COUNTRY,
);

export function setSelectedCountry(country) {
  selectedCountry = resolveMarketCountry(country);
}

export const searchClient = {
  ...baseClient,

  async search(requests) {
    if (!requests?.length || requests.length > 1) {
      return baseClient.search(requests);
    }

    const [request] = requests;
    const params = request.params || {};

    const isFirstPage = (params.page || 0) === 0;

    if (!isFirstPage) {
      return baseClient.search(requests);
    }

    const pageSize = params.hitsPerPage || 10;

    if (pageSize < 1) {
      return baseClient.search(requests);
    }
    const topCount = 1;
    const restCount = pageSize - topCount;

    const response = await baseClient.search([
      {
        ...request,
        params: {
          ...params,
          hitsPerPage: topCount,
          page: 0,
          optionalFilters: [
            `live.country:${selectedCountry}<score=1>`,
          ],
          enableReRanking: false,
        },
      },
      {
        ...request,
        params: {
          ...params,
          hitsPerPage: restCount + topCount,
          page: 0,
          optionalFilters: [],
        },
      },
    ]);

    const [boosted, regular] = response.results;

    const boostedHits = boosted.hits.slice(0, topCount);
    const boostedIds = new Set(boostedHits.map((hit) => hit.objectID));

    const regularHits = regular.hits
      .filter((hit) => !boostedIds.has(hit.objectID))
      .slice(0, restCount);

    return {
      results: [
        {
          ...regular,
          hits: [...boostedHits, ...regularHits],
          hitsPerPage: pageSize,
          page: 0,
        },
      ],
    };
  },
};
