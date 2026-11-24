import { useEffect, useState } from "react";
import { getUrls, deleteUrl } from "../services/urlService";
import LinkRow from "../components/LinkRow";
import { Icon } from "../components/Icons";

function Links() {
  const [urls, setUrls] = useState([]);
  const [search, setSearch] = useState("");
  const [page, setPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [reload, setReload] = useState(0);

  useEffect(() => {
    let ignore = false;
    setLoading(true);
    setError("");

    getUrls(page, 10, search)
      .then((response) => {
        if (ignore) return;
        setUrls(response.data || []);
        setTotalPages(response.pagination?.totalPages || 1);
      })
      .catch((err) => {
        if (!ignore) setError(err.message || "Failed to load links");
      })
      .finally(() => {
        if (!ignore) setLoading(false);
      });

    return () => {
      ignore = true;
    };
  }, [page, search, reload]);

  const handleDelete = async (id) => {
    if (!window.confirm("Are you sure you want to delete this link?")) return;
    try {
      await deleteUrl(id);
      setReload((r) => r + 1);
    } catch (err) {
      setError(err.message);
    }
  };

  return (
    <>
      <section className="hero hero-sm">
        <span className="blob blob-mint" />
        <div className="container">
          <h1 className="hero-title">
            My <mark>Links</mark>
          </h1>

          <div className="search-box">
            <Icon name="search" size={18} />
            <input
              type="text"
              placeholder="Search your links..."
              value={search}
              onChange={(e) => {
                setSearch(e.target.value);
                setPage(1);
              }}
            />
          </div>
        </div>
      </section>

      <section className="panel">
        <div className="container">
          {error && <p className="page-error">{error}</p>}

          {loading ? (
            <div className="empty">Loading links...</div>
          ) : urls.length === 0 ? (
            <div className="empty">No links found.</div>
          ) : (
            <div className="link-list">
              {urls.map((url) => (
                <LinkRow key={url._id} link={url} onDelete={handleDelete} />
              ))}
            </div>
          )}

          {totalPages > 1 && (
            <div className="pager">
              <button disabled={page <= 1} onClick={() => setPage(page - 1)}>
                Previous
              </button>
              <span>
                Page {page} of {totalPages}
              </span>
              <button disabled={page >= totalPages} onClick={() => setPage(page + 1)}>
                Next
              </button>
            </div>
          )}
        </div>
      </section>
    </>
  );
}

export default Links;