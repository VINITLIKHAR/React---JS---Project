import { useState } from "react";
import { useSelector } from "react-redux";          // NEW                                      // NEW
import { Link, NavLink, useNavigate } from "react-router-dom";           // CHANGED: useNavigate added
import { Container, Nav, NavDropdown, Navbar } from "react-bootstrap";
import { BsPersonCircle, BsSearch, BsShop } from "react-icons/bs";       // CHANGED: BsSearch added
import { useAuth } from "../contexts/AuthContext";

const Header = () => {
  const { user, isAuthenticated, logout } = useAuth();
  const navigate = useNavigate();                                        // NEW
  const [searchText, setSearchText] = useState("");
  const { items: categories } = useSelector((state) => state.categories);                     // NEW

  // NEW
  const handleSearch = (e) => {
    e.preventDefault();
    const term = searchText.trim();
    navigate(term ? `/products?search=${encodeURIComponent(term)}` : "/products");
  };

  return (
    <Navbar expand="lg" sticky="top" collapseOnSelect className="bg-white shadow-sm">
      <Container>
        <Navbar.Brand
          as={Link}
          to="/"
          className="fw-bold text-primary d-flex align-items-center gap-2"
        >
          <BsShop /> Ghanshyam Store
        </Navbar.Brand>

        <Navbar.Toggle aria-controls="main-navbar" />

        <Navbar.Collapse id="main-navbar">
          <Nav>
            <Nav.Link as={NavLink} to="/" end>
              Home
            </Nav.Link>
            <Nav.Link as={NavLink} to="/products">
              Products
            </Nav.Link>
            <NavDropdown title="Categories" id="categories-menu" className="categories-menu">
              {categories.map((category) => (
                <NavDropdown.Item
                  key={category.id}
                  as={Link}
                  to={`/products?category_id=${category.id}`}
                >
                  {category.name}
                </NavDropdown.Item>
              ))}
              {categories.length > 0 && <NavDropdown.Divider />}
              <NavDropdown.Item as={Link} to="/categories">
                All categories
              </NavDropdown.Item>
            </NavDropdown>
          </Nav>

          {/* NEW: search bar */}
          <form
            className="flex-grow-1 mx-lg-4 my-2 my-lg-0"
            role="search"
            onSubmit={handleSearch}
          >
            <div className="input-group">
              <input
                type="search"
                className="form-control"
                placeholder="Search products..."
                value={searchText}
                onChange={(e) => setSearchText(e.target.value)}
              />
              <button className="btn btn-primary" type="submit" aria-label="Search">
                <BsSearch />
              </button>
            </div>
          </form>

          <Nav className="align-items-lg-center gap-lg-2">
            {isAuthenticated ? (
              <NavDropdown
                id="user-menu"
                align="end"
                title={
                  <>
                    <BsPersonCircle className="me-1" />
                    {user?.name}
                  </>
                }
              >
                <NavDropdown.Item as={Link} to="/profile">
                  My Profile
                </NavDropdown.Item>
                <NavDropdown.Divider />
                <NavDropdown.Item onClick={logout}>Logout</NavDropdown.Item>
              </NavDropdown>
            ) : (
              <>
                <Nav.Link as={Link} to="/login">
                  Login
                </Nav.Link>
                <Link to="/register" className="btn btn-primary btn-sm">
                  Register
                </Link>
              </>
            )}
          </Nav>
        </Navbar.Collapse>
      </Container>
    </Navbar>
  );
};

export default Header;