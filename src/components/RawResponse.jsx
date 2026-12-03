/**
 * Collapsible view of the exact JSON returned by the API (handy to compare
 * against the Postman response).
 * Props: data (object)
 */
export default function RawResponse({ data }) {
  return (
    <details className="raw card card--glass">
      <summary>View raw API response</summary>
      <pre>{JSON.stringify(data, null, 2)}</pre>
    </details>
  );
}
