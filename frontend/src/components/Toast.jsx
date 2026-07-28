export default function Toast({ message, type, show }) {
  return (
    <div className={`toast toast-${type} ${show ? 'show' : ''}`}>
      {message}
    </div>
  );
}