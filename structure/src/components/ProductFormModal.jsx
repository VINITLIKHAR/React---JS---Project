import React, { useState } from "react";
import { Button, Col, Form, Modal, Row } from "react-bootstrap";
import { useDispatch, useSelector } from "react-redux";
import toast from "react-hot-toast";
import { addProduct, updateProduct } from "../redux/productSlice";

const emptyForm = {
  title: "",
  description: "",
  brand: "",
  category: "",
  price: "",
  discountPercentage: "0",
  stock: "",
  thumbnail: "",
};

// Add + Edit dono ke liye ek hi form / one form for both Add and Edit
const ProductFormModal = ({ show, onHide, product }) => {
  const dispatch = useDispatch();
  const { categories, saving } = useSelector((s) => s.products);
  const isEdit = Boolean(product);

  const [form, setForm] = useState(() =>
    product
      ? {
          title: product.title ?? "",
          description: product.description ?? "",
          brand: product.brand ?? "",
          category: product.category ?? "",
          price: String(product.price ?? ""),
          discountPercentage: String(product.discountPercentage ?? 0),
          stock: String(product.stock ?? ""),
          thumbnail: product.thumbnail ?? "",
        }
      : emptyForm,
  );
  const [errors, setErrors] = useState({});

  const handleChange = (e) => {
    const { name, value } = e.target;
    setForm((f) => ({ ...f, [name]: value }));
    setErrors((er) => ({ ...er, [name]: undefined }));
  };

  const validate = () => {
    const er = {};
    if (!form.title.trim()) er.title = "Title is required";
    if (!form.description.trim()) er.description = "Description is required";
    if (!form.category) er.category = "Select a category";
    if (form.price === "" || Number(form.price) <= 0) er.price = "Enter a valid price";
    const d = Number(form.discountPercentage);
    if (d < 0 || d > 100) er.discountPercentage = "0 to 100 only";
    if (form.stock === "" || Number(form.stock) < 0) er.stock = "Enter valid stock";
    return er;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    const er = validate();
    setErrors(er);
    if (Object.keys(er).length) return;

    const data = {
      title: form.title.trim(),
      description: form.description.trim(),
      brand: form.brand.trim(),
      category: form.category,
      price: Number(form.price),
      discountPercentage: Number(form.discountPercentage) || 0,
      stock: Number(form.stock),
      thumbnail: form.thumbnail.trim(),
    };

    try {
      if (isEdit) {
        await dispatch(
          updateProduct({ id: product.id, data, isLocal: Boolean(product.isLocal) }),
        ).unwrap();
        toast.success("Product updated");
      } else {
        await dispatch(addProduct(data)).unwrap();
        toast.success("Product added");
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
          <Modal.Title>{isEdit ? "Edit Product" : "Add New Product"}</Modal.Title>
        </Modal.Header>

        <Modal.Body>
          <Row className="g-3">
            <Col xs={12}>
              <Form.Label>Title *</Form.Label>
              <Form.Control name="title" value={form.title} onChange={handleChange} isInvalid={!!errors.title} />
              <Form.Control.Feedback type="invalid">{errors.title}</Form.Control.Feedback>
            </Col>

            <Col xs={12}>
              <Form.Label>Description *</Form.Label>
              <Form.Control as="textarea" rows={3} name="description" value={form.description} onChange={handleChange} isInvalid={!!errors.description} />
              <Form.Control.Feedback type="invalid">{errors.description}</Form.Control.Feedback>
            </Col>

            <Col md={6}>
              <Form.Label>Brand</Form.Label>
              <Form.Control name="brand" value={form.brand} onChange={handleChange} />
            </Col>

            <Col md={6}>
              <Form.Label>Category *</Form.Label>
              <Form.Select name="category" value={form.category} onChange={handleChange} isInvalid={!!errors.category}>
                <option value="">Select category</option>
                {categories.map((c) => (
                  <option key={c.slug} value={c.slug}>
                    {c.name}
                  </option>
                ))}
              </Form.Select>
              <Form.Control.Feedback type="invalid">{errors.category}</Form.Control.Feedback>
            </Col>

            <Col xs={6} md={4}>
              <Form.Label>Price ($) *</Form.Label>
              <Form.Control type="number" step="0.01" min="0" name="price" value={form.price} onChange={handleChange} isInvalid={!!errors.price} />
              <Form.Control.Feedback type="invalid">{errors.price}</Form.Control.Feedback>
            </Col>

            <Col xs={6} md={4}>
              <Form.Label>Discount (%)</Form.Label>
              <Form.Control type="number" step="0.01" min="0" max="100" name="discountPercentage" value={form.discountPercentage} onChange={handleChange} isInvalid={!!errors.discountPercentage} />
              <Form.Control.Feedback type="invalid">{errors.discountPercentage}</Form.Control.Feedback>
            </Col>

            <Col xs={12} md={4}>
              <Form.Label>Stock *</Form.Label>
              <Form.Control type="number" min="0" name="stock" value={form.stock} onChange={handleChange} isInvalid={!!errors.stock} />
              <Form.Control.Feedback type="invalid">{errors.stock}</Form.Control.Feedback>
            </Col>

            <Col xs={12}>
              <Form.Label>Image URL</Form.Label>
              <Form.Control name="thumbnail" placeholder="https://..." value={form.thumbnail} onChange={handleChange} />
            </Col>
          </Row>
        </Modal.Body>

        <Modal.Footer>
          <Button variant="secondary" onClick={onHide} disabled={saving}>
            Cancel
          </Button>
          <Button type="submit" variant="primary" disabled={saving}>
            {saving ? "Saving..." : isEdit ? "Update" : "Add Product"}
          </Button>
        </Modal.Footer>
      </Form>
    </Modal>
  );
};

export default ProductFormModal;
