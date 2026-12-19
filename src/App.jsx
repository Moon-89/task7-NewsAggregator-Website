import React, { useEffect, useState } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { Alert, Button, Form, Spinner } from 'react-bootstrap';
import { clearArticles, fetchArticles, fetchSources } from './newsSlice.js';

const categories = [
  { name: 'Top stories', value: '' },
  { name: 'Business', value: 'business' },
  { name: 'Technology', value: 'technology' },
  { name: 'Science', value: 'science' },
  { name: 'Health', value: 'health' },
  { name: 'Culture', value: 'entertainment' },
  { name: 'Sports', value: 'sports' },
];

const emptyFilters = { query: '', category: '', from: '', to: '', source: '' };
const dateFilterMessage = 'Add a keyword, choose a category, or select a source to filter by date.';

function getMyFeed() {
  try {
    return localStorage.getItem('daily-brief-category') || '';
  } catch {
    return '';
  }
}

function ArticleCard({ article, featured }) {
  const [imageError, setImageError] = useState(false);
  const date = new Date(article.publishedAt);
  const sourceName = article.source && article.source.name
    ? article.source.name
    : 'News source';

  let dateText = 'Latest';
  if (!Number.isNaN(date.getTime())) {
    dateText = date.toLocaleDateString('en', { month: 'short', day: 'numeric' });
  }

  let image;
  if (article.urlToImage && !imageError) {
    image = <img className="article-image" src={article.urlToImage} alt="" onError={() => setImageError(true)} />;
  } else {
    image = (
      <div className={`article-image article-image-placeholder ${featured ? 'placeholder-featured' : ''}`}>
        <i className="bi bi-newspaper" />
      </div>
    );
  }

  return (
    <article className={`article-card ${featured ? 'article-card-featured' : ''}`}>
      {image}
      <div className="article-copy">
        <div className="article-meta">
          <span className="source-name">{sourceName}</span>
          <span className="meta-dot" />
          <span>{dateText}</span>
        </div>
        <a className="article-title" href={article.url} target="_blank" rel="noreferrer">
          {article.title}
        </a>
        {article.description && <p className="article-description">{article.description}</p>}
        <div className="article-footer">
          <a className="read-link" href={article.url} target="_blank" rel="noreferrer">
            Read story <i className="bi bi-arrow-up-right" />
          </a>
        </div>
      </div>
    </article>
  );
}

function App() {
  const dispatch = useDispatch();
  const news = useSelector((state) => state.news);

  const [apiKey, setApiKey] = useState(import.meta.env.VITE_NEWS_API_KEY || '');
  const [keyDraft, setKeyDraft] = useState(apiKey);
  const [showKeyForm, setShowKeyForm] = useState(false);
  const [filters, setFilters] = useState({ ...emptyFilters });
  const [myFeed, setMyFeed] = useState(getMyFeed);

  useEffect(() => {
    if (apiKey) {
      dispatch(fetchSources(apiKey));
      dispatch(fetchArticles({ apiKey, filters }));
    }
  }, []);

  function loadArticles(nextFilters, key) {
    dispatch(fetchArticles({
      apiKey: key || apiKey,
      filters: nextFilters || filters,
    }));
  }

  function updateFilter(event) {
    const name = event.target.name;
    const value = event.target.value;
    setFilters({ ...filters, [name]: value });
  }

  function selectCategory(category) {
    const nextFilters = { ...filters, category };
    setFilters(nextFilters);
    loadArticles(nextFilters);
  }

  function clearFilters() {
    const nextFilters = { ...emptyFilters };
    setFilters(nextFilters);
    loadArticles(nextFilters);
  }

  function saveApiKey(event) {
    event.preventDefault();
    const key = keyDraft.trim();
    setApiKey(key);
    setShowKeyForm(false);

    if (!key) {
      dispatch(clearArticles());
      return;
    }

    dispatch(fetchSources(key));
    loadArticles(filters, key);
  }

  function saveMyFeed() {
    if (!filters.category) return;
    localStorage.setItem('daily-brief-category', filters.category);
    setMyFeed(filters.category);
  }

  function openMyFeed() {
    if (myFeed) selectCategory(myFeed);
  }

  function openKeyForm() {
    setKeyDraft(apiKey);
    setShowKeyForm(!showKeyForm);
  }

  function handleSearch(event) {
    event.preventDefault();
    loadArticles();
  }

  function handleErrorAction() {
    if (dateNeedsSearch) {
      const nextFilters = { ...filters, from: '', to: '' };
      setFilters(nextFilters);
      loadArticles(nextFilters);
    } else {
      setShowKeyForm(true);
    }
  }

  const dateNeedsSearch = news.error && news.error.indexOf(dateFilterMessage) === 0;
  const hasFilters = filters.query || filters.category || filters.from || filters.to || filters.source;
  const categoryName = categories.find((item) => item.value === filters.category);
  const heading = filters.category && categoryName ? categoryName.name : 'The latest stories';
  const featuredArticle = news.articles[0];
  const sideArticles = news.articles.slice(1, 4);
  const extraArticles = news.articles.slice(4);
  const today = new Date().toLocaleDateString('en', { weekday: 'long', month: 'long', day: 'numeric' });

  return (
    <div className="app-shell">
      <header className="topbar">
        <a className="brand" href="#" onClick={(event) => {
          event.preventDefault();
          clearFilters();
        }}>
          <span className="brand-mark"><i className="bi bi-sun" /></span>
          <span>
            the daily<span className="brand-italic">brief</span>
            <small>NEWS, EVERY DAY</small>
          </span>
        </a>
        <div className="topbar-right">
          <span className="edition-label"><span className="live-dot" /> YOUR DAILY EDITION</span>
          <button className="icon-button" aria-label="NewsAPI key settings" onClick={openKeyForm}>
            <i className="bi bi-sliders2" />
          </button>
          <button className="profile-button" aria-label="Open my feed" disabled={!myFeed} onClick={openMyFeed}>
            <i className="bi bi-person" />
          </button>
        </div>
      </header>

      <main className="page-content">
        <section className="welcome-row">
          <div>
            <div className="eyebrow">{today} <span className="eyebrow-divider">/</span> VOL. 01</div>
            <h1>A little more <em>informed.</em></h1>
            <p className="welcome-subtitle">The stories shaping your world, all in one place.</p>
          </div>
          <button className="personalize-link" disabled={!filters.category} onClick={saveMyFeed}>
            <i className="bi bi-stars" /> Personalize your briefing <i className="bi bi-arrow-up-right" />
          </button>
        </section>

        {showKeyForm && (
          <section className="utility-panel">
            <div>
              <strong>Connect your NewsAPI feed</strong>
              <p>Enter your API key to load headlines.</p>
            </div>
            <Form className="key-form" onSubmit={saveApiKey}>
              <Form.Control
                type="password"
                autoComplete="off"
                placeholder="NewsAPI key"
                value={keyDraft}
                onChange={(event) => setKeyDraft(event.target.value)}
              />
              <Button className="search-button" type="submit">Save key</Button>
            </Form>
          </section>
        )}

        <section className="search-panel" aria-label="Search news">
          <Form onSubmit={handleSearch}>
            <div className="search-main">
              <i className="bi bi-search search-icon" />
              <Form.Control
                className="search-input"
                name="query"
                placeholder="Search stories or keywords..."
                value={filters.query}
                onChange={updateFilter}
                aria-label="Search stories"
              />
              <Button className="search-button" type="submit" disabled={news.status === 'loading'}>
                {news.status === 'loading'
                  ? <Spinner size="sm" animation="border" />
                  : <>Search <i className="bi bi-arrow-right" /></>}
              </Button>
            </div>
            <div className="filter-row">
              <label className="filter-control">
                <i className="bi bi-calendar3" /><span className="filter-label">From</span>
                <Form.Control name="from" type="date" value={filters.from} onChange={updateFilter} aria-label="Date from" />
              </label>
              <label className="filter-control">
                <i className="bi bi-calendar3" /><span className="filter-label">To</span>
                <Form.Control name="to" type="date" value={filters.to} onChange={updateFilter} aria-label="Date to" />
              </label>
              <label className="filter-control source-filter">
                <i className="bi bi-broadcast" /><span className="filter-label">Source</span>
                <Form.Select
                  name="source"
                  value={filters.source}
                  onChange={updateFilter}
                  aria-label="Filter by source"
                  disabled={news.sourcesStatus !== 'succeeded'}
                >
                  <option value="">All sources</option>
                  {news.sources.map((source) => <option key={source.id} value={source.id}>{source.name}</option>)}
                </Form.Select>
              </label>
              <Button className="filter-submit" onClick={() => loadArticles()} disabled={news.status === 'loading'}>
                Apply filters <i className="bi bi-arrow-right" />
              </Button>
              {hasFilters && <button className="clear-filters" type="button" onClick={clearFilters}>Clear</button>}
            </div>
          </Form>
        </section>

        <nav className="category-nav" aria-label="News categories">
          <span className="category-heading">EXPLORE</span>
          {categories.map((category) => (
            <button
              key={category.value || 'top'}
              className={`category-tab ${filters.category === category.value ? 'active' : ''}`}
              onClick={() => selectCategory(category.value)}
            >
              {category.name}
            </button>
          ))}
          <Button className="category-preferences" disabled={!filters.category} onClick={saveMyFeed}>
            <i className="bi bi-plus-lg" /> My interests
          </Button>
        </nav>

        <section className="news-section">
          <div className="section-heading">
            <div><div className="eyebrow">YOUR EDITION</div><h2>{heading}</h2></div>
            {news.status === 'succeeded' && <span className="story-count">{news.articles.length} STORIES</span>}
          </div>

          {news.error && (
            <Alert variant={dateNeedsSearch ? 'warning' : 'danger'} className="status-alert">
              <div>
                <strong>{dateNeedsSearch ? 'Add a search term for date filters' : 'We couldn’t load your stories'}</strong>
                <p>{news.error}</p>
              </div>
              <Button variant="outline-dark" size="sm" onClick={handleErrorAction}>
                {dateNeedsSearch ? 'Clear date filter' : 'Check API key'}
              </Button>
            </Alert>
          )}

          {news.status === 'loading' && (
            <div className="loading-state"><Spinner animation="border" /><span>Loading headlines...</span></div>
          )}
          {news.status === 'idle' && !apiKey && (
            <div className="empty-state welcome-empty">
              <div className="empty-sun"><i className="bi bi-sun" /></div>
              <h3>Start with today’s headlines</h3>
              <p>Add your NewsAPI key to bring real stories into your feed.</p>
              <Button className="search-button" onClick={() => setShowKeyForm(true)}>
                Connect NewsAPI <i className="bi bi-arrow-right" />
              </Button>
            </div>
          )}
          {news.status === 'succeeded' && news.articles.length === 0 && (
            <div className="empty-state">
              <i className="bi bi-search" />
              <h3>No stories found</h3>
              <p>Try another keyword or clear some filters.</p>
              <Button variant="outline-dark" onClick={clearFilters}>Reset filters</Button>
            </div>
          )}
          {news.status === 'succeeded' && featuredArticle && (
            <div className="article-layout">
              <ArticleCard article={featuredArticle} featured />
              <div className="article-list">
                {sideArticles.map((article) => <ArticleCard key={article.url} article={article} />)}
              </div>
            </div>
          )}
          {news.status === 'succeeded' && extraArticles.length > 0 && (
            <div className="more-articles">
              {extraArticles.map((article) => <ArticleCard key={article.url} article={article} />)}
            </div>
          )}
          {news.status === 'succeeded' && <p className="powered-note"><i className="bi bi-check-circle" /> News from NewsAPI</p>}
        </section>
      </main>

      <footer className="site-footer">
        <span>THE DAILY BRIEF <i className="bi bi-sun" /> A clearer view of the world.</span>
        <span>Stories sourced via NewsAPI</span>
      </footer>
    </div>
  );
}

export default App;
