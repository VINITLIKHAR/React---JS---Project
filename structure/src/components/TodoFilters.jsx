import React from "react";
import { Button, Col, Form, InputGroup, Row } from "react-bootstrap";
import { FaPlus, FaSearch } from "react-icons/fa";

const SORT_OPTIONS = [
  { value: "", label: "Default" },
  { value: "id-desc", label: "Latest first" },
  { value: "todo-asc", label: "Task: A to Z" },
  { value: "todo-desc", label: "Task: Z to A" },
];

const TodoFilters = ({ search, onSearch, status, onStatus, sort, onSort, onAdd }) => (
  <Row className="g-2 mb-4 align-items-center">
    <Col xs={12} md={5}>
      <InputGroup>
        <InputGroup.Text><FaSearch /></InputGroup.Text>
        <Form.Control
          type="search"
          placeholder="Search todos (e.g. friend)"
          value={search}
          onChange={(e) => onSearch(e.target.value)}
        />
      </InputGroup>
    </Col>

    <Col xs={6} md={2}>
      <Form.Select value={status} onChange={(e) => onStatus(e.target.value)} aria-label="Filter by status">
        <option value="">All</option>
        <option value="pending">Pending</option>
        <option value="completed">Completed</option>
      </Form.Select>
    </Col>

    <Col xs={6} md={3}>
      <Form.Select value={sort} onChange={(e) => onSort(e.target.value)} aria-label="Sort todos">
        {SORT_OPTIONS.map((o) => (
          <option key={o.value} value={o.value}>{o.label}</option>
        ))}
      </Form.Select>
    </Col>

    <Col xs={12} md={2}>
      <Button variant="success" className="w-100" onClick={onAdd}>
        <FaPlus className="me-1" /> New Todo
      </Button>
    </Col>
  </Row>
);

export default TodoFilters;
