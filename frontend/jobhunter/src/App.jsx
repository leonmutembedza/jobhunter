import { useMemo, useState } from "react";
import {
  Building2,
  ChevronDown,
  ChevronUp,
  ExternalLink,
  ImageIcon,
  MapPin,
  Search,
} from "lucide-react";

function formatSalary(job) {
  const salary =
    job?.salary ??
    job?.compensation ??
    job?.pay ??
    job?.detected_extensions?.salary ??
    job?.detected_extensions?.compensation;

  if (!salary) return null;

  if (typeof salary === "string") return salary;
  if (Array.isArray(salary)) return salary.filter(Boolean).join(" - ");

  if (typeof salary === "object") {
    const min = salary.min ?? salary.minimum;
    const max = salary.max ?? salary.maximum;
    const currency = salary.currency || "";

    if (min && max) return `${currency}${min} - ${currency}${max}`;
    if (min) return `From ${currency}${min}`;
    if (max) return `Up to ${currency}${max}`;
  }

  return String(salary);
}

function getThumbnail(job) {
  return (
    job?.thumbnail ||
    job?.thumbnail_url ||
    job?.image ||
    job?.image_url ||
    job?.logo ||
    job?.logo_url ||
    job?.company_logo ||
    job?.company_logo_url ||
    job?.detected_extensions?.thumbnail ||
    job?.detected_extensions?.thumbnail_url ||
    null
  );
}

function JobCard({ job, isOpen, onToggle }) {
  const salary = formatSalary(job);
  const thumbnail = getThumbnail(job);

  return (
    <article className={`job-card ${isOpen ? "is-open" : ""}`}>
      <button className="job-card__summary" onClick={onToggle} type="button">
        <div className="job-card__media">
          {thumbnail ? (
            <img className="job-card__thumbnail" src={thumbnail} alt="" loading="lazy" />
          ) : (
            <div className="job-card__icon" aria-hidden="true">
              <ImageIcon size={18} />
            </div>
          )}
        </div>

        <div className="job-card__summary-main">
          <div className="job-card__title-row">
            <h2 className="job-card__title">{job.title || "Untitled role"}</h2>
            <span className="job-card__toggle">
              {isOpen ? <ChevronUp size={18} /> : <ChevronDown size={18} />}
            </span>
          </div>

          <div className="job-card__meta">
            <span className="job-card__meta-item">
              <MapPin size={15} />
              {job.location || "Location not listed"}
            </span>

            {salary && <span className="job-card__salary">{salary}</span>}
          </div>
        </div>
      </button>

      {isOpen && (
        <div className="job-card__details">
          {job.company_name && <p className="job-card__company">{job.company_name}</p>}

          {job.description && <p className="job-card__description">{job.description}</p>}

          <div className="job-card__actions">
            {job.source_link && (
              <a
                href={job.source_link}
                target="_blank"
                rel="noreferrer"
                className="job-card__link"
              >
                View source
                <ExternalLink size={16} />
              </a>
            )}

            {Array.isArray(job.apply_options) &&
              job.apply_options.slice(0, 4).map((site, index) =>
                site?.link ? (
                  <a
                    key={`${site.title || "apply"}-${index}`}
                    href={site.link}
                    target="_blank"
                    rel="noreferrer"
                    className="job-card__pill"
                  >
                    {site.title || "Apply"}
                  </a>
                ) : null,
              )}
          </div>
        </div>
      )}
    </article>
  );
}

export default function App() {
  const [job, setJob] = useState("");
  const [location, setLocation] = useState("");
  const [results, setResults] = useState([]);
  const [loading, setLoading] = useState(false);
  const [activeIndex, setActiveIndex] = useState(null);
  const [error, setError] = useState("");
  const [currentPage, setCurrentPage] = useState(1);
  const resultsPerPage = 10;
  const [totalResults, setTotalResults] = useState(0);

  const selectedCount = useMemo(() => totalResults || results.length, [results.length, totalResults]);
  const totalPages = Math.max(1, Math.ceil((totalResults || 0) / resultsPerPage));

  async function searchJobs() {
    setLoading(true);
    setError("");
    setActiveIndex(null);
    setCurrentPage(1);

    try {
      const res = await fetch("http://localhost:8000/search", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          Job: job,
          Location: location,
          Page: 1,
          ResultsPerPage: resultsPerPage,
        }),
      });

      const data = await res.json();
      setResults(Array.isArray(data["Job results"]) ? data["Job results"] : []);
      setTotalResults(Number(data["Total results"]) || 0);
    } catch (err) {
      setError("We couldn't load jobs right now. Please try again.");
      setResults([]);
      setTotalResults(0);
    } finally {
      setLoading(false);
    }
  }

  async function loadPage(page) {
    setLoading(true);
    setError("");
    setActiveIndex(null);

    try {
      const res = await fetch("http://localhost:8000/search", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          Job: job,
          Location: location,
          Page: page,
          ResultsPerPage: resultsPerPage,
        }),
      });

      const data = await res.json();
      setResults(Array.isArray(data["Job results"]) ? data["Job results"] : []);
      setTotalResults(Number(data["Total results"]) || totalResults);
      setCurrentPage(Number(data["Page"]) || page);
    } catch (err) {
      setError("We couldn't load jobs right now. Please try again.");
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="app-shell">
      <header className="hero">
        <p className="eyebrow">Job Search</p>
        <h1>Find roles faster</h1>
        <p className="hero__subtitle">Search jobs and scan the essentials at a glance.</p>

        <div className="search-bar">
          <label className="search-field">
            <Search size={18} />
            <input
              placeholder="Job title"
              value={job}
              onChange={(e) => setJob(e.target.value)}
            />
          </label>

          <label className="search-field">
            <MapPin size={18} />
            <input
              placeholder="Location"
              value={location}
              onChange={(e) => setLocation(e.target.value)}
            />
          </label>

          <button className="search-button" onClick={searchJobs} type="button" disabled={loading}>
            {loading ? "Searching..." : "Search"}
          </button>
        </div>
      </header>

      <main className="results">
        <div className="results__header">
          <p>{selectedCount} jobs found</p>
          {error && <p className="results__error">{error}</p>}
        </div>

        <div className="results__list">
          {results.map((jobItem, index) => {
            return (
              <JobCard
                key={jobItem.id ?? jobItem.source_link ?? index}
                job={jobItem}
                isOpen={activeIndex === index}
                onToggle={() => setActiveIndex(activeIndex === index ? null : index)}
              />
            );
          })}
        </div>

        {selectedCount > resultsPerPage && (
          <div className="pagination">
            <button
              type="button"
              className="pagination__button"
              onClick={() => loadPage(Math.max(1, currentPage - 1))}
              disabled={currentPage === 1}
            >
              Previous
            </button>

            <span className="pagination__status">
              Page {currentPage} of {totalPages}
            </span>

            <button
              type="button"
              className="pagination__button"
              onClick={() => loadPage(Math.min(totalPages, currentPage + 1))}
              disabled={currentPage === totalPages}
            >
              Next
            </button>
          </div>
        )}
      </main>
    </div>
  );
}
