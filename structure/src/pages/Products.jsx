import React, { useCallback, useEffect, useState } from "react";
import { Alert, Button, Col, Container, Row } from "react-bootstrap";
import { useDispatch, useSelector } from "react-redux";
import toast from "react-hot-toast";
import {
  deleteProduct,
  fetchCategories,
  fetchProducts,
  setCategory,
  setPage,
  setQuery,
  setSort,
} from "../redux/productSlice";
import ProductCard from "../components/ProductCard";
import ProductFilters from "../components/ProductFilters";
import ProductFormModal from "../components/ProductFormModal";
import ConfirmModal from "../components/ConfirmModal";
import Pagination from "../components/Pagination";
import Loader from "../components/Loader";

const Products = () => {
  const dispatch = useDispatch();
  const { items, total, limit, loading, error, categories, filters } = useSelector(
    (s) => s.products,
  );
  const { q, category, sort, page } = filters;

  const [searchInput, setSearchInput] = useState(q);
  const [showForm, setShowForm] = useState(false);
  const [editing, setEditing] = useState(null);
  const [deleting, setDeleting] = useState(null);
  const [deleteBusy, setDeleteBusy] = useState(false);

  // Categories sirf ek baar / load categories once
  useEffect(() => {
    if (!categories.length) dispatch(fetchCategories());
  }, [dispatch, categories.length]);

  // Filters badalte hi products dobara fetch
  const [sortBy, order] = sort ? sort.split("-") : ["", "asc"];

  const loadProducts = useCallback(() => {
    dispatch(
      fetchProducts({ limit, skip: (page - 1) * limit, q, category, sortBy, order }),
    );
  }, [dispatch, limit, page, q, category, sortBy, order]);

  useEffect(() => {
    loadProducts();
  }, [loadProducts]);

  // Search debounce: typing rukne ke 500ms baad hi API call
  useEffect(() => {
    const t = setTimeout(() => {
      if (searchInput.trim() !== q) dispatch(setQuery(searchInput.trim()));
    }, 500);
    return () => clearTimeout(t);
  }, [searchInput, q, dispatch]);

  const handleCategory = (slug) => {
    dispatch(setCategory(slug));
  };

  const openAdd = () => {
    setEditing(null);
    setShowForm(true);
  };

  const openEdit = (product) => {
    setEditing(product);
    setShowForm(true);
  };

  const confirmDelete = async () => {
    setDeleteBusy(true);
    try {
      await dispatch(
        deleteProduct({ id: deleting.id, isLocal: Boolean(deleting.isLocal) }),
      ).unwrap();
      toast.success("Product deleted");
      setDeleting(null);
    } catch (err) {
      toast.error(typeof err === "string" ? err : "Delete failed");
    } finally {
      setDeleteBusy(false);
    }
  };

  const changePage = (p) => {
    dispatch(setPage(p));
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  const totalPages = Math.ceil(total / limit);

  return (
    <Container className="mt-4">
      <div className="d-flex justify-content-between align-items-end mb-3">
        <div>
          <h2 className="mb-0">Products</h2>
          <small className="text-muted">{total} products found</small>
        </div>
      </div>

      <ProductFilters
        search={searchInput}
        onSearch={setSearchInput}
        category={category}
        categories={categories}
        onCategory={handleCategory}
        sort={sort}
        onSort={(v) => dispatch(setSort(v))}
        onAdd={openAdd}
      />

      {error && (
        <Alert variant="danger" className="d-flex justify-content-between align-items-center">
          {error}
          <Button size="sm" variant="outline-danger" onClick={loadProducts}>
            Retry
          </Button>
        </Alert>
      )}

      {loading ? (
        <Loader text="Loading products..." />
      ) : items.length === 0 && !error ? (
        <div className="text-center py-5 text-muted">
          <h5>No products found</h5>
          <p>Try a different search or category.</p>
        </div>
      ) : (
        <Row xs={1} sm={2} lg={3} xl={4} className="g-4">
          {items.map((p) => (
            <Col key={p.id}>
              <ProductCard product={p} onEdit={openEdit} onDelete={setDeleting} />
            </Col>
          ))}
        </Row>
      )}

      <Pagination page={page} totalPages={totalPages} onChange={changePage} />

      {showForm && (
        <ProductFormModal show onHide={() => setShowForm(false)} product={editing} />
      )}

      <ConfirmModal
        show={Boolean(deleting)}
        title="Delete product?"
        message={`Are you sure you want to delete "${deleting?.title ?? ""}"?`}
        loading={deleteBusy}
        onConfirm={confirmDelete}
        onHide={() => setDeleting(null)}
      />
    </Container>
  );
};

export default Products;
