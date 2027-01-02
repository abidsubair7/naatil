import { useEffect, useMemo } from 'react';
import { Link, useParams } from 'react-router-dom';
import { blogPosts } from '../data/blogs';
import { places } from '../data/places';
import '../styles/blog.css';

export default function BlogPostPage() {
  const { slug } = useParams();
  const post = useMemo(() => blogPosts.find((p) => p.slug === slug), [slug]);

  const relatedPlaces = useMemo(() => {
    if (!post) return [];
    return post.relatedPlaceIds.map((id) => places.find((p) => p.id === id)).filter(Boolean);
  }, [post]);

  useEffect(() => {
    window.scrollTo(0, 0);
    if (!post) {
      document.title = 'Article Not Found | Naatilevide?';
      return;
    }

    document.title = `${post.title} | Naatilevide?`;
    const metaDesc = document.querySelector('meta[name="description"]');
    if (metaDesc) metaDesc.setAttribute('content', post.metaDescription);

    const script = document.createElement('script');
    script.type = 'application/ld+json';
    script.id = 'blog-jsonld';
    const schema = [
      {
        '@context': 'https://schema.org',
        '@type': 'BlogPosting',
        headline: post.title,
        description: post.metaDescription,
        image: post.coverImage,
        datePublished: post.publishedAt,
        dateModified: post.publishedAt,
        keywords: post.keywords.join(', '),
        author: { '@type': 'Organization', name: 'Naatilevide' },
        publisher: {
          '@type': 'Organization',
          name: 'Naatilevide',
          url: 'https://www.naatilevide.in/',
        },
        mainEntityOfPage: {
          '@type': 'WebPage',
          '@id': `https://www.naatilevide.in/blog/${post.slug}`,
        },
      },
    ];
    if (post.faqs?.length) {
      schema.push({
        '@context': 'https://schema.org',
        '@type': 'FAQPage',
        mainEntity: post.faqs.map((f) => ({
          '@type': 'Question',
          name: f.q,
          acceptedAnswer: { '@type': 'Answer', text: f.a },
        })),
      });
    }
    script.textContent = JSON.stringify(schema);
    document.head.appendChild(script);

    return () => {
      document.getElementById('blog-jsonld')?.remove();
    };
  }, [post]);

  if (!post) {
    return (
      <div className="blog-shell">
        <header className="blog-hero">
          <div className="blog-container">
            <Link to="/blog" className="blog-nav-pill">
              ← Back to Travel Blog
            </Link>
          </div>
        </header>
        <main className="blog-main">
          <div className="blog-article-card">
            <h1>Article Not Found</h1>
            <p>The travel guide you requested could not be found.</p>
          </div>
        </main>
      </div>
    );
  }

  return (
    <div className="blog-shell">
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
              <Link to="/blog" className="blog-nav-pill">
                ← All Guides
              </Link>
              <Link to="/" className="blog-nav-pill">
                Explore Places
              </Link>
            </div>
          </div>

          <span className="blog-hero-kicker">
            {post.category} · {post.readTime}
          </span>
          <h1 className="blog-hero-title">{post.title}</h1>
          <p className="blog-hero-sub">{post.excerpt}</p>
        </div>
      </header>

      <main className="blog-main">
        <article className="blog-article-card">
          <img src={post.coverImage} alt={post.title} className="blog-article-cover" />

          {post.sections.map((sec) => (
            <section key={sec.heading} className="blog-article-section">
              <h2>{sec.heading}</h2>
              <p>{sec.body}</p>
            </section>
          ))}

          {relatedPlaces.length > 0 && (
            <section style={{ marginTop: 28, paddingTop: 20, borderTop: '1px solid rgba(18,75,63,0.12)' }}>
              <h2 style={{ margin: '0 0 6px', fontFamily: 'var(--font-serif)', fontSize: 22, color: '#124b3f' }}>
                Places Mentioned in This Guide
              </h2>
              <div className="blog-related-grid">
                {relatedPlaces.map((p) => (
                  <Link key={p.id} to={`/?place=${p.id}`} className="blog-related-place">
                    <img src={p.image} alt={p.name} />
                    <div>
                      <strong style={{ display: 'block', fontSize: 13 }}>{p.name}</strong>
                      <span style={{ fontSize: 11, color: '#6b7280' }}>
                        {p.district} · {p.category}
                      </span>
                    </div>
                  </Link>
                ))}
              </div>
            </section>
          )}

          {post.faqs?.length > 0 && (
            <section style={{ marginTop: 28, paddingTop: 20, borderTop: '1px solid rgba(18,75,63,0.12)' }}>
              <h2 style={{ margin: '0 0 12px', fontFamily: 'var(--font-serif)', fontSize: 22, color: '#124b3f' }}>
                Frequently Asked Questions
              </h2>
              {post.faqs.map((f) => (
                <div key={f.q} className="blog-faq-box">
                  <strong>{f.q}</strong>
                  <p>{f.a}</p>
                </div>
              ))}
            </section>
          )}

          <div
            style={{
              marginTop: 28,
              paddingTop: 20,
              borderTop: '1px solid rgba(18,75,63,0.12)',
              display: 'flex',
              justifyContent: 'space-between',
              flexWrap: 'wrap',
              gap: 12,
            }}
          >
            <Link to="/blog" className="blog-read-cta" style={{ textDecoration: 'none' }}>
              ← More Kerala Guides
            </Link>
            <Link
              to="/"
              className="blog-read-cta"
              style={{ textDecoration: 'none', background: '#f0784b' }}
            >
              Explore All {places.length} Places →
            </Link>
          </div>
        </article>
      </main>
    </div>
  );
}
