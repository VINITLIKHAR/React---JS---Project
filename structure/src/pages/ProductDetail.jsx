import React, { useEffect, useState } from "react";
import { Alert, Badge, Button, Card, Col, Container, ListGroup, Row, Table } from "react-bootstrap";
import { Link, useNavigate, useParams } from "react-router-dom";
import { useDispatch, useSelector } from "react-redux";
import toast from "react-hot-toast";
import { FaArrowLeft, FaEdit, FaShoppingCart, FaTrash, FaTruck, FaUndo, FaShieldAlt } from "react-icons/fa";
import { clearCurrent, deleteProduct, fetchCategories, fetchProductById } from "../redux/productSlice";
import Loader from "../components/Loader";
import Rating from "../components/Rating";
import ProductFormModal from "../components/ProductFormModal";
import ConfirmModal from "../components/ConfirmModal";
import { finalPrice, formatDate, formatPrice, prettyCategory } from "../utils/format";

// key={product.id} ke saath use hota hai, isliye product badalne par reset ho jaata hai
const Gallery = ({ images, title }) => {
  const [active, setActive] = useState(0);
  return (
    <>
      <div className="detail-main-img mb-3">
        {images[active] ? <img src={images[active]} alt={title} /> : <span className="text-muted">No image</span>}
      </div>
      <div className="detail-thumbs">
        {images.map((img, i) => (
          <img
            key={i}
            src={img}
            alt={`${title} ${i + 1}`}
            className={`detail-thumb ${i === active ? "active" : ""}`}
            onClick={() => setActive(i)}
          />
        ))}
      </div>
    </>
  );
};

const ProductDetail = () => {
  const { id } = useParams();
  const dispatch = useDispatch();
  const navigate = useNavigate();
  const { current: product, detailLoading, detailError, categories } = useSelector((s) => s.products);

  const [showForm, setShowForm] = useState(false);
  const [showDelete, setShowDelete] = useState(false);
  const [deleteBusy, setDeleteBusy] = useState(false);

  useEffect(() => {
    dispatch(fetchProductById(id));
    if (!categories.length) dispatch(fetchCategories());
    window.scrollTo(0, 0);
    return () => {
      dispatch(clearCurrent());
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [dispatch, id]);

  const handleDelete = async () => {
    setDeleteBusy(true);
    try {
      await dispatch(deleteProduct({ id: product.id, isLocal: Boolean(product.isLocal) })).unwrap();
      toast.success("Product deleted");
      navigate("/products");
    } catch (err) {
      toast.error(typeof err === "string" ? err : "Delete failed");
      setDeleteBusy(false);
    }
  };

  if (detailLoading) return <Container><Loader text="Loading product..." /></Container>;

  if (detailError || !product) {
    return (
      <Container className="mt-4">
        <Alert variant="danger">{detailError || "Product not found"}</Alert>
        <Button as={Link} to="/products" variant="outline-primary">
          <FaArrowLeft className="me-1" /> Back to Products
        </Button>
      </Container>
    );
  }

  const {
    title, description, category, brand, price, discountPercentage, rating, stock,
    tags = [], sku, weight, dimensions, warrantyInformation, shippingInformation,
    availabilityStatus, reviews = [], returnPolicy, minimumOrderQuantity, meta,
    images = [], thumbnail,
  } = product;

  const gallery = images.length ? images : thumbnail ? [thumbnail] : [];
  const hasDiscount = discountPercentage > 0;
  const outOfStock = stock === 0 || availabilityStatus === "Out of Stock";

  const specs = [
    ["Brand", brand],
    ["Category", prettyCategory(category)],
    ["SKU", sku],
    ["Weight", weight ? `${weight} kg` : null],
    dimensions && ["Dimensions (W × H × D)", `${dimensions.width} × ${dimensions.height} × ${dimensions.depth}`],
    ["Minimum Order", minimumOrderQuantity],
    ["Stock Available", stock],
    meta?.barcode && ["Barcode", meta.barcode],
  ].filter((row) => row && row[1] !== null && row[1] !== undefined && row[1] !== "");

  return (
    <Container className="mt-4">
      <Button as={Link} to="/products" variant="link" className="px-0 mb-3 text-decoration-none">
        <FaArrowLeft className="me-1" /> Back to Products
      </Button>

      <Row className="g-4">
        <Col md={6}>
          <Card className="border-0 shadow-sm p-3">
            <Gallery key={product.id} images={gallery} title={title} />
          </Card>
        </Col>

        <Col md={6}>
          <small className="text-uppercase text-muted">{brand || prettyCategory(category)}</small>
          <h2 className="mt-1 detail-title">{title}</h2>

          <div className="mb-3 d-flex align-items-center gap-3">
            <Rating value={rating} />
            <small className="text-muted">({reviews.length} reviews)</small>
          </div>

          <div className="mb-3">
            <span className="detail-price fw-bold text-primary">
              {formatPrice(finalPrice(price, discountPercentage))}
            </span>
            {hasDiscount && (
              <>
                <span className="text-muted text-decoration-line-through ms-3 fs-5">{formatPrice(price)}</span>
                <Badge bg="danger" className="ms-2">{Math.round(discountPercentage)}% OFF</Badge>
              </>
            )}
          </div>

          <p className="text-secondary">{description}</p>

          <div className="mb-3">
            <Badge bg={outOfStock ? "danger" : availabilityStatus === "Low Stock" ? "warning" : "success"} className="me-2">
              {availabilityStatus || (outOfStock ? "Out of Stock" : "In Stock")}
            </Badge>
            {tags.map((t) => (
              <Badge key={t} bg="light" text="dark" className="border me-1">#{t}</Badge>
            ))}
          </div>

          <div className="detail-actions mb-4">
            <Button size="lg" disabled={outOfStock} onClick={() => toast.success("Added to cart (demo)")}>
              <FaShoppingCart className="me-2" /> Add to Cart
            </Button>
            <Button size="lg" variant="outline-secondary" onClick={() => setShowForm(true)}>
              <FaEdit className="me-1" /> Edit
            </Button>
            <Button size="lg" variant="outline-danger" onClick={() => setShowDelete(true)}>
              <FaTrash className="me-1" /> Delete
            </Button>
          </div>

          <ListGroup variant="flush" className="border rounded">
            {shippingInformation && (
              <ListGroup.Item><FaTruck className="me-2 text-primary" />{shippingInformation}</ListGroup.Item>
            )}
            {returnPolicy && (
              <ListGroup.Item><FaUndo className="me-2 text-primary" />{returnPolicy}</ListGroup.Item>
            )}
            {warrantyInformation && (
              <ListGroup.Item><FaShieldAlt className="me-2 text-primary" />{warrantyInformation}</ListGroup.Item>
            )}
          </ListGroup>
        </Col>
      </Row>

      <Row className="g-4 mt-2">
        <Col md={6}>
          <Card className="border-0 shadow-sm h-100">
            <Card.Header className="bg-white fw-bold">Specifications</Card.Header>
            <Table borderless striped className="mb-0">
              <tbody>
                {specs.map(([k, v]) => (
                  <tr key={k}>
                    <td className="text-muted">{k}</td>
                    <td className="fw-medium">{v}</td>
                  </tr>
                ))}
              </tbody>
            </Table>
          </Card>
        </Col>

        <Col md={6}>
          <Card className="border-0 shadow-sm h-100">
            <Card.Header className="bg-white fw-bold">Customer Reviews ({reviews.length})</Card.Header>
            <Card.Body>
              {reviews.length === 0 && <p className="text-muted mb-0">No reviews yet.</p>}
              {reviews.map((r, i) => (
                <div key={i} className={i < reviews.length - 1 ? "pb-3 mb-3 border-bottom" : ""}>
                  <div className="d-flex justify-content-between">
                    <strong>{r.reviewerName}</strong>
                    <small className="text-muted">{formatDate(r.date)}</small>
                  </div>
                  <Rating value={r.rating} showValue={false} />
                  <p className="mb-0 mt-1">{r.comment}</p>
                </div>
              ))}
            </Card.Body>
          </Card>
        </Col>
      </Row>

      {showForm && <ProductFormModal show onHide={() => setShowForm(false)} product={product} />}

      <ConfirmModal
        show={showDelete}
        title="Delete product?"
        message={`Are you sure you want to delete "${title}"?`}
        loading={deleteBusy}
        onConfirm={handleDelete}
        onHide={() => setShowDelete(false)}
      />
    </Container>
  );
};

export default ProductDetail;
