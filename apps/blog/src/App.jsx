import { useEffect, useMemo, useState } from "react";
import posts from "./data/posts.json";

const dateLabel = (value) => new Date(`${value}T00:00:00`).toLocaleDateString(undefined, {
  year: "numeric",
  month: "long",
  day: "numeric",
});

function Header() {
  return (
    <header>
      <a className="brand" href="https://thecaptainexe.me">CAPTAIN<span>.</span></a>
      <nav aria-label="Main navigation">
        <a href="https://thecaptainexe.me">Home</a>
        <a href="https://changelog.thecaptainexe.me">Changelog</a>
        <a href="https://status.thecaptainexe.me">Status</a>
        <a href="https://labs.thecaptainexe.me">Labs</a>
      </nav>
    </header>
  );
}

function PostMeta({ post }) {
  return (
    <div className="post-meta">
      <time dateTime={post.publishedAt}>{dateLabel(post.publishedAt)}</time>
      {post.tags?.map((tag) => <span className="badge" key={tag}>{tag}</span>)}
    </div>
  );
}

function PostList({ items, query }) {
  if (items.length === 0) {
    return (
      <div className="message">
        {query
          ? "No posts match your search."
          : <>No posts yet. Add one to <code>apps/blog/src/data/posts.json</code> and publish the changes.</>}
      </div>
    );
  }

  return (
    <div className="feed">
      {items.map((post) => (
        <a className="card post-card" href={`/${encodeURIComponent(post.slug)}`} key={post.slug}>
          <PostMeta post={post} />
          <h2>{post.title}</h2>
          <p>{post.excerpt}</p>
          <span className="read-more">Read post <span aria-hidden="true">→</span></span>
        </a>
      ))}
    </div>
  );
}

function PostDetail({ post }) {
  useEffect(() => {
    document.title = `${post.title} | CaptainEXE`;
    const canonical = document.querySelector('link[rel="canonical"]');
    if (canonical) canonical.href = `${window.location.origin}/${encodeURIComponent(post.slug)}`;
    return () => {
      document.title = "Blog | CaptainEXE";
      if (canonical) canonical.href = `${window.location.origin}/`;
    };
  }, [post]);

  return (
    <article className="post-detail">
      <a className="back-link" href="/">← All posts</a>
      <p className="eyebrow">CaptainEXE Blog</p>
      <h1>{post.title}</h1>
      <PostMeta post={post} />
      <div className="post-body">
        {post.body.map((paragraph, index) => <p key={`${post.slug}-${index}`}>{paragraph}</p>)}
      </div>
    </article>
  );
}

export default function App() {
  const [query, setQuery] = useState("");
  const slug = decodeURIComponent(window.location.pathname.replace(/^\/+|\/+$/g, ""));
  const post = posts.find((item) => item.slug === slug);

  useEffect(() => {
    if (!slug) {
      document.title = "Blog | CaptainEXE";
      const canonical = document.querySelector('link[rel="canonical"]');
      if (canonical) canonical.href = `${window.location.origin}/`;
    }
  }, [slug]);

  const filteredPosts = useMemo(() => posts
    .filter((item) => `${item.title} ${item.excerpt} ${(item.tags || []).join(" ")}`.toLowerCase().includes(query.toLowerCase()))
    .sort((a, b) => b.publishedAt.localeCompare(a.publishedAt)), [query]);

  return (
    <main className="shell">
      <Header />
      {post ? (
        <PostDetail post={post} />
      ) : slug ? (
        <section className="not-found">
          <p className="eyebrow">404 / Not found</p>
          <h1>That post isn&apos;t here.</h1>
          <a className="back-link" href="/">← All posts</a>
        </section>
      ) : (
        <>
          <p className="eyebrow">Notes, projects, and ideas</p>
          <h1>CaptainEXE Blog</h1>
          <p className="lead">Things I&apos;ve been building, learning, and thinking about.</p>
          <div className="toolbar">
            <input
              aria-label="Search blog posts"
              placeholder="Search posts…"
              value={query}
              onChange={(event) => setQuery(event.target.value)}
            />
          </div>
          <PostList items={filteredPosts} query={query} />
        </>
      )}
    </main>
  );
}
