export default function ErrorMessage({ message, onRetry }) {
  return (
    <div className="alert alert--error" role="alert">
      <span>{message || 'Something went wrong.'}</span>
      {onRetry && (
        <button type="button" className="btn btn--small btn--ghost" onClick={onRetry}>
          Try again
        </button>
      )}
    </div>
  );
}
