import React, { useEffect, useState } from "react";
import { Alert, Button, Card, Col, Container, Row } from "react-bootstrap";
import { Link, useNavigate, useParams } from "react-router-dom";
import { useDispatch, useSelector } from "react-redux";
import toast from "react-hot-toast";
import { FaArrowLeft, FaEdit, FaEye, FaThumbsDown, FaThumbsUp, FaTrash, FaUser } from "react-icons/fa";
import {
  clearCurrentPost,
  deletePost,
  fetchComments,
  fetchPostById,
  setPostQuery,
  setPostTag,
  setPostUser,
} from "../redux/postSlice";
import Loader from "../components/Loader";
import TagList from "../components/TagList";
import PostFormModal from "../components/PostFormModal";
import ConfirmModal from "../components/ConfirmModal";
import { formatCompact } from "../utils/format";

const PostDetail = () => {
  const { id } = useParams();
  const dispatch = useDispatch();
  const navigate = useNavigate();
  const { current: post, detailLoading, detailError, comments, commentsLoading } = useSelector((s) => s.posts);

  const [showForm, setShowForm] = useState(false);
  const [showDelete, setShowDelete] = useState(false);
  const [deleteBusy, setDeleteBusy] = useState(false);

  useEffect(() => {
    dispatch(fetchPostById(id));
    dispatch(fetchComments(id));
    window.scrollTo(0, 0);
    return () => {
      dispatch(clearCurrentPost());
    };
  }, [dispatch, id]);

  const handleDelete = async () => {
    setDeleteBusy(true);
    try {
      await dispatch(deletePost({ id: post.id, isLocal: Boolean(post.isLocal) })).unwrap();
      toast.success("Post deleted");
      navigate("/posts");
    } catch (err) {
      toast.error(typeof err === "string" ? err : "Delete failed");
      setDeleteBusy(false);
    }
  };

  const handleTag = (slug) => {
    dispatch(setPostQuery("")); // purana search saaf
    dispatch(setPostTag(slug));
    navigate("/posts");
  };

  const handleMoreByUser = () => {
    dispatch(setPostQuery(""));
    dispatch(setPostUser(String(post.userId)));
    navigate("/posts");
  };

  if (detailLoading) return <Container><Loader text="Loading post..." /></Container>;

  if (detailError || !post) {
    return (
      <Container className="mt-4">
        <Alert variant="danger">{detailError || "Post not found"}</Alert>
        <Button as={Link} to="/posts" variant="outline-primary">
          <FaArrowLeft className="me-1" /> Back to Posts
        </Button>
      </Container>
    );
  }

  const { title, body, tags = [], reactions = {}, views = 0, userId } = post;

  return (
    <Container className="mt-4 post-detail">
      <Button as={Link} to="/posts" variant="link" className="px-0 mb-3 text-decoration-none">
        <FaArrowLeft className="me-1" /> Back to Posts
      </Button>

      <Card className={`post-card accent-${post.id % 5} border-0 shadow-sm mb-4`}>
        <Card.Body className="p-3 p-md-4">
          <div className="d-flex flex-wrap align-items-center gap-2 mb-3">
            <span className="avatar-circle"><FaUser /></span>
            <span className="text-muted">User #{userId}</span>
            <Button size="sm" variant="outline-primary" className="ms-auto" onClick={handleMoreByUser}>
              More by this user
            </Button>
          </div>

          <h1 className="post-detail-title">{title}</h1>

          <div className="mb-3">
            <TagList tags={tags} onTagClick={handleTag} />
          </div>

          <Row className="g-2 mb-4 text-center">
            <Col xs={4}>
              <div className="stat-box"><FaEye className="text-primary" /><strong>{formatCompact(views)}</strong><small>Views</small></div>
            </Col>
            <Col xs={4}>
              <div className="stat-box"><FaThumbsUp className="text-success" /><strong>{formatCompact(reactions.likes ?? 0)}</strong><small>Likes</small></div>
            </Col>
            <Col xs={4}>
              <div className="stat-box"><FaThumbsDown className="text-danger" /><strong>{formatCompact(reactions.dislikes ?? 0)}</strong><small>Dislikes</small></div>
            </Col>
          </Row>

          <p className="post-body">{body}</p>

          <div className="detail-actions mt-4">
            <Button variant="outline-secondary" onClick={() => setShowForm(true)}>
              <FaEdit className="me-1" /> Edit
            </Button>
            <Button variant="outline-danger" onClick={() => setShowDelete(true)}>
              <FaTrash className="me-1" /> Delete
            </Button>
          </div>
        </Card.Body>
      </Card>

      <Card className="border-0 shadow-sm">
        <Card.Header className="bg-white fw-bold">Comments ({comments.length})</Card.Header>
        <Card.Body>
          {commentsLoading && <Loader text="Loading comments..." />}
          {!commentsLoading && comments.length === 0 && (
            <p className="text-muted mb-0">No comments yet.</p>
          )}
          {comments.map((c, i) => (
            <div key={c.id} className={`d-flex gap-3 ${i < comments.length - 1 ? "pb-3 mb-3 border-bottom" : ""}`}>
              <span className="avatar-circle flex-shrink-0">
                {c.user?.fullName?.charAt(0) || "?"}
              </span>
              <div className="min-w-0">
                <div className="d-flex flex-wrap align-items-baseline gap-2">
                  <strong>{c.user?.fullName}</strong>
                  <small className="text-muted">@{c.user?.username}</small>
                </div>
                <p className="mb-1">{c.body}</p>
                <small className="text-muted"><FaThumbsUp className="me-1" />{c.likes}</small>
              </div>
            </div>
          ))}
        </Card.Body>
      </Card>

      {showForm && <PostFormModal show onHide={() => setShowForm(false)} post={post} />}

      <ConfirmModal
        show={showDelete}
        title="Delete post?"
        message={`Are you sure you want to delete "${title}"?`}
        loading={deleteBusy}
        onConfirm={handleDelete}
        onHide={() => setShowDelete(false)}
      />
    </Container>
  );
};

export default PostDetail;
