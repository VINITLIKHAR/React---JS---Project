import { Button } from "react-bootstrap";

const ErrorMessage = ({ message, onRetry }) => {
  return (
    <div className="text-center py-5">
      <div style={{ fontSize: "4rem" }}>⚠️</div>
      <h4>Something went wrong</h4>
      <p className="text-muted">{message}</p>
      {onRetry && (
        <Button variant="primary" onClick={onRetry}>Try again</Button>
      )}
    </div>
  );
};

export default ErrorMessage;