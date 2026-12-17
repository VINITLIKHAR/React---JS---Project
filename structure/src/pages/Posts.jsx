import React, { useCallback, useEffect, useState } from "react";
import { Alert, Button, Col, Container, Row } from "react-bootstrap";
import { useDispatch, useSelector } from "react-redux";
import toast from "react-hot-toast";
import {
  deletePost,
  fetchPosts,
  fetchTags,
  setPostPage,
  setPostQuery,
  setPostSort,
  setPostTag,
  setPostUser,
} from "../redux/postSlice";
import PostCard from "../components/PostCard";
import PostFilters from "../components/PostFilters";
import PostFormModal from "../components/PostFormModal";
import ConfirmModal from "../components/ConfirmModal";
import Pagination from "../components/Pagination";
import Loader from "../components/Loader";

const Posts = () => {
  const dispatch = useDispatch();
  const { items, total, limit, loading, error, tags, filters } = useSelector((s) => s.posts);
  const { q, tag, userId, sort, page } = filters;

  const [searchInput, setSearchInput] = useState(q);
  const [showForm, setShowForm] = useState(false);
  const [editing, setEditing] = useState(null);
  const [deleting, setDeleting] = useState(null);
  const [deleteBusy, setDeleteBusy] = useState(false);

  // Tags ek baar / load tags once
  useEffect(() => {
    if (!tags.length) dispatch(fetchTags());
  }, [dispatch, tags.length]);

  // Filters badalte hi posts dobara fetch
  const [sortBy, order] = sort ? sort.split("-") : ["", "asc"];

  const loadPosts = useCallback(() => {
    dispatch(
      fetchPosts({ limit, skip: (page - 1) * limit, q, tag, userId, sortBy, order }),
    );
  }, [dispatch, limit, page, q, tag, userId, sortBy, order]);

  useEffect(() => {
    loadPosts();
  }, [loadPosts]);

  // Search debounce: typing rukne ke 500ms baad API call
  useEffect(() => {
    const t = setTimeout(() => {
      if (searchInput.trim() !== q) dispatch(setPostQuery(searchInput.trim()));
    }, 500);
    return () => clearTimeout(t);
  }, [searchInput, q, dispatch]);

  const handleTag = (slug) => {
    dispatch(setPostTag(slug));
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  const clearUser = () => {
    dispatch(setPostUser(""));
  };

  const openAdd = () => {
    setEditing(null);
    setShowForm(true);
  };

  const openEdit = (post) => {
    setEditing(post);
    setShowForm(true);
  };

  const confirmDelete = async () => {
    setDeleteBusy(true);
    try {
      await dispatch(
        deletePost({ id: deleting.id, isLocal: Boolean(deleting.isLocal) }),
      ).unwrap();
      toast.success("Post deleted");
      setDeleting(null);
    } catch (err) {
      toast.error(typeof err === "string" ? err : "Delete failed");
    } finally {
      setDeleteBusy(false);
    }
  };

  const changePage = (p) => {
    dispatch(setPostPage(p));
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  const totalPages = Math.ceil(total / limit);

  return (
    <Container className="mt-4">
      <div className="mb-3">
        <h2 className="mb-0">Posts</h2>
        <small className="text-muted">{total} posts found</small>
      </div>

      <PostFilters
        search={searchInput}
        onSearch={setSearchInput}
        tag={tag}
        tags={tags}
        onTag={handleTag}
        sort={sort}
        onSort={(v) => dispatch(setPostSort(v))}
        onAdd={openAdd}
      />

      {userId && (
        <Alert variant="primary" className="d-flex flex-wrap justify-content-between align-items-center gap-2 py-2">
          <span>Showing posts by <strong>User #{userId}</strong></span>
          <Button size="sm" variant="outline-primary" onClick={clearUser}>
            Clear filter
          </Button>
        </Alert>
      )}

      {error && (
        <Alert variant="danger" className="d-flex flex-wrap justify-content-between align-items-center gap-2">
          {error}
          <Button size="sm" variant="outline-danger" onClick={loadPosts}>Retry</Button>
        </Alert>
      )}

      {loading ? (
        <Loader text="Loading posts..." />
      ) : items.length === 0 && !error ? (
        <div className="text-center py-5 text-muted">
          <h5>No posts found</h5>
          <p>Try a different search or tag.</p>
        </div>
      ) : (
        <Row xs={1} sm={2} lg={3} className="g-3 g-md-4">
          {items.map((p) => (
            <Col key={p.id}>
              <PostCard post={p} onEdit={openEdit} onDelete={setDeleting} onTagClick={handleTag} />
            </Col>
          ))}
        </Row>
      )}

      <Pagination page={page} totalPages={totalPages} onChange={changePage} />

      {showForm && <PostFormModal show onHide={() => setShowForm(false)} post={editing} />}

      <ConfirmModal
        show={Boolean(deleting)}
        title="Delete post?"
        message={`Are you sure you want to delete "${deleting?.title ?? ""}"?`}
        loading={deleteBusy}
        onConfirm={confirmDelete}
        onHide={() => setDeleting(null)}
      />
    </Container>
  );
};

export default Posts;
