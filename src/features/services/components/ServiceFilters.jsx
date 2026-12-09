import { useEffect, useState } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import useDebouncedValue from '../../../shared/hooks/useDebouncedValue';
import { setFilter } from '../actions';
import { selectFilters } from '../selectors';

const SEARCH_DEBOUNCE_MS = 250;

export default function ServiceFilters({ categories }) {
  const dispatch = useDispatch();
  const filters = useSelector(selectFilters);
  const activeCategory = filters.get('category');
  const storedQuery = filters.get('query');

  // Keystrokes stay local; the store (and the filtered list) updates only after typing pauses.
  const [query, setQuery] = useState(storedQuery);
  const debouncedQuery = useDebouncedValue(query, SEARCH_DEBOUNCE_MS);

  useEffect(() => {
    if (debouncedQuery !== storedQuery) dispatch(setFilter('query', debouncedQuery));
  }, [debouncedQuery, storedQuery, dispatch]);

  return (
    <div className="filters">
      <input
        type="search"
        className="filters__search"
        placeholder="Search services, e.g. cleaning"
        aria-label="Search services"
        value={query}
        onChange={(event) => setQuery(event.target.value)}
      />
      <div className="filters__chips" role="group" aria-label="Filter by category">
        {categories.map((category) => (
          <button
            key={category}
            type="button"
            className={`chip${category === activeCategory ? ' chip--active' : ''}`}
            aria-pressed={category === activeCategory}
            onClick={() => dispatch(setFilter('category', category))}
          >
            {category === 'all' ? 'All' : category}
          </button>
        ))}
      </div>
    </div>
  );
}
