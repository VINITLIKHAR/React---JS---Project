import { useState } from "react";
import { Link, NavLink, useNavigate } from "react-router-dom";
import { Navbar, Nav, Container, Badge, NavDropdown } from "react-bootstrap";
import { FiShoppingCart, FiUser } from "react-icons/fi";
import { useAuth } from "../contexts/AuthContext";
import { useCart } from "../contexts/CartContext";

// Small cart icon with a red count badge
const CartLink = ({ className = "", onNavigate }) => {
  const { count } = useCart();
  return (
    <Nav.Link
      as={Link}
      to="/cart"
      onClick={onNavigate}
      className={`position-relative cart-link-btn ${className}`}
      aria-label={count > 0 ? `Cart (${count} items)` : "Cart"}
    >
      <FiShoppingCart size={22} />
      {count > 0 && (
        <Badge pill bg="danger" className="cart-badge">{count}</Badge>
      )}
    </Nav.Link>
  );
};

const Header = () => {
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const [expanded, setExpanded] = useState(false);

  const closeMenu = () => setExpanded(false);

  return (
    <Navbar
      expand="lg"
      sticky="top"
      expanded={expanded}
      onToggle={setExpanded}
      onSelect={closeMenu}
      className="shop-navbar py-2"
    >
      <Container>
        <Navbar.Brand as={Link} to="/" onClick={closeMenu} className="brand-logo">
          Shop<span>zy</span>
        </Navbar.Brand>

        {/* Cart stays visible on mobile, outside the ☰ menu */}
        <div className="d-flex align-items-center ms-auto me-1 d-lg-none">
          <CartLink onNavigate={closeMenu} />
        </div>
        <Navbar.Toggle aria-controls="main-nav" aria-label="Toggle navigation" />

        <Navbar.Collapse id="main-nav">
          <Nav className="me-auto gap-lg-1">
            <Nav.Link as={NavLink} to="/" end onClick={closeMenu}>Home</Nav.Link>
            <Nav.Link as={NavLink} to="/products" onClick={closeMenu}>Products</Nav.Link>
            <Nav.Link as={NavLink} to="/categories" onClick={closeMenu}>Categories</Nav.Link>
          </Nav>

          <Nav className="align-items-lg-center mt-2 mt-lg-0">
            <CartLink className="d-none d-lg-inline-flex me-1" />

            {user ? (
              <NavDropdown
                align="end"
                title={<span><FiUser className="me-1" />{user.name.split(" ")[0]}</span>}
              >
                <NavDropdown.Item as={Link} to="/profile" onClick={closeMenu}>My Profile</NavDropdown.Item>
                <NavDropdown.Item as={Link} to="/orders" onClick={closeMenu}>My Orders</NavDropdown.Item>
                <NavDropdown.Divider />
                <NavDropdown.Item
                  onClick={() => {
                    closeMenu();
                    logout();
                    navigate("/");
                  }}
                >
                  Logout
                </NavDropdown.Item>
              </NavDropdown>
            ) : (
              <div className="d-flex gap-2 mt-2 mt-lg-0 ms-lg-2">
                <Link to="/login" onClick={closeMenu} className="btn btn-outline-primary btn-sm px-3 py-2 py-lg-1 flex-fill flex-lg-grow-0">
                  Login
                </Link>
                <Link to="/register" onClick={closeMenu} className="btn btn-primary btn-sm px-3 py-2 py-lg-1 flex-fill flex-lg-grow-0">
                  Sign up
                </Link>
              </div>
            )}
          </Nav>
        </Navbar.Collapse>
      </Container>
    </Navbar>
  );
};

export default Header;
