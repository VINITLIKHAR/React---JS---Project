import { createSlice, createAsyncThunk } from "@reduxjs/toolkit";
import * as postService from "../services/postService";

const errMsg = (e) =>
  e?.response?.data?.message || e?.message || "Something went wrong";

/* ------------------------------ THUNKS ------------------------------ */

export const fetchPosts = createAsyncThunk(
  "posts/fetchAll",
  async (params, { rejectWithValue }) => {
    try {
      return await postService.getPosts(params);
    } catch (e) {
      return rejectWithValue(errMsg(e));
    }
  },
);

export const fetchTags = createAsyncThunk(
  "posts/fetchTags",
  async (_, { rejectWithValue }) => {
    try {
      return await postService.getTags();
    } catch (e) {
      return rejectWithValue(errMsg(e));
    }
  },
);

export const fetchPostById = createAsyncThunk(
  "posts/fetchById",
  async (id, { getState, rejectWithValue }) => {
    // Hamara banaya hua post server pe nahi hota, state se do
    const local = getState().posts.localAdded.find(
      (p) => String(p.id) === String(id),
    );
    if (local) return local;
    try {
      return await postService.getPostById(id);
    } catch (e) {
      return rejectWithValue(errMsg(e));
    }
  },
);

export const fetchComments = createAsyncThunk(
  "posts/fetchComments",
  async (id, { getState, rejectWithValue }) => {
    const isLocal = getState().posts.localAdded.some(
      (p) => String(p.id) === String(id),
    );
    if (isLocal) return []; // local post ke comments server pe nahi hote
    try {
      const data = await postService.getPostComments(id);
      return data.comments;
    } catch (e) {
      return rejectWithValue(errMsg(e));
    }
  },
);

export const addPost = createAsyncThunk(
  "posts/add",
  async (data, { rejectWithValue }) => {
    try {
      await postService.createPost(data); // fake response
      return {
        reactions: { likes: 0, dislikes: 0 },
        views: 0,
        ...data,
        id: Date.now(),
        isLocal: true,
      };
    } catch (e) {
      return rejectWithValue(errMsg(e));
    }
  },
);

export const updatePost = createAsyncThunk(
  "posts/update",
  async ({ id, data, isLocal }, { rejectWithValue }) => {
    try {
      if (!isLocal) await postService.editPost(id, data);
      return { id, data };
    } catch (e) {
      return rejectWithValue(errMsg(e));
    }
  },
);

export const deletePost = createAsyncThunk(
  "posts/delete",
  async ({ id, isLocal }, { rejectWithValue }) => {
    try {
      if (!isLocal) await postService.removePost(id);
      return { id, isLocal };
    } catch (e) {
      return rejectWithValue(errMsg(e));
    }
  },
);

/* ------------------------------ HELPERS ------------------------------ */
// DummyJSON add/update/delete save nahi karta, isliye changes Redux me yaad rakhte hain.

const applyChanges = (list, state) =>
  list
    .filter((p) => !state.deletedIds.includes(p.id))
    .map((p) => (state.overrides[p.id] ? { ...p, ...state.overrides[p.id] } : p));

/* ------------------------------ SLICE ------------------------------ */

const initialState = {
  items: [],
  total: 0,
  limit: 9,
  loading: false,
  error: null,

  tags: [],

  current: null,
  detailLoading: false,
  detailError: null,

  comments: [],
  commentsLoading: false,

  saving: false,

  filters: { q: "", tag: "", userId: "", sort: "", page: 1 },

  localAdded: [],
  overrides: {},
  deletedIds: [],
};

const postSlice = createSlice({
  name: "posts",
  initialState,
  reducers: {
    // Search ab tag/user ke SAATH chalta hai (reset nahi karta).
    // Tag aur user ek time pe sirf ek chalta hai.
    setPostQuery(state, { payload }) {
      state.filters.q = payload;
      state.filters.page = 1;
    },
    setPostTag(state, { payload }) {
      state.filters.tag = payload;
      state.filters.userId = "";
      state.filters.page = 1;
    },
    setPostUser(state, { payload }) {
      state.filters.userId = payload;
      state.filters.tag = "";
      state.filters.page = 1;
    },
    setPostSort(state, { payload }) {
      state.filters.sort = payload;
      state.filters.page = 1;
    },
    setPostPage(state, { payload }) {
      state.filters.page = payload;
    },
    clearCurrentPost(state) {
      state.current = null;
      state.detailError = null;
      state.comments = [];
    },
  },
  extraReducers: (builder) => {
    builder
      /* list */
      .addCase(fetchPosts.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(fetchPosts.fulfilled, (state, { payload, meta }) => {
        const { skip = 0, q, tag, userId } = meta.arg;
        const unfiltered = !q && !tag && !userId;
        let list = applyChanges(payload.posts, state);
        let total = payload.total;

        if (unfiltered) {
          if (skip === 0) list = [...state.localAdded, ...list];
          total = total + state.localAdded.length - state.deletedIds.length;
        }
        state.items = list;
        state.total = Math.max(total, 0);
        state.loading = false;
      })
      .addCase(fetchPosts.rejected, (state, { payload, error }) => {
        state.loading = false;
        state.error = payload || error.message;
      })

      /* tags */
      .addCase(fetchTags.fulfilled, (state, { payload }) => {
        state.tags = payload;
      })

      /* single post */
      .addCase(fetchPostById.pending, (state) => {
        state.detailLoading = true;
        state.detailError = null;
        state.current = null;
      })
      .addCase(fetchPostById.fulfilled, (state, { payload }) => {
        state.detailLoading = false;
        if (state.deletedIds.includes(payload.id)) {
          state.detailError = "This post has been deleted.";
          return;
        }
        state.current = state.overrides[payload.id]
          ? { ...payload, ...state.overrides[payload.id] }
          : payload;
      })
      .addCase(fetchPostById.rejected, (state, { payload, error }) => {
        state.detailLoading = false;
        state.detailError = payload || error.message;
      })

      /* comments */
      .addCase(fetchComments.pending, (state) => {
        state.commentsLoading = true;
        state.comments = [];
      })
      .addCase(fetchComments.fulfilled, (state, { payload }) => {
        state.commentsLoading = false;
        state.comments = payload;
      })
      .addCase(fetchComments.rejected, (state) => {
        state.commentsLoading = false;
      })

      /* add */
      .addCase(addPost.pending, (state) => {
        state.saving = true;
      })
      .addCase(addPost.fulfilled, (state, { payload }) => {
        state.saving = false;
        state.localAdded.unshift(payload);
        state.items.unshift(payload);
        state.total += 1;
      })
      .addCase(addPost.rejected, (state) => {
        state.saving = false;
      })

      /* update */
      .addCase(updatePost.pending, (state) => {
        state.saving = true;
      })
      .addCase(updatePost.fulfilled, (state, { payload }) => {
        state.saving = false;
        const { id, data } = payload;
        const patch = (p) => (p.id === id ? { ...p, ...data } : p);

        if (state.localAdded.some((p) => p.id === id)) {
          state.localAdded = state.localAdded.map(patch);
        } else {
          state.overrides[id] = { ...state.overrides[id], ...data };
        }
        state.items = state.items.map(patch);
        if (state.current?.id === id) state.current = patch(state.current);
      })
      .addCase(updatePost.rejected, (state) => {
        state.saving = false;
      })

      /* delete */
      .addCase(deletePost.fulfilled, (state, { payload }) => {
        const { id, isLocal } = payload;
        if (isLocal) {
          state.localAdded = state.localAdded.filter((p) => p.id !== id);
        } else {
          state.deletedIds.push(id);
        }
        state.items = state.items.filter((p) => p.id !== id);
        state.total = Math.max(state.total - 1, 0);
      });
  },
});

export const {
  setPostQuery,
  setPostTag,
  setPostUser,
  setPostSort,
  setPostPage,
  clearCurrentPost,
} = postSlice.actions;

export default postSlice.reducer;
