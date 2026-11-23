
import CopyButton from "./CopyButton";
import { BACKEND_URL } from "../services/api";

function LinkTable({ urls, onDelete }) {
  if (!urls || urls.length === 0) {
    return <p className="no-links">No links found.</p>;
  }

  return (
    <div className="links-table-wrapper">
      <table className="links-table">
        <thead>
          <tr>
            <th>Original URL</th>
            <th>Short URL</th>
            <th>Created At</th>
            <th>Actions</th>
          </tr>
        </thead>

        <tbody>
          {urls.map((url) => {
            const shortUrl = `${BACKEND_URL}/${url.shortCode}`;

            return (
              <tr key={url._id}>
                <td>{url.originalUrl}</td>
                <td>
                  <a href={shortUrl} target="_blank" rel="noreferrer">
                    {shortUrl}
                  </a>
                </td>
                <td>
                  {new Date(url.createdAt).toLocaleDateString()}
                </td>
                <td>
                  <CopyButton text={shortUrl} />
                  <button
                    type="button"
                    onClick={() => onDelete(url._id)}
                    className="delete-link-btn"
                  >
                    Delete
                  </button>
                </td>
              </tr>
            );
          })}
        </tbody>
      </table>
    </div>
  );
}

export default LinkTable;
