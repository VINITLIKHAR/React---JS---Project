const Footer = () => {
  return (
    <footer className="bg-dark text-light py-4 mt-5">
      <div className="container">
        <div className="d-flex flex-column flex-md-row justify-content-between align-items-center gap-2">
          <span className="fw-bold">Ghanshyam Murti Bhandar</span>
          <small>© {new Date().getFullYear()} Ghanshyam Murti Bhandar. All rights reserved.</small>
        </div>
      </div>
    </footer>
  );
};

export default Footer;