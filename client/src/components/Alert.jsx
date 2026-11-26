// Red error box; renders nothing when there's no message.
export default function Alert({ children }) {
  return children ? <div className="alert" role="alert">{children}</div> : null;
}
