import { createSlice, createAsyncThunk } from "@reduxjs/toolkit";
import * as todoService from "../services/todoService";

const errMsg = (e) =>
  e?.response?.data?.message || e?.message || "Something went wrong";

/* ------------------------------ HELPERS ------------------------------ */
// DummyJSON add/update/delete save nahi karta, isliye changes Redux me yaad rakhte hain.

const applyChanges = (list, state) =>
  list
    .filter((t) => !state.deletedIds.includes(t.id))
    .map((t) => (state.overrides[t.id] ? { ...t, ...state.overrides[t.id] } : t));

/* ------------------------------ THUNKS ------------------------------ */

export const fetchTodos = createAsyncThunk(
  "todos/fetchAll",
  async (params, { getState, rejectWithValue }) => {
    try {
      const { limit, skip, q, status, userId, sortBy, order } = params;

      // Search / status ke liye API me endpoint nahi hai:
      // saare todos laao, apne changes lagao, phir yahin filter + pages banao.
      if (q || status) {
        const data = await todoService.getTodos({ userId, sortBy, order, limit: 0 });
        const st = getState().todos;
        const locals = st.localAdded.filter(
          (t) => !userId || String(t.userId) === String(userId),
        );
        const needle = (q || "").toLowerCase();

        const list = [...locals, ...applyChanges(data.todos, st)].filter((t) => {
          if (needle && !t.todo.toLowerCase().includes(needle)) return false;
          if (status === "completed" && !t.completed) return false;
          if (status === "pending" && t.completed) return false;
          return true;
        });

        return {
          applied: true, // changes already lag chuke hain
          todos: list.slice(skip, skip + limit),
          total: list.length,
        };
      }

      return await todoService.getTodos({ limit, skip, userId, sortBy, order });
    } catch (e) {
      return rejectWithValue(errMsg(e));
    }
  },
);

export const fetchTodoById = createAsyncThunk(
  "todos/fetchById",
  async (id, { getState, rejectWithValue }) => {
    const local = getState().todos.localAdded.find(
      (t) => String(t.id) === String(id),
    );
    if (local) return local;
    try {
      return await todoService.getTodoById(id);
    } catch (e) {
      return rejectWithValue(errMsg(e));
    }
  },
);

export const fetchRandomTodo = createAsyncThunk(
  "todos/fetchRandom",
  async (_, { rejectWithValue }) => {
    try {
      return await todoService.getRandomTodo();
    } catch (e) {
      return rejectWithValue(errMsg(e));
    }
  },
);

export const addTodo = createAsyncThunk(
  "todos/add",
  async (data, { rejectWithValue }) => {
    try {
      await todoService.createTodo(data); // fake response
      return { ...data, id: Date.now(), isLocal: true };
    } catch (e) {
      return rejectWithValue(errMsg(e));
    }
  },
);

export const updateTodo = createAsyncThunk(
  "todos/update",
  async ({ id, data, isLocal }, { rejectWithValue }) => {
    try {
      if (!isLocal) await todoService.editTodo(id, data);
      return { id, data };
    } catch (e) {
      return rejectWithValue(errMsg(e));
    }
  },
);

export const deleteTodo = createAsyncThunk(
  "todos/delete",
  async ({ id, isLocal }, { rejectWithValue }) => {
    try {
      if (!isLocal) await todoService.removeTodo(id);
      return { id, isLocal };
    } catch (e) {
      return rejectWithValue(errMsg(e));
    }
  },
);

/* ------------------------------ SLICE ------------------------------ */

const initialState = {
  items: [],
  total: 0,
  limit: 10,
  loading: false,
  error: null,

  current: null,
  detailLoading: false,
  detailError: null,

  random: null,
  randomLoading: false,

  busyIds: [], // jin todos ka update chal raha hai (checkbox disable ke liye)

  filters: { q: "", status: "", userId: "", sort: "", page: 1 },

  localAdded: [],
  overrides: {},
  deletedIds: [],
};

const todoSlice = createSlice({
  name: "todos",
  initialState,
  reducers: {
    // Saare filters ek saath combine hote hain
    setTodoQuery(state, { payload }) {
      state.filters.q = payload;
      state.filters.page = 1;
    },
    setTodoStatus(state, { payload }) {
      state.filters.status = payload;
      state.filters.page = 1;
    },
    setTodoUser(state, { payload }) {
      state.filters.userId = payload;
      state.filters.page = 1;
    },
    setTodoSort(state, { payload }) {
      state.filters.sort = payload;
      state.filters.page = 1;
    },
    setTodoPage(state, { payload }) {
      state.filters.page = payload;
    },
    clearCurrentTodo(state) {
      state.current = null;
      state.detailError = null;
    },
    clearRandom(state) {
      state.random = null;
    },
  },
  extraReducers: (builder) => {
    builder
      /* list */
      .addCase(fetchTodos.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(fetchTodos.fulfilled, (state, { payload, meta }) => {
        const { skip = 0, userId } = meta.arg;
        if (payload.applied) {
          state.items = payload.todos;
          state.total = payload.total;
        } else {
          let list = applyChanges(payload.todos, state);
          let total = payload.total;
          if (!userId) {
            if (skip === 0) list = [...state.localAdded, ...list];
            total = total + state.localAdded.length - state.deletedIds.length;
          }
          state.items = list;
          state.total = Math.max(total, 0);
        }
        state.loading = false;
      })
      .addCase(fetchTodos.rejected, (state, { payload, error }) => {
        state.loading = false;
        state.error = payload || error.message;
      })

      /* single */
      .addCase(fetchTodoById.pending, (state) => {
        state.detailLoading = true;
        state.detailError = null;
        state.current = null;
      })
      .addCase(fetchTodoById.fulfilled, (state, { payload }) => {
        state.detailLoading = false;
        if (state.deletedIds.includes(payload.id)) {
          state.detailError = "This todo has been deleted.";
          return;
        }
        state.current = state.overrides[payload.id]
          ? { ...payload, ...state.overrides[payload.id] }
          : payload;
      })
      .addCase(fetchTodoById.rejected, (state, { payload, error }) => {
        state.detailLoading = false;
        state.detailError = payload || error.message;
      })

      /* random */
      .addCase(fetchRandomTodo.pending, (state) => {
        state.randomLoading = true;
      })
      .addCase(fetchRandomTodo.fulfilled, (state, { payload }) => {
        state.randomLoading = false;
        state.random = applyChanges([payload], state)[0] ?? null;
      })
      .addCase(fetchRandomTodo.rejected, (state) => {
        state.randomLoading = false;
      })

      /* add */
      .addCase(addTodo.fulfilled, (state, { payload }) => {
        state.localAdded.unshift(payload);
        state.items.unshift(payload);
        state.total += 1;
      })

      /* update */
      .addCase(updateTodo.pending, (state, { meta }) => {
        state.busyIds.push(meta.arg.id);
      })
      .addCase(updateTodo.fulfilled, (state, { payload, meta }) => {
        state.busyIds = state.busyIds.filter((i) => i !== meta.arg.id);
        const { id, data } = payload;
        const patch = (t) => (t.id === id ? { ...t, ...data } : t);

        if (state.localAdded.some((t) => t.id === id)) {
          state.localAdded = state.localAdded.map(patch);
        } else {
          state.overrides[id] = { ...state.overrides[id], ...data };
        }
        state.items = state.items.map(patch);
        if (state.current?.id === id) state.current = patch(state.current);
        if (state.random?.id === id) state.random = patch(state.random);

        // Status filter chal raha ho aur todo ka status badla to list se hata do
        const { status } = state.filters;
        if (status) {
          const before = state.items.length;
          state.items = state.items.filter((t) =>
            status === "completed" ? t.completed : !t.completed,
          );
          state.total = Math.max(state.total - (before - state.items.length), 0);
        }
      })
      .addCase(updateTodo.rejected, (state, { meta }) => {
        state.busyIds = state.busyIds.filter((i) => i !== meta.arg.id);
      })

      /* delete */
      .addCase(deleteTodo.fulfilled, (state, { payload }) => {
        const { id, isLocal } = payload;
        if (isLocal) {
          state.localAdded = state.localAdded.filter((t) => t.id !== id);
        } else {
          state.deletedIds.push(id);
        }
        state.items = state.items.filter((t) => t.id !== id);
        if (state.random?.id === id) state.random = null;
        state.total = Math.max(state.total - 1, 0);
      });
  },
});

export const {
  setTodoQuery,
  setTodoStatus,
  setTodoUser,
  setTodoSort,
  setTodoPage,
  clearCurrentTodo,
  clearRandom,
} = todoSlice.actions;

export default todoSlice.reducer;
