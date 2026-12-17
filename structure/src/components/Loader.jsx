import React from "react";
import { Spinner } from "react-bootstrap";

const Loader = ({ text = "Loading..." }) => (
  <div className="d-flex flex-column align-items-center justify-content-center py-5">
    <Spinner animation="border" variant="primary" />
    <span className="mt-2 text-muted">{text}</span>
  </div>
);

export default Loader;
