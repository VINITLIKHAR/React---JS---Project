import React, { useEffect, useState } from "react";
import { Alert, Badge, Button, Card, Container } from "react-bootstrap";
import { Link, useNavigate, useParams } from "react-router-dom";
import { useDispatch, useSelector } from "react-redux";
import toast from "react-hot-toast";
import { FaArrowLeft, FaCheckCircle, FaEdit, FaRegCircle, FaTrash, FaUser } from "react-icons/fa";
import {
  clearCurrentTodo,
  deleteTodo,
  fetchTodoById,
  setTodoQuery,
  setTodoStatus,
  setTodoUser,
  updateTodo,
} from "../redux/todoSlice";
import Loader from "../components/Loader";
import TodoFormModal from "../components/TodoFormModal";
import ConfirmModal from "../components/ConfirmModal";

const TodoDetail = () => {
  const { id } = useParams();
  const dispatch = useDispatch();
  const navigate = useNavigate();
  const { current: todo, detailLoading, detailError, busyIds } = useSelector((s) => s.todos);

  const [showForm, setShowForm] = useState(false);
  const [showDelete, setShowDelete] = useState(false);
  const [deleteBusy, setDeleteBusy] = useState(false);

  useEffect(() => {
    dispatch(fetchTodoById(id));
    window.scrollTo(0, 0);
    return () => {
      dispatch(clearCurrentTodo());
    };
  }, [dispatch, id]);

  const handleToggle = async () => {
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

  const handleDelete = async () => {
    setDeleteBusy(true);
    try {
      await dispatch(deleteTodo({ id: todo.id, isLocal: Boolean(todo.isLocal) })).unwrap();
      toast.success("Todo deleted");
      navigate("/todos");
    } catch (err) {
      toast.error(typeof err === "string" ? err : "Delete failed");
      setDeleteBusy(false);
    }
  };

  const handleMoreByUser = () => {
    dispatch(setTodoQuery(""));
    dispatch(setTodoStatus(""));
    dispatch(setTodoUser(String(todo.userId)));
    navigate("/todos");
  };

  if (detailLoading) return <Container><Loader text="Loading todo..." /></Container>;

  if (detailError || !todo) {
    return (
      <Container className="mt-4">
        <Alert variant="danger">{detailError || "Todo not found"}</Alert>
        <Button as={Link} to="/todos" variant="outline-primary">
          <FaArrowLeft className="me-1" /> Back to Todos
        </Button>
      </Container>
    );
  }

  const { todo: text, completed, userId } = todo;
  const busy = busyIds.includes(todo.id);

  return (
    <Container className="mt-4 post-detail">
      <Button as={Link} to="/todos" variant="link" className="px-0 mb-3 text-decoration-none">
        <FaArrowLeft className="me-1" /> Back to Todos
      </Button>

      <Card className={`post-card ${completed ? "accent-2" : "accent-3"} border-0 shadow-sm`}>
        <Card.Body className="p-3 p-md-4">
          <div className="d-flex flex-wrap align-items-center gap-2 mb-3">
            <Badge bg={completed ? "success" : "warning"} text={completed ? undefined : "dark"} className="fs-6">
              {completed ? "Completed" : "Pending"}
            </Badge>
            {todo.isLocal && <Badge bg="info" className="fs-6">New</Badge>}
            <span className="text-muted ms-auto">Todo #{todo.id}</span>
          </div>

          <h1 className={`post-detail-title ${completed ? "text-decoration-line-through text-muted" : ""}`}>
            {text}
          </h1>

          <div className="d-flex flex-wrap align-items-center gap-2 mt-3">
            <span className="avatar-circle"><FaUser /></span>
            <span className="text-muted">User #{userId}</span>
            <Button size="sm" variant="outline-primary" className="ms-auto" onClick={handleMoreByUser}>
              More by this user
            </Button>
          </div>

          <div className="detail-actions mt-4">
            <Button
              variant={completed ? "outline-warning" : "success"}
              disabled={busy}
              onClick={handleToggle}
            >
              {completed ? <FaRegCircle className="me-1" /> : <FaCheckCircle className="me-1" />}
              {completed ? "Mark as pending" : "Mark as completed"}
            </Button>
            <Button variant="outline-secondary" onClick={() => setShowForm(true)}>
              <FaEdit className="me-1" /> Edit
            </Button>
            <Button variant="outline-danger" onClick={() => setShowDelete(true)}>
              <FaTrash className="me-1" /> Delete
            </Button>
          </div>
        </Card.Body>
      </Card>

      {showForm && <TodoFormModal show onHide={() => setShowForm(false)} todo={todo} />}

      <ConfirmModal
        show={showDelete}
        title="Delete todo?"
        message={`Are you sure you want to delete "${text}"?`}
        loading={deleteBusy}
        onConfirm={handleDelete}
        onHide={() => setShowDelete(false)}
      />
    </Container>
  );
};

export default TodoDetail;
