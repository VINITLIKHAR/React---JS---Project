import React from "react";
import { Container } from "react-bootstrap";

const Footer = () => {
  return (
    <footer className="bg-dark text-light-emphasis py-4 mt-5">
      <Container className="text-center small text-secondary">
        © {new Date().getFullYear()} ShopEase · Data from{" "}
        <a href="https://dummyjson.com" target="_blank" rel="noreferrer">
          DummyJSON
        </a>
      </Container>
    </footer>
  );
};

export default Footer;
