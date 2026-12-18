import axiosInstance from "../api/axiosInstance";

/**
 * Saare Todos ke API calls yahan hain.
 * All Todos API calls live here.
 */

// GET /todos | /todos/user/:id  (+ limit, skip, sortBy, order)   limit=0 => saare todos
export const getTodos = async ({
  limit = 10,
  skip = 0,
  userId = "",
  sortBy = "",
  order = "asc",
} = {}) => {
  const url = userId ? `/todos/user/${userId}` : "/todos";
  const params = { limit, skip };
  if (sortBy) {
    params.sortBy = sortBy;
    params.order = order;
  }
  const { data } = await axiosInstance.get(url, { params });
  return data; // { todos, total, skip, limit }
};

// GET /todos/random
export const getRandomTodo = async () => {
  const { data } = await axiosInstance.get("/todos/random");
  return data;
};

// GET /todos/:id
export const getTodoById = async (id) => {
  const { data } = await axiosInstance.get(`/todos/${id}`);
  return data;
};

// POST /todos/add   (fake)
export const createTodo = async (payload) => {
  const { data } = await axiosInstance.post("/todos/add", payload);
  return data;
};

// PUT /todos/:id    (fake)
export const editTodo = async (id, payload) => {
  const { data } = await axiosInstance.put(`/todos/${id}`, payload);
  return data;
};

// DELETE /todos/:id (fake)
export const removeTodo = async (id) => {
  const { data } = await axiosInstance.delete(`/todos/${id}`);
  return data;
};
