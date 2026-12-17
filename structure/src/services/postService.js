import axiosInstance from "../api/axiosInstance";

/**
 * Saare Posts ke API calls yahan hain.
 * All Posts API calls live here.
 */

// GET /posts | /posts/search?q= | /posts/tag/:tag | /posts/user/:id  (+ limit, skip, sortBy, order)
export const getPosts = async ({
  limit = 9,
  skip = 0,
  q = "",
  tag = "",
  userId = "",
  sortBy = "",
  order = "asc",
} = {}) => {
  // Search + (tag ya user) saath me: DummyJSON ye combine nahi karta,
  // isliye us tag/user ke saare posts laakar yahin filter karte hain.
  if (q && (tag || userId)) {
    const base = tag ? `/posts/tag/${tag}` : `/posts/user/${userId}`;
    const p = { limit: 0 }; // limit=0 ka matlab saare
    if (sortBy) {
      p.sortBy = sortBy;
      p.order = order;
    }
    const { data } = await axiosInstance.get(base, { params: p });
    const needle = q.toLowerCase();
    const matched = data.posts.filter(
      (post) =>
        post.title.toLowerCase().includes(needle) ||
        post.body.toLowerCase().includes(needle) ||
        post.tags.some((t) => t.toLowerCase().includes(needle)),
    );
    return {
      posts: matched.slice(skip, skip + limit),
      total: matched.length,
      skip,
      limit,
    };
  }

  let url = "/posts";
  if (q) url = "/posts/search";
  else if (tag) url = `/posts/tag/${tag}`;
  else if (userId) url = `/posts/user/${userId}`;

  const params = { limit, skip };
  if (q) params.q = q;
  if (sortBy) {
    params.sortBy = sortBy;
    params.order = order;
  }

  const { data } = await axiosInstance.get(url, { params });
  return data; // { posts, total, skip, limit }
};

// GET /posts/tags
export const getTags = async () => {
  const { data } = await axiosInstance.get("/posts/tags");
  return data; // [{ slug, name, url }]
};

// GET /posts/:id
export const getPostById = async (id) => {
  const { data } = await axiosInstance.get(`/posts/${id}`);
  return data;
};

// GET /posts/:id/comments
export const getPostComments = async (id) => {
  const { data } = await axiosInstance.get(`/posts/${id}/comments`);
  return data; // { comments, total, skip, limit }
};

// POST /posts/add   (fake)
export const createPost = async (payload) => {
  const { data } = await axiosInstance.post("/posts/add", payload);
  return data;
};

// PUT /posts/:id    (fake)
export const editPost = async (id, payload) => {
  const { data } = await axiosInstance.put(`/posts/${id}`, payload);
  return data;
};

// DELETE /posts/:id (fake)
export const removePost = async (id) => {
  const { data } = await axiosInstance.delete(`/posts/${id}`);
  return data;
};
