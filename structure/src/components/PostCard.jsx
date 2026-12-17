import React from "react";
import { Badge, Button, Card } from "react-bootstrap";
import { Link } from "react-router-dom";
import { FaEdit, FaEye, FaThumbsDown, FaThumbsUp, FaTrash, FaUser } from "react-icons/fa";
import TagList from "./TagList";
import { formatCompact } from "../utils/format";

const PostCard = ({ post, onEdit, onDelete, onTagClick }) => {
  const { id, title, body, tags = [], reactions = {}, views = 0, userId } = post;
  const showActions = onEdit || onDelete;

  return (
    <Card className={`post-card accent-${id % 5} h-100 border-0 shadow-sm`}>
      <Card.Body className="d-flex flex-column">
        <div className="d-flex align-items-center gap-2 mb-3">
          <span className="avatar-circle"><FaUser /></span>
          <small className="text-muted">User #{userId}</small>
          {post.isLocal && <Badge bg="info" className="ms-auto">New</Badge>}
        </div>

        <Card.Title as="h5" className="post-title">
          <Link to={`/posts/${id}`} className="text-decoration-none text-dark">
            {title}
          </Link>
        </Card.Title>

        <Card.Text className="post-excerpt text-secondary">{body}</Card.Text>

        <div className="mb-3">
          <TagList tags={tags} max={3} onTagClick={onTagClick} />
        </div>

        <div className="post-stats mt-auto text-muted small">
          <span><FaEye /> {formatCompact(views)}</span>
          <span><FaThumbsUp className="text-success" /> {formatCompact(reactions.likes ?? 0)}</span>
          <span><FaThumbsDown className="text-danger" /> {formatCompact(reactions.dislikes ?? 0)}</span>
        </div>

        <div className="d-flex gap-2 mt-3">
          <Button as={Link} to={`/posts/${id}`} size="sm" variant="primary" className="flex-grow-1">
            Read more
          </Button>
          {showActions && (
            <>
              <Button size="sm" variant="outline-secondary" onClick={() => onEdit?.(post)} title="Edit" aria-label="Edit post">
                <FaEdit />
              </Button>
              <Button size="sm" variant="outline-danger" onClick={() => onDelete?.(post)} title="Delete" aria-label="Delete post">
                <FaTrash />
              </Button>
            </>
          )}
        </div>
      </Card.Body>
    </Card>
  );
};

export default PostCard;
