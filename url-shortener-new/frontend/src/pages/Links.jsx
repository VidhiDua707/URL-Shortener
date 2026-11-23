
import { useEffect, useState } from "react";
import { getUrls, deleteUrl } from "../services/urlService";
import { BACKEND_URL } from "../services/api";
import CopyButton from "../components/CopyButton";
import "../styles/links.css";

function Links() {
  const [urls, setUrls] = useState([]);
  const [search, setSearch] = useState("");
  const [page, setPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const fetchUrls = async () => {
    try {
      setLoading(true);
      setError("");

      const response = await getUrls(page, 10, search);
      setUrls(response.data || []);
      setTotalPages(response.pagination?.totalPages || 1);
    } catch (err) {
      setError(err.message || "Failed to load links");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchUrls();
  }, [page, search]);

  const handleDelete = async (id) => {
    if (!window.confirm("Are you sure you want to delete this link?")) {
      return;
    }

    try {
      await deleteUrl(id);
      fetchUrls();
    } catch (err) {
      setError(err.message);
    }
  };

  return (
    <div className="links-page">
      <h2>My Links</h2>

      <input
        type="text"
        placeholder="Search your links..."
        value={search}
        onChange={(e) => {
          setSearch(e.target.value);
          setPage(1);
        }}
        className="links-search"
      />

      {loading && <p>Loading links...</p>}
      {error && <p className="links-error">{error}</p>}

      {!loading && !error && (
        <>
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
                {urls.length === 0 ? (
                  <tr>
                    <td colSpan="4">No links found</td>
                  </tr>
                ) : (
                  urls.map((url) => {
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
                            onClick={() => handleDelete(url._id)}
                            className="delete-link-btn"
                          >
                            Delete
                          </button>
                        </td>
                      </tr>
                    );
                  })
                )}
              </tbody>
            </table>
          </div>

          <div className="links-pagination">
            <button
              disabled={page <= 1}
              onClick={() => setPage(page - 1)}
            >
              Previous
            </button>

            <span>Page {page} of {totalPages}</span>

            <button
              disabled={page >= totalPages}
              onClick={() => setPage(page + 1)}
            >
              Next
            </button>
          </div>
        </>
      )}
    </div>
  );
}

export default Links;
