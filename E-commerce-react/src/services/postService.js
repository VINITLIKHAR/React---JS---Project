import axiosInstance from "../api/axiosInstance";

// Convert one API post into the shape our pages use
const mapPost = (p) => ({
  id: p.id,
  title: p.title,
  body: p.body,
  tags: p.tags ?? [],
  likes: p.reactions?.likes ?? 0,
  views: p.views ?? 0,
});

// GET https://dummyjson.com/posts?limit=3
export const getPosts = async ({ limit = 3, skip = 0 } = {}) => {
  const { data } = await axiosInstance.get("/posts", { params: { limit, skip } });
  return data.posts.map(mapPost);
};