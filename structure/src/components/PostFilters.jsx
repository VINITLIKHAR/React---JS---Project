import React from "react";
import { Button, Col, Form, InputGroup, Row } from "react-bootstrap";
import { FaPlus, FaSearch } from "react-icons/fa";

const SORT_OPTIONS = [
  { value: "", label: "Default" },
  { value: "id-desc", label: "Latest first" },
  { value: "views-desc", label: "Most viewed" },
  { value: "title-asc", label: "Title: A to Z" },
  { value: "title-desc", label: "Title: Z to A" },
];

const PostFilters = ({ search, onSearch, tag, tags, onTag, sort, onSort, onAdd }) => {
  const selected = tags.find((t) => t.slug === tag);
  return (
  <Row className="g-2 mb-4 align-items-center">
    <Col xs={12} md={4}>
      <InputGroup>
        <InputGroup.Text><FaSearch /></InputGroup.Text>
        <Form.Control
          type="search"
          placeholder={selected ? `Search in ${selected.name}...` : "Search posts (e.g. love)"}
          value={search}
          onChange={(e) => onSearch(e.target.value)}
        />
      </InputGroup>
    </Col>

    <Col xs={6} md={3}>
      <Form.Select value={tag} onChange={(e) => onTag(e.target.value)} aria-label="Filter by tag">
        <option value="">All Tags</option>
        {tags.map((t) => (
          <option key={t.slug} value={t.slug}>{t.name}</option>
        ))}
      </Form.Select>
    </Col>

    <Col xs={6} md={3}>
      <Form.Select value={sort} onChange={(e) => onSort(e.target.value)} aria-label="Sort posts">
        {SORT_OPTIONS.map((o) => (
          <option key={o.value} value={o.value}>{o.label}</option>
        ))}
      </Form.Select>
    </Col>

    <Col xs={12} md={2}>
      <Button variant="success" className="w-100" onClick={onAdd}>
        <FaPlus className="me-1" /> New Post
      </Button>
    </Col>
  </Row>
  );
};

export default PostFilters;
