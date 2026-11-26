// Coloured label for an issue status, e.g. "In Progress".
export default function StatusBadge({ status }) {
  const cssClass = 'badge badge-' + status.toLowerCase().replace(' ', '-');
  return <span className={cssClass}>{status}</span>;
}
