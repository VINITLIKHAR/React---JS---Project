import React from "react";
import { Button, Modal } from "react-bootstrap";

const ConfirmModal = ({ show, title, message, confirmText = "Delete", loading, onConfirm, onHide }) => (
  <Modal show={show} onHide={onHide} centered>
    <Modal.Header closeButton>
      <Modal.Title>{title}</Modal.Title>
    </Modal.Header>
    <Modal.Body>{message}</Modal.Body>
    <Modal.Footer>
      <Button variant="secondary" onClick={onHide} disabled={loading}>
        Cancel
      </Button>
      <Button variant="danger" onClick={onConfirm} disabled={loading}>
        {loading ? "Please wait..." : confirmText}
      </Button>
    </Modal.Footer>
  </Modal>
);

export default ConfirmModal;
