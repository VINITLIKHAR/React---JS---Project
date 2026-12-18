import React, { useState } from "react";
import { Container, Nav, Navbar } from "react-bootstrap";
import { NavLink } from "react-router-dom";
import { FaShoppingBag } from "react-icons/fa";

const Header = () => {
  // Mobile par link click karte hi menu band ho jaye isliye state
  const [expanded, setExpanded] = useState(false);
  const close = () => setExpanded(false);

  return (
    <Navbar bg="dark" variant="dark" expand="md" sticky="top" className="shadow-sm" expanded={expanded} onToggle={setExpanded}>
      <Container>
        <Navbar.Brand as={NavLink} to="/" className="fw-bold" onClick={close}>
          <FaShoppingBag className="me-2 mb-1 text-warning" />
          ShopEase
        </Navbar.Brand>
        <Navbar.Toggle aria-controls="main-nav" />
        <Navbar.Collapse id="main-nav">
          <Nav className="ms-auto">
            <Nav.Link as={NavLink} to="/" end onClick={close}>Home</Nav.Link>
            <Nav.Link as={NavLink} to="/products" onClick={close}>Products</Nav.Link>
            <Nav.Link as={NavLink} to="/posts" onClick={close}>Posts</Nav.Link>
            <Nav.Link as={NavLink} to="/todos" onClick={close}>Todos</Nav.Link>
          </Nav>
        </Navbar.Collapse>
      </Container>
    </Navbar>
  );
};

export default Header;
