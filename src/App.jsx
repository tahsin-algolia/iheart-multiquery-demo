import {
  Configure,
  InstantSearch,
  SearchBox,
  useHits,
  useInstantSearch,
  usePagination,
} from 'react-instantsearch';
import {
  MARKET_LABELS,
  SUPPORTED_MARKETS,
  resolveMarketCountry,
} from './markets.js';
import { searchClient, setSelectedCountry } from './searchClient';

const indexName = import.meta.env.VITE_ALGOLIA_INDEX_NAME;
const defaultLocalMarket = resolveMarketCountry(
  import.meta.env.VITE_LOCAL_MARKET_COUNTRY,
);

const TYPE_LABELS = {
  live: 'Live Station',
  track: 'Track',
  album: 'Album',
  episode: 'Episode',
  artist: 'Artist',
  podcast: 'Podcast',
  playlist: 'Playlist',
};

function Logo() {
  return (
    <div className="brand" aria-label="iHeart">
      <span className="brand-mark">♥</span>
      <span className="brand-text">iHeart</span>
    </div>
  );
}

function HitImage({ hit }) {
  if (hit.img) {
    return <img className="hit-image" src={hit.img} alt="" loading="lazy" />;
  }

  return <div className="hit-image hit-image-placeholder">♪</div>;
}

function ResultType({ hit }) {
  const label = TYPE_LABELS[hit.type] || hit.type || 'Result';
  return <div className="hit-subtitle">{label}</div>;
}

function HitCard({ hit, variant = 'standard' }) {
  return (
    <article className={`hit-card hit-card-${variant}`}>
      <HitImage hit={hit} />
      <div className="hit-copy">
        <div className="hit-title">{hit.name || 'Untitled'}</div>
        <ResultType hit={hit} />
      </div>
    </article>
  );
}

function CountrySwitcher() {
  const { refresh, setIndexUiState } = useInstantSearch();

  return (
    <select
      className="type-select"
      defaultValue={defaultLocalMarket}
      aria-label="Choose local market"
      onChange={(event) => {
        setSelectedCountry(event.target.value);

        setIndexUiState((uiState) => ({
          ...uiState,
          page: 0,
        }));

        refresh();
      }}
    >
      {SUPPORTED_MARKETS.map((code) => (
        <option key={code} value={code}>
          {MARKET_LABELS[code]}
        </option>
      ))}
    </select>
  );
}

function SplitResults() {
  const { items } = useHits();

  const topHit = items[0];
  const resultHits = items.slice(1);

  return (
    <>
      <section className="section top-result-section">
        <h2>Top result</h2>

        <div className="top-result-container">
          {topHit ? <HitCard hit={topHit} variant="top" /> : <div className="empty-state">No top result</div>}
        </div>
      </section>

      <section className="section results-section">
        <h2>Search results</h2>

        <ol className="results-list">
          {resultHits.map((hit) => (
            <li className="results-item" key={hit.objectID}>
              <HitCard hit={hit} />
            </li>
          ))}
        </ol>
      </section>
    </>
  );
}

function Pager() {
  const { pages, currentRefinement, nbPages, refine } = usePagination({
    padding: 2,
  });

  if (nbPages <= 1) return null;

  return (
    <nav className="pager" aria-label="Pagination">
      {pages.map((page) => (
        <button
          key={page}
          type="button"
          className={page === currentRefinement ? 'page-button active' : 'page-button'}
          onClick={() => refine(page)}
        >
          {page + 1}
        </button>
      ))}
    </nav>
  );
}

function AppShell() {
  return (
    <>
      <header className="app-header">
        <Logo />

        <div className="search-controls">
          <SearchBox
            placeholder="Search iHeart"
            classNames={{
              root: 'searchbox-root',
              form: 'searchbox-form',
              input: 'searchbox-input',
              submit: 'searchbox-submit',
              reset: 'searchbox-reset',
              loadingIndicator: 'searchbox-loading',
            }}
          />
          <CountrySwitcher />
        </div>
      </header>

      <main className="app-main">
        <SplitResults />
        <Pager />
      </main>
    </>
  );
}

export default function App() {
  return (
    <InstantSearch searchClient={searchClient} indexName={indexName} routing>
      <Configure hitsPerPage={10} />
      <AppShell />
    </InstantSearch>
  );
}
