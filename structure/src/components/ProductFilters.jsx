import React from "react";
import { Button, Col, Form, InputGroup, Row } from "react-bootstrap";
import { FaPlus, FaSearch } from "react-icons/fa";

const SORT_OPTIONS = [
  { value: "", label: "Default" },
  { value: "price-asc", label: "Price: Low to High" },
  { value: "price-desc", label: "Price: High to Low" },
  { value: "rating-desc", label: "Top Rated" },
  { value: "title-asc", label: "Name: A to Z" },
  { value: "title-desc", label: "Name: Z to A" },
];

const ProductFilters = ({
  search,
  onSearch,
  category,
  categories,
  onCategory,
  sort,
  onSort,
  onAdd,
}) => {
  const selected = categories.find((c) => c.slug === category);
  return (
    <Row className="g-2 mb-4 align-items-center">
      <Col xs={12} md={4}>
        <InputGroup>
          <InputGroup.Text>
            <FaSearch />
          </InputGroup.Text>
          <Form.Control
            type="search"
            placeholder={selected ? `Search in ${selected.name}...` : "Search products (e.g. phone)"}
            value={search}
            onChange={(e) => onSearch(e.target.value)}
          />
        </InputGroup>
      </Col>

      <Col xs={6} md={3}>
        <Form.Select value={category} onChange={(e) => onCategory(e.target.value)}>
          <option value="">All Categories</option>
          {categories.map((c) => (
            <option key={c.slug} value={c.slug}>
              {c.name}
            </option>
          ))}
        </Form.Select>
      </Col>

      <Col xs={6} md={3}>
        <Form.Select value={sort} onChange={(e) => onSort(e.target.value)}>
          {SORT_OPTIONS.map((o) => (
            <option key={o.value} value={o.value}>
              {o.label}
            </option>
          ))}
        </Form.Select>
      </Col>

      <Col xs={12} md={2}>
        <Button variant="success" className="w-100" onClick={onAdd}>
          <FaPlus className="me-1" /> Add Product
        </Button>
      </Col>
    </Row>
  );
};

export default ProductFilters;
