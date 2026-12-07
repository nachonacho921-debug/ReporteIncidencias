export const Loading = ({ text = 'Cargando…' }) => <p className="loading" role="status">{text}</p>;
export const ErrorBox = ({ message, onRetry }) =>
  message ? (
    <div className="error" role="alert">
      {message}
      {onRetry && <button className="link" onClick={onRetry}>Reintentar</button>}
    </div>
  ) : null;
export const Empty = ({ children }) => <p className="empty">{children}</p>;
