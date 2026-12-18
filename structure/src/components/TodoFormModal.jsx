import React, { useState } from "react";
import { Button, Col, Form, Modal, Row } from "react-bootstrap";
import { useDispatch } from "react-redux";
import toast from "react-hot-toast";
import { addTodo, updateTodo } from "../redux/todoSlice";

// Add + Edit dono ke liye ek hi form / one form for both Add and Edit
const TodoFormModal = ({ show, onHide, todo }) => {
  const dispatch = useDispatch();
  const isEdit = Boolean(todo);

  const [form, setForm] = useState(() => ({
    todo: todo?.todo ?? "",
    completed: todo?.completed ?? false,
    userId: String(todo?.userId ?? "1"),
  }));
  const [errors, setErrors] = useState({});
  const [busy, setBusy] = useState(false);

  const handleChange = (e) => {
    const { name, value, type, checked } = e.target;
    setForm((f) => ({ ...f, [name]: type === "checkbox" ? checked : value }));
    setErrors((er) => ({ ...er, [name]: undefined }));
  };

  const validate = () => {
    const er = {};
    if (!form.todo.trim()) er.todo = "Write your task";
    else if (form.todo.trim().length < 3) er.todo = "At least 3 characters";
    if (!isEdit && (!form.userId || Number(form.userId) < 1)) er.userId = "Enter a valid user id";
    return er;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    const er = validate();
    setErrors(er);
    if (Object.keys(er).length) return;

    setBusy(true);
    try {
      if (isEdit) {
        await dispatch(
          updateTodo({
            id: todo.id,
            data: { todo: form.todo.trim(), completed: form.completed },
            isLocal: Boolean(todo.isLocal),
          }),
        ).unwrap();
        toast.success("Todo updated");
      } else {
        await dispatch(
          addTodo({
            todo: form.todo.trim(),
            completed: form.completed,
            userId: Number(form.userId),
          }),
        ).unwrap();
        toast.success("Todo added");
      }
      onHide();
    } catch (err) {
      toast.error(typeof err === "string" ? err : "Something went wrong");
      setBusy(false);
    }
  };

  return (
    <Modal show={show} onHide={onHide} centered fullscreen="sm-down" backdrop="static">
      <Form onSubmit={handleSubmit} noValidate>
        <Modal.Header closeButton>
          <Modal.Title>{isEdit ? "Edit Todo" : "Add New Todo"}</Modal.Title>
        </Modal.Header>

        <Modal.Body>
          <Row className="g-3">
            <Col xs={12}>
              <Form.Label>Task *</Form.Label>
              <Form.Control as="textarea" rows={3} name="todo" value={form.todo} onChange={handleChange} isInvalid={!!errors.todo} autoFocus />
              <Form.Control.Feedback type="invalid">{errors.todo}</Form.Control.Feedback>
            </Col>

            {!isEdit && (
              <Col xs={12} sm={6}>
                <Form.Label>User ID *</Form.Label>
                <Form.Control type="number" min="1" name="userId" value={form.userId} onChange={handleChange} isInvalid={!!errors.userId} />
                <Form.Control.Feedback type="invalid">{errors.userId}</Form.Control.Feedback>
              </Col>
            )}

            <Col xs={12} sm={isEdit ? 12 : 6} className="d-flex align-items-end">
              <Form.Check
                type="switch"
                id="todo-completed"
                name="completed"
                label="Already completed"
                checked={form.completed}
                onChange={handleChange}
              />
            </Col>
          </Row>
        </Modal.Body>

        <Modal.Footer>
          <Button variant="secondary" onClick={onHide} disabled={busy}>Cancel</Button>
          <Button type="submit" variant="primary" disabled={busy}>
            {busy ? "Saving..." : isEdit ? "Update" : "Add Todo"}
          </Button>
        </Modal.Footer>
      </Form>
    </Modal>
  );
};

export default TodoFormModal;
