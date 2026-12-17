import React, { useState } from "react";
import { Button, Col, Form, Modal, Row } from "react-bootstrap";
import { useDispatch, useSelector } from "react-redux";
import toast from "react-hot-toast";
import { addPost, updatePost } from "../redux/postSlice";

// Add + Edit dono ke liye ek hi form / one form for both Add and Edit
const PostFormModal = ({ show, onHide, post }) => {
  const dispatch = useDispatch();
  const saving = useSelector((s) => s.posts.saving);
  const isEdit = Boolean(post);

  const [form, setForm] = useState(() => ({
    title: post?.title ?? "",
    body: post?.body ?? "",
    tags: (post?.tags ?? []).join(", "),
    userId: String(post?.userId ?? "1"),
  }));
  const [errors, setErrors] = useState({});

  const handleChange = (e) => {
    const { name, value } = e.target;
    setForm((f) => ({ ...f, [name]: value }));
    setErrors((er) => ({ ...er, [name]: undefined }));
  };

  const validate = () => {
    const er = {};
    if (!form.title.trim()) er.title = "Title is required";
    if (!form.body.trim()) er.body = "Write something in the post";
    else if (form.body.trim().length < 10) er.body = "At least 10 characters";
    if (!isEdit && (!form.userId || Number(form.userId) < 1)) er.userId = "Enter a valid user id";
    return er;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    const er = validate();
    setErrors(er);
    if (Object.keys(er).length) return;

    // "love, life ,  nature" -> ["love","life","nature"]
    const tags = form.tags
      .split(",")
      .map((t) => t.trim().toLowerCase())
      .filter(Boolean);

    try {
      if (isEdit) {
        await dispatch(
          updatePost({
            id: post.id,
            data: { title: form.title.trim(), body: form.body.trim(), tags },
            isLocal: Boolean(post.isLocal),
          }),
        ).unwrap();
        toast.success("Post updated");
      } else {
        await dispatch(
          addPost({
            title: form.title.trim(),
            body: form.body.trim(),
            tags,
            userId: Number(form.userId),
          }),
        ).unwrap();
        toast.success("Post created");
      }
      onHide();
    } catch (err) {
      toast.error(typeof err === "string" ? err : "Something went wrong");
    }
  };

  return (
    <Modal show={show} onHide={onHide} size="lg" centered scrollable fullscreen="sm-down" backdrop="static">
      <Form onSubmit={handleSubmit} noValidate className="d-flex flex-column overflow-hidden">
        <Modal.Header closeButton>
          <Modal.Title>{isEdit ? "Edit Post" : "Create New Post"}</Modal.Title>
        </Modal.Header>

        <Modal.Body>
          <Row className="g-3">
            <Col xs={12}>
              <Form.Label>Title *</Form.Label>
              <Form.Control name="title" value={form.title} onChange={handleChange} isInvalid={!!errors.title} />
              <Form.Control.Feedback type="invalid">{errors.title}</Form.Control.Feedback>
            </Col>

            <Col xs={12}>
              <Form.Label>Content *</Form.Label>
              <Form.Control as="textarea" rows={6} name="body" value={form.body} onChange={handleChange} isInvalid={!!errors.body} />
              <Form.Control.Feedback type="invalid">{errors.body}</Form.Control.Feedback>
            </Col>

            <Col xs={12} md={isEdit ? 12 : 8}>
              <Form.Label>Tags</Form.Label>
              <Form.Control name="tags" placeholder="love, life, nature" value={form.tags} onChange={handleChange} />
              <Form.Text muted>Comma se alag karo / separate with commas</Form.Text>
            </Col>

            {!isEdit && (
              <Col xs={12} md={4}>
                <Form.Label>User ID *</Form.Label>
                <Form.Control type="number" min="1" name="userId" value={form.userId} onChange={handleChange} isInvalid={!!errors.userId} />
                <Form.Control.Feedback type="invalid">{errors.userId}</Form.Control.Feedback>
              </Col>
            )}
          </Row>
        </Modal.Body>

        <Modal.Footer>
          <Button variant="secondary" onClick={onHide} disabled={saving}>Cancel</Button>
          <Button type="submit" variant="primary" disabled={saving}>
            {saving ? "Saving..." : isEdit ? "Update" : "Publish"}
          </Button>
        </Modal.Footer>
      </Form>
    </Modal>
  );
};

export default PostFormModal;
