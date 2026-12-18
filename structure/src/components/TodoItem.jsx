import React from "react";
import { Badge, Button, ListGroup } from "react-bootstrap";
import { Link } from "react-router-dom";
import { FaEdit, FaTrash, FaUser } from "react-icons/fa";

const TodoItem = ({ todo, busy, onToggle, onEdit, onDelete, onUserClick }) => {
  const { id, todo: text, completed, userId } = todo;

  return (
    <ListGroup.Item className="todo-item d-flex align-items-start gap-3">
      <input
        type="checkbox"
        className="form-check-input todo-check flex-shrink-0"
        checked={completed}
        disabled={busy}
        onChange={() => onToggle(todo)}
        aria-label={completed ? "Mark as pending" : "Mark as completed"}
      />

      <div className="flex-grow-1 min-w-0">
        <Link to={`/todos/${id}`} className={`todo-text ${completed ? "done" : ""}`}>
          {text}
        </Link>
        <div className="d-flex flex-wrap align-items-center gap-2 mt-1">
          <Badge bg={completed ? "success" : "warning"} text={completed ? undefined : "dark"}>
            {completed ? "Completed" : "Pending"}
          </Badge>
          {todo.isLocal && <Badge bg="info">New</Badge>}
          <button type="button" className="tag-chip" onClick={() => onUserClick?.(userId)}>
            <FaUser className="me-1" />User #{userId}
          </button>
        </div>
      </div>

      <div className="d-flex gap-1 flex-shrink-0">
        <Button size="sm" variant="outline-secondary" onClick={() => onEdit(todo)} title="Edit" aria-label="Edit todo">
          <FaEdit />
        </Button>
        <Button size="sm" variant="outline-danger" onClick={() => onDelete(todo)} title="Delete" aria-label="Delete todo">
          <FaTrash />
        </Button>
      </div>
    </ListGroup.Item>
  );
};

export default TodoItem;
