import React, { useCallback, useEffect, useState } from "react";
import { Alert, Button, Card, Col, Container, ListGroup, ProgressBar, Row, Spinner } from "react-bootstrap";
import { Link } from "react-router-dom";
import { useDispatch, useSelector } from "react-redux";
import toast from "react-hot-toast";
import { FaDice } from "react-icons/fa";
import {
  clearRandom,
  deleteTodo,
  fetchRandomTodo,
  fetchTodos,
  setTodoPage,
  setTodoQuery,
  setTodoSort,
  setTodoStatus,
  setTodoUser,
  updateTodo,
} from "../redux/todoSlice";
import TodoItem from "../components/TodoItem";
import TodoFilters from "../components/TodoFilters";
import TodoFormModal from "../components/TodoFormModal";
import ConfirmModal from "../components/ConfirmModal";
import Pagination from "../components/Pagination";
import Loader from "../components/Loader";

const Todos = () => {
  const dispatch = useDispatch();
  const { items, total, limit, loading, error, filters, busyIds, random, randomLoading } =
    useSelector((s) => s.todos);
  const { q, status, userId, sort, page } = filters;

  const [searchInput, setSearchInput] = useState(q);
  const [showForm, setShowForm] = useState(false);
  const [editing, setEditing] = useState(null);
  const [deleting, setDeleting] = useState(null);
  const [deleteBusy, setDeleteBusy] = useState(false);

  // Filters badalte hi todos dobara fetch
  const [sortBy, order] = sort ? sort.split("-") : ["", "asc"];

  const loadTodos = useCallback(() => {
    dispatch(
      fetchTodos({ limit, skip: (page - 1) * limit, q, status, userId, sortBy, order }),
    );
  }, [dispatch, limit, page, q, status, userId, sortBy, order]);

  useEffect(() => {
    loadTodos();
  }, [loadTodos]);

  // Search debounce: typing rukne ke 500ms baad hi
  useEffect(() => {
    const t = setTimeout(() => {
      if (searchInput.trim() !== q) dispatch(setTodoQuery(searchInput.trim()));
    }, 500);
    return () => clearTimeout(t);
  }, [searchInput, q, dispatch]);

  const handleToggle = async (todo) => {
    try {
      await dispatch(
        updateTodo({
          id: todo.id,
          data: { completed: !todo.completed },
          isLocal: Boolean(todo.isLocal),
        }),
      ).unwrap();
      toast.success(todo.completed ? "Marked as pending" : "Marked as completed");
    } catch (err) {
      toast.error(typeof err === "string" ? err : "Update failed");
    }
  };

  const handleUser = (id) => {
    dispatch(setTodoUser(String(id)));
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  const openAdd = () => {
    setEditing(null);
    setShowForm(true);
  };

  const openEdit = (todo) => {
    setEditing(todo);
    setShowForm(true);
  };

  const confirmDelete = async () => {
    setDeleteBusy(true);
    try {
      await dispatch(
        deleteTodo({ id: deleting.id, isLocal: Boolean(deleting.isLocal) }),
      ).unwrap();
      toast.success("Todo deleted");
      setDeleting(null);
    } catch (err) {
      toast.error(typeof err === "string" ? err : "Delete failed");
    } finally {
      setDeleteBusy(false);
    }
  };

  const changePage = (p) => {
    dispatch(setTodoPage(p));
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  const totalPages = Math.ceil(total / limit);
  const done = items.filter((t) => t.completed).length;
  const percent = items.length ? Math.round((done / items.length) * 100) : 0;

  return (
    <Container className="mt-4 todo-page">
      <div className="d-flex flex-wrap justify-content-between align-items-end gap-2 mb-3">
        <div>
          <h2 className="mb-0">Todos</h2>
          <small className="text-muted">{total} todos found</small>
        </div>
        <Button variant="outline-primary" onClick={() => dispatch(fetchRandomTodo())} disabled={randomLoading}>
          {randomLoading ? <Spinner size="sm" className="me-1" /> : <FaDice className="me-1" />}
          Random Todo
        </Button>
      </div>

      {random && (
        <Card className="border-0 shadow-sm mb-3 random-card">
          <Card.Body className="d-flex flex-column flex-sm-row gap-3 align-items-sm-center">
            <div className="flex-grow-1 min-w-0">
              <small className="text-uppercase text-muted">Random pick</small>
              <p className={`mb-0 fs-5 ${random.completed ? "text-decoration-line-through text-muted" : ""}`}>
                {random.todo}
              </p>
            </div>
            <div className="d-flex gap-2">
              <Button as={Link} to={`/todos/${random.id}`} size="sm" variant="primary">Open</Button>
              <Button size="sm" variant="outline-secondary" onClick={() => dispatch(fetchRandomTodo())}>Another</Button>
              <Button size="sm" variant="outline-danger" onClick={() => dispatch(clearRandom())}>Close</Button>
            </div>
          </Card.Body>
        </Card>
      )}

      <TodoFilters
        search={searchInput}
        onSearch={setSearchInput}
        status={status}
        onStatus={(v) => dispatch(setTodoStatus(v))}
        sort={sort}
        onSort={(v) => dispatch(setTodoSort(v))}
        onAdd={openAdd}
      />

      {userId && (
        <Alert variant="primary" className="d-flex flex-wrap justify-content-between align-items-center gap-2 py-2">
          <span>Showing todos of <strong>User #{userId}</strong></span>
          <Button size="sm" variant="outline-primary" onClick={() => dispatch(setTodoUser(""))}>
            Clear filter
          </Button>
        </Alert>
      )}

      {error && (
        <Alert variant="danger" className="d-flex flex-wrap justify-content-between align-items-center gap-2">
          {error}
          <Button size="sm" variant="outline-danger" onClick={loadTodos}>Retry</Button>
        </Alert>
      )}

      {!loading && items.length > 0 && (
        <Card className="border-0 shadow-sm mb-3">
          <Card.Body className="py-3">
            <Row className="align-items-center g-2">
              <Col xs={12} sm="auto">
                <strong>{done}</strong> of <strong>{items.length}</strong> done on this page
              </Col>
              <Col>
                <ProgressBar now={percent} label={`${percent}%`} variant="success" />
              </Col>
            </Row>
          </Card.Body>
        </Card>
      )}

      {loading ? (
        <Loader text="Loading todos..." />
      ) : items.length === 0 && !error ? (
        <div className="text-center py-5 text-muted">
          <h5>No todos found</h5>
          <p>Try a different search or filter.</p>
        </div>
      ) : (
        <ListGroup className="shadow-sm">
          {items.map((t) => (
            <TodoItem
              key={t.id}
              todo={t}
              busy={busyIds.includes(t.id)}
              onToggle={handleToggle}
              onEdit={openEdit}
              onDelete={setDeleting}
              onUserClick={handleUser}
            />
          ))}
        </ListGroup>
      )}

      <Pagination page={page} totalPages={totalPages} onChange={changePage} />

      {showForm && <TodoFormModal show onHide={() => setShowForm(false)} todo={editing} />}

      <ConfirmModal
        show={Boolean(deleting)}
        title="Delete todo?"
        message={`Are you sure you want to delete "${deleting?.todo ?? ""}"?`}
        loading={deleteBusy}
        onConfirm={confirmDelete}
        onHide={() => setDeleting(null)}
      />
    </Container>
  );
};

export default Todos;
