export default function Dashboard() {
  return (
    <>
      <a className="skip" href="#main">Skip to dashboard</a>
      <aside className="rail">
        <a className="brand" href="/#overview" aria-label="Do It With AI Studio Admin overview">
          <span className="brand-mark" aria-hidden="true">D<span>.</span></span>
          <span><strong>Studio Admin</strong><small>Do It With AI</small></span>
        </a>
        <nav aria-label="Dashboard">
          <a href="/#overview" data-nav="overview"><span className="nav-icon overview-icon" aria-hidden="true"></span>Overview</a>
          <a href="/#accounts" data-nav="accounts"><span className="nav-icon accounts-icon" aria-hidden="true"></span>Accounts</a>
          <a href="/#tools" data-nav="tools"><span className="nav-icon tools-icon" aria-hidden="true"></span>Tools</a>
        </nav>
        <div className="rail-footer"><span className="owner-mark" aria-hidden="true">O</span><span><strong>Owner workspace</strong><small>Prototype</small></span></div>
      </aside>
      <div className="workspace">
        <header className="topbar">
          <span>Workspace <span className="breadcrumb-divider">/</span> <strong id="breadcrumb">Overview</strong></span>
          <span className="demo-label"><span aria-hidden="true"></span> <span id="dataset-label">Loading</span></span>
        </header>
        <main id="main" tabIndex={-1}>
          <header className="page-header">
            <div><h1 id="page-title">Overview</h1><p id="page-description">Account activity, connected sites, and tool usage.</p></div>
            <label className="range-control" htmlFor="days" id="range-control"><span>Date range</span>
              <select id="days" defaultValue="7">
                <option value="7">Last 7 days</option>
                <option value="14">Last 14 days</option>
                <option value="30">Last 30 days</option>
              </select>
            </label>
          </header>
          <p id="status" className="notice" role="status">Loading dashboard…</p>
          <section id="overview" className="view" aria-labelledby="page-title" hidden>
            <div id="metrics" className="metrics"></div>
            <div id="live-actions" hidden><button type="button" id="refresh-metrics" className="inline-link">Refresh counts</button></div>
            <div className="overview-grid summary-grid" id="live-usage" hidden>
              <section className="panel">
                <div className="panel-heading"><div><h2>Most-used public tools</h2><p>Top 10 by recorded runs · All time</p></div></div>
                <div id="live-tools"></div>
              </section>
              <section className="panel">
                <div className="panel-heading"><div><h2>Recorded Agency activity</h2><p>Last 30 days</p></div></div>
                <div id="live-agency"></div>
                <p className="panel-footnote">Job counts reflect the latest stored state of runs started during this period.</p>
              </section>
            </div>
            <div className="overview-grid summary-grid" id="live-billing" hidden>
              <section className="panel">
                <div className="panel-heading"><div><h2>Studio plan access</h2><p id="live-entitlements-note"></p></div></div>
                <div id="live-plans"></div>
                <p className="panel-footnote">Payment and renewal status are unavailable.</p>
              </section>
              <section className="panel">
                <div className="panel-heading"><div><h2>Studio API quota settings</h2><p>Standard mode</p></div></div>
                <div id="live-quotas"></div>
                <p className="panel-footnote">These limits apply to the Studio quota API. Preview testing and feature-specific limits can differ.</p>
              </section>
            </div>
            <div className="overview-grid" data-demo-only>
              <section className="panel activity">
                <div className="panel-heading"><div><h2>Account activity</h2><p id="range-summary"></p></div></div>
                <ul className="legend"><li><span className="swatch signins"></span>Sign-ins</li><li><span className="swatch signups"></span>New accounts</li></ul>
                <div id="chart" className="chart" aria-hidden="true"></div>
                <details className="chart-data"><summary>View daily counts</summary><div id="chart-data"></div></details>
              </section>
              <section className="panel plans">
                <div className="panel-heading"><div><h2>Account plans</h2><p>Current access by plan</p></div></div>
                <div id="plan-mix"></div>
                <p className="panel-footnote">Paid subscriptions and manual grants are counted separately.</p>
              </section>
            </div>
            <div className="overview-grid summary-grid" data-demo-only>
              <section className="panel">
                <div className="panel-heading"><div><h2>Recent signups</h2><p>Newest demo accounts</p></div><a className="inline-link" href="/#accounts">View accounts</a></div>
                <div id="recent-accounts"></div>
              </section>
              <section className="panel">
                <div className="panel-heading"><div><h2>Most-used tools</h2><p>Completed runs in this range</p></div><a className="inline-link" href="/#tools">View tools</a></div>
                <div id="top-tools"></div>
              </section>
            </div>
          </section>
          <section id="accounts" className="view" aria-labelledby="page-title" hidden>
            <div className="panel">
              <div className="toolbar" data-demo-only><label>Search accounts<input id="account-search" type="search" placeholder="Name, domain, or account ID" /></label>
                <label>Plan<select id="plan-filter"><option>All plans</option><option>Free</option><option>Pro Creator</option><option>Pro Plus</option></select></label>
              </div>
              <div id="account-list" aria-live="polite"></div>
            </div>
          </section>
          <section id="tools" className="view" aria-labelledby="page-title" hidden>
            <div className="panel">
              <div className="toolbar"><label>Search tools<input id="tool-search" type="search" placeholder="Name or category" /></label>
                <label>Sort by<select id="tool-sort"><option value="runs">Most runs</option><option value="likes">Most likes</option><option value="name">Tool name</option></select></label>
              </div>
              <div id="tool-list" aria-live="polite"></div>
            </div>
          </section>
          <section id="account-page" className="view account-page" aria-labelledby="page-title" hidden></section>
          <footer id="dataset-footer"></footer>
        </main>
      </div>
      <dialog id="account-detail" aria-labelledby="detail-title">
        <div className="dialog-head"><div><h2 id="detail-title"></h2><p id="detail-subtitle"></p></div><form method="dialog"><button aria-label="Close account details">Close</button></form></div>
        <dl id="detail-fields"></dl>
      </dialog>
    </>
  );
}
