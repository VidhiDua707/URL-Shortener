import { Icon } from "./Icons";

const features = [
  { icon: "shuffle", title: "Instant shortening", text: "Turn any long URL into a clean, shareable link." },
  { icon: "chart", title: "Live analytics", text: "See every click and how your links perform." },
  { icon: "share", title: "Share anywhere", text: "Copy or share your links in a single tap." },
];

function AuthLayout({ children }) {
  return (
    <div className="auth-page">
      <section className="auth-left">
        <span className="blob blob-mint" />
        <span className="blob blob-cream" />

        <div className="brand auth-brand">
          SnapLink<span>.</span>
        </div>

        <div className="auth-copy">
          <h1>
            Create Your
            <br />
            <mark>Short</mark> Link
          </h1>
          <p>Smart links. Powerful analytics. Track every click in real time.</p>

          <div className="auth-features">
            {features.map((f) => (
              <div key={f.title}>
                <span className="stat-icon">
                  <Icon name={f.icon} size={20} />
                </span>
                <h3>{f.title}</h3>
                <p>{f.text}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      <section className="auth-right">{children}</section>
    </div>
  );
}

export default AuthLayout;