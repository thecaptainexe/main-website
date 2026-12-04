# Blog posts

Add posts to `posts.json`. Each post needs a unique, lowercase `slug`, a
`title`, an ISO `publishedAt` date (`YYYY-MM-DD`), a short `excerpt`, and a
`body` array of paragraphs. `tags` is optional.

```json
[
  {
    "slug": "first-post",
    "title": "My first post",
    "publishedAt": "2026-12-04",
    "excerpt": "A short summary shown in the post list.",
    "tags": ["Notes"],
    "body": [
      "The first paragraph of the post.",
      "A second paragraph."
    ]
  }
]
```

Commit and deploy the JSON change to publish the post. Posts are shown newest
first; each one gets a page at `https://blog.thecaptainexe.com/<slug>`.
