import { useEffect, useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { blogPosts } from '../data/blogs';
import '../styles/blog.css';

export default function BlogPage() {
  const [activeCategory, setActiveCategory] = useState('All');

  const categories = useMemo(
    () => ['All', ...new Set(blogPosts.map((b) => b.category))],
    []
  );

  const filtered = useMemo(
    () =>
      activeCategory === 'All'
        ? blogPosts
        : blogPosts.filter((b) => b.category === activeCategory),
    [activeCategory]
  );

  const featured = filtered[0] || null;
  const restPosts = filtered.slice(1);

  useEffect(() => {
    document.title = 'Kerala Travel Blog & Guides (2027) | Naatilevide?';
    const desc =
      'Read curated Kerala travel guides, itineraries, season tips, waterfalls, backwaters, and hidden gems across all 14 districts on Naatilevide.';
    const meta = document.querySelector('meta[name="description"]');
    if (meta) meta.setAttribute('content', desc);
  }, []);

  return (
    <div className="blog-shell">
      {/* Scenic Kerala Hero Header matching Naatilevide */}
      <header className="blog-hero">
        <img src="/illustrations/hero-kerala.jpg" alt="" className="blog-hero-bg" aria-hidden="true" />
        <div className="blog-hero-scrim" aria-hidden="true" />

        <div className="blog-container">
          <div className="blog-topbar">
            <Link to="/" className="blog-brand">
              <img src="/icon.svg" alt="Naatilevide" />
              <span>Naatilevide?</span>
            </Link>
            <div className="blog-nav-pills">
              <Link to="/" className="blog-nav-pill">
                Explore Places
              </Link>
              <Link to="/wrapped/2027/" className="blog-nav-pill">
                Wrapped 2027
              </Link>
            </div>
          </div>

          <span className="blog-hero-kicker">NAATILEVIDE FIELD GUIDES</span>
          <h1 className="blog-hero-title">Kerala Travel Blog &amp; Guides</h1>
          <p className="blog-hero-sub">
            Curated itineraries, monsoon waterfall tips, backwater routes, and hidden gems across all 14 districts of Kerala.
          </p>
        </div>
      </header>

      <main className="blog-main">
        {/* Category Filter Pills */}
        <div className="blog-chips-bar" role="tablist" aria-label="Blog categories">
          {categories.map((cat) => (
            <button
              key={cat}
              type="button"
              role="tab"
              aria-selected={activeCategory === cat}
              className={`blog-chip${activeCategory === cat ? ' active' : ''}`}
              onClick={() => setActiveCategory(cat)}
            >
              {cat}
            </button>
          ))}
        </div>

        {/* Featured Lead Story Card */}
        {featured && (
          <Link to={`/blog/${featured.slug}`} className="blog-featured-card">
            <div className="blog-featured-img-wrap">
              <img src={featured.coverImage} alt={featured.title} className="blog-featured-img" />
            </div>
            <div className="blog-featured-body">
              <span className="blog-tag-pill">
                {featured.category} · {featured.readTime}
              </span>
              <h2 className="blog-featured-title">{featured.title}</h2>
              <p className="blog-featured-excerpt">{featured.excerpt}</p>
              <span className="blog-read-cta">Read full guide →</span>
            </div>
          </Link>
        )}

        {/* Remaining Guides Grid */}
        {restPosts.length > 0 && (
          <div className="blog-grid">
            {restPosts.map((post) => (
              <Link key={post.slug} to={`/blog/${post.slug}`} className="blog-card">
                <div className="blog-card-media">
                  <img src={post.coverImage} alt={post.title} loading="lazy" />
                  <span className="blog-card-badge">{post.category}</span>
                </div>
                <div className="blog-card-body">
                  <div className="blog-card-meta">
                    {post.readTime} · {post.publishedAt}
                  </div>
                  <h3 className="blog-card-title">{post.title}</h3>
                  <p className="blog-card-excerpt">{post.excerpt}</p>
                  <span className="blog-card-link">Read guide →</span>
                </div>
              </Link>
            ))}
          </div>
        )}
      </main>
    </div>
  );
}
