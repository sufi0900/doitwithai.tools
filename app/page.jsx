export default function Dashboard() {
  return (
    <>
      <a className="skip" href="#main">Skip to dashboard</a>
      <aside className="rail">
        <a className="brand" href="/#overview" aria-label="Do It With AI Studio Admin overview">
          <span className="brand-mark" aria-hidden="true">D<span>.</span></span>
          <span><strong>Studio Admin</strong><small>Do It With AI</small></span>
        </a>
        <div className="rail-section-label">Workspace</div>
        <nav aria-label="Dashboard">
          <a href="/#overview" data-nav="overview"><span className="nav-icon overview-icon" aria-hidden="true"></span>Overview</a>
          <a href="/#api-llm" data-nav="api-llm"><span className="nav-icon api-icon" aria-hidden="true"></span>API &amp; LLM</a>
          <a href="/#ai-agents" data-nav="ai-agents"><span className="nav-icon ai-agents-icon" aria-hidden="true"></span>AI Agents</a>
          <a href="/#tools" data-nav="tools"><span className="nav-icon tools-icon" aria-hidden="true"></span>Public Tools</a>
          <a href="/#accounts" data-nav="accounts"><span className="nav-icon accounts-icon" aria-hidden="true"></span>Accounts</a>
          <a href="/#inbox" data-nav="inbox"><span className="nav-icon overview-icon" aria-hidden="true"></span>Inbox<span id="inbox-unread-badge" className="nav-badge" hidden>0</span></a>
          <a href="/#monetization" data-nav="monetization"><span className="nav-icon api-icon" aria-hidden="true"></span>Monetization &amp; Keys</a>
        </nav>
        <div className="rail-section-label">Founder &amp; Docs</div>
        <nav aria-label="Founder Documentation">
          <a href="/#founder-hub" data-nav="founder-hub"><span className="nav-icon overview-icon" aria-hidden="true"></span>Founder Hub</a>
        </nav>
        <div className="rail-footer">
          <span className="owner-mark" aria-hidden="true">SM</span>
          <span><strong>Owner Console</strong><small>Zero-Trust Access</small></span>
        </div>
      </aside>
      <div className="workspace">
        <header className="topbar">
          <div className="topbar-left">
            <span className="breadcrumb-root">Studio Admin</span>
            <span className="breadcrumb-divider">/</span>
            <strong id="breadcrumb">Overview</strong>
          </div>
          <div className="topbar-right">
            <button type="button" id="refresh-metrics" className="top-btn" hidden>Refresh</button>
            <button type="button" id="theme-toggle" className="top-btn theme-btn" aria-label="Switch color theme" title="Toggle Dark / Light mode">
              <span className="theme-dot" aria-hidden="true"></span>
              <span id="theme-label">Light mode</span>
            </button>
            <span className="demo-label"><span className="status-dot" aria-hidden="true"></span> <span id="dataset-label">Loading</span></span>
          </div>
        </header>
        <main id="main" tabIndex={-1}>
          <header className="page-header">
            <div>
              <h1 id="page-title">Overview</h1>
              <p id="page-description">Account activity, connected workspaces, content output, and API usage.</p>
            </div>
            <label className="range-control" htmlFor="days" id="range-control">
              <span>Date range</span>
              <select id="days" defaultValue="14">
                <option value="7">Last 7 days</option>
                <option value="14">Last 14 days</option>
                <option value="30">Last 30 days</option>
              </select>
            </label>
          </header>
          <p id="status" className="notice" role="status">Loading dashboard…</p>

          <section id="overview" className="view" aria-labelledby="page-title" hidden>
            <div id="metrics" className="metrics"></div>

            <div className="overview-grid" id="live-charts" hidden>
              <section className="panel activity">
                <div className="panel-heading">
                  <div>
                    <h2>Account growth &amp; sign-ins</h2>
                    <p id="live-range-summary">Daily activity in PKT</p>
                  </div>
                  <ul className="legend inline-legend">
                    <li><span className="swatch signins"></span>Sign-ins</li>
                    <li><span className="swatch signups"></span>New accounts</li>
                  </ul>
                </div>
                <div id="live-chart" className="chart" aria-hidden="true"></div>
                <details className="chart-data"><summary>View daily table</summary><div id="live-chart-data"></div></details>
              </section>
              <section className="panel plans">
                <div className="panel-heading">
                  <div>
                    <h2>Studio adoption</h2>
                    <p>Active workspaces &amp; generated content</p>
                  </div>
                </div>
                <div id="live-studio-totals"></div>
              </section>
            </div>

            <div className="overview-grid summary-grid" id="live-billing" hidden>
              <section className="panel">
                <div className="panel-heading"><div><h2>Studio plan distribution</h2><p id="live-entitlements-note"></p></div></div>
                <div id="live-plans"></div>
                <p className="panel-footnote">Effective plan access based on active entitlements. Payment status tracked separately.</p>
              </section>
              <section className="panel">
                <div className="panel-heading"><div><h2>Studio API quota settings</h2><p>Standard mode limits</p></div></div>
                <div id="live-quotas"></div>
                <p className="panel-footnote">Standard limits from Studio quota policy. Preview overrides and feature limits can differ.</p>
              </section>
            </div>

            <div className="overview-grid" data-demo-only>
              <section className="panel activity">
                <div className="panel-heading">
                  <div><h2>Account activity</h2><p id="range-summary"></p></div>
                  <ul className="legend inline-legend"><li><span className="swatch signins"></span>Sign-ins</li><li><span className="swatch signups"></span>New accounts</li></ul>
                </div>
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

          <section id="api-llm" className="view" aria-labelledby="page-title" hidden>
            <div id="api-llm-metrics" className="metrics metrics-live"></div>

            <nav className="workspace-tabs api-subtabs" aria-label="API &amp; LLM telemetry views">
              <button type="button" className="workspace-tab" data-api-tab="live" aria-current="location">Live Activity (60m)</button>
              <button type="button" className="workspace-tab" data-api-tab="breakdown">Pools &amp; Categories</button>
              <button type="button" className="workspace-tab" data-api-tab="models">Models &amp; Providers</button>
              <button type="button" className="workspace-tab" data-api-tab="quotas">Rate Limits &amp; Quotas</button>
              <button type="button" className="workspace-tab" data-api-tab="routes">HTTP Routes</button>
              <button type="button" className="workspace-tab" data-api-tab="agency">Agency Ledger</button>
            </nav>

            <div className="api-subpanel stacked-panels" data-api-panel="live">
              <section className="panel" id="api-live-llm-feed-panel">
                <div className="panel-heading">
                  <div>
                    <h2>Live LLM &amp; Model Activity Feed (Last 60 minutes)</h2>
                    <p id="api-live-llm-summary">Shows exact provider, model, prompt/completion tokens, and OK vs. Error status for recent calls</p>
                  </div>
                  <div className="panel-actions">
                    <button type="button" id="refresh-live-llm" className="top-btn">Refresh live calls</button>
                  </div>
                </div>
                <div id="api-live-llm-models-strip" className="live-models-strip"></div>
                <div className="toolbar telemetry-toolbar">
                  <label>
                    <span>Provider</span>
                    <select id="api-live-llm-provider" defaultValue="all">
                      <option value="all">All providers</option>
                      <option value="bedrock">AWS Bedrock (Nova)</option>
                      <option value="gemini">Google Gemini</option>
                      <option value="groq">Groq</option>
                      <option value="openrouter">OpenRouter</option>
                      <option value="other">Other</option>
                    </select>
                  </label>
                  <label>
                    <span>Status</span>
                    <select id="api-live-llm-status" defaultValue="all">
                      <option value="all">All calls</option>
                      <option value="ok">OK only</option>
                      <option value="error">Errors only</option>
                    </select>
                  </label>
                </div>
                <div id="api-live-llm-events"></div>
              </section>

              <section className="panel" id="api-llm-timeline-panel">
                <div className="panel-heading">
                  <div>
                    <h2>Minute-by-minute live activity (last 60 minutes)</h2>
                    <p id="api-llm-timeline-summary">Zero-cost on-demand Cloudflare Analytics Engine timeline · Click Refresh for instant updates</p>
                  </div>
                  <div className="panel-actions">
                    <button type="button" id="refresh-live-timeline" className="top-btn">Refresh live timeline</button>
                  </div>
                </div>
                <div id="api-llm-minute-chart" className="minute-strip"></div>
                <div id="api-llm-minute-table"></div>
              </section>
            </div>

            <div className="api-subpanel stacked-panels" data-api-panel="breakdown" hidden>
              <section className="panel">
                <div className="panel-heading">
                  <div>
                    <h2>Public Pool vs. Studio API &amp; LLM (30 days)</h2>
                    <p>Separates Public AI Agent &amp; Free Tools from Studio AI Agent &amp; Workbenches</p>
                  </div>
                </div>
                <div id="api-llm-scope"></div>
              </section>
              <section className="panel">
                <div className="panel-heading">
                  <div>
                    <h2>Global API, LLM &amp; Image usage by feature &amp; category (30 days)</h2>
                    <p>Per-feature Studio workbenches, AI Agents, Public Tools, Images &amp; System</p>
                  </div>
                </div>
                <div className="toolbar telemetry-toolbar">
                  <label>
                    <span>Pool</span>
                    <select id="api-category-pool" defaultValue="all">
                      <option value="all">All pools</option>
                      <option value="studio">Studio only</option>
                      <option value="public">Public Pool only</option>
                      <option value="system">System / Other</option>
                    </select>
                  </label>
                  <label>
                    <span>Sort by</span>
                    <select id="api-category-sort" defaultValue="most_tokens">
                      <option value="most_tokens">Most used (Tokens)</option>
                      <option value="most_ai">Most LLM &amp; Image calls</option>
                      <option value="most_http">Most HTTP requests</option>
                      <option value="highest_cost">Highest est. cost</option>
                      <option value="least_used">Least used</option>
                      <option value="latest_used">Latest used</option>
                    </select>
                  </label>
                  <label>
                    <span>Filter feature</span>
                    <input id="api-category-search" type="search" placeholder="Search feature or category…" />
                  </label>
                </div>
                <div id="api-llm-category"></div>
                <details id="api-llm-other-details" className="telemetry-other-details">
                  <summary>Inspect routes &amp; events inside &ldquo;Other / General&rdquo;</summary>
                  <div id="api-llm-other-breakdown"></div>
                </details>
              </section>
              <section className="panel">
                <div className="panel-heading">
                  <div>
                    <h2>Social Media &amp; Email usage by platform (30 days)</h2>
                    <p>Per-platform breakdown across LinkedIn, X, Instagram, YouTube, TikTok, Facebook, Pinterest, Threads, Reddit, Quora &amp; Email</p>
                  </div>
                </div>
                <div className="toolbar telemetry-toolbar">
                  <label>
                    <span>Sort by</span>
                    <select id="api-social-sort" defaultValue="most_tokens">
                      <option value="most_tokens">Most used (Tokens)</option>
                      <option value="most_ai">Most LLM calls</option>
                      <option value="most_http">Most HTTP requests</option>
                      <option value="highest_cost">Highest est. cost</option>
                      <option value="least_used">Least used</option>
                      <option value="latest_used">Latest used</option>
                    </select>
                  </label>
                </div>
                <div id="api-llm-social-platforms"></div>
              </section>
              <section className="panel">
                <div className="panel-heading">
                  <div>
                    <h2>Public Tools &amp; Public AI Agent usage by tool (30 days)</h2>
                    <p>Per-tool HTTP, LLM, Image, token &amp; cost attribution separated from Studio</p>
                  </div>
                </div>
                <div className="toolbar telemetry-toolbar">
                  <label>
                    <span>Category</span>
                    <select id="api-public-tool-group" defaultValue="all">
                      <option value="all">All tool categories</option>
                      <option value="ai-agent">Public AI Agents</option>
                      <option value="seo">SEO &amp; Technical</option>
                      <option value="content">Content &amp; Writing</option>
                      <option value="social">Social &amp; Video</option>
                      <option value="visual">Visual &amp; Infographics</option>
                      <option value="utility">Calculators &amp; Utilities</option>
                    </select>
                  </label>
                  <label>
                    <span>Sort by</span>
                    <select id="api-public-tool-sort" defaultValue="most_tokens">
                      <option value="most_tokens">Most used (Tokens)</option>
                      <option value="most_ai">Most LLM &amp; Image calls</option>
                      <option value="most_http">Most HTTP requests</option>
                      <option value="highest_cost">Highest est. cost</option>
                      <option value="least_used">Least used</option>
                      <option value="latest_used">Latest used</option>
                    </select>
                  </label>
                  <label>
                    <span>Search tool</span>
                    <input id="api-public-tool-search" type="search" placeholder="Search public tool slug or name…" />
                  </label>
                </div>
                <div id="api-llm-public-tools"></div>
              </section>
            </div>

            <div className="api-subpanel stacked-panels" data-api-panel="models" hidden>
              <section className="panel">
                <div className="panel-heading">
                  <div>
                    <h2>LLM &amp; Image AI by provider &amp; model (30 days)</h2>
                    <p>Shows OK vs. failed calls, prompt/completion tokens, cost, and last active timestamp</p>
                  </div>
                </div>
                <div className="toolbar telemetry-toolbar">
                  <label>
                    <span>Provider</span>
                    <select id="api-models-provider" defaultValue="all">
                      <option value="all">All providers</option>
                      <option value="bedrock">AWS Bedrock (Nova)</option>
                      <option value="gemini">Google Gemini</option>
                      <option value="groq">Groq</option>
                      <option value="openrouter">OpenRouter</option>
                      <option value="other">Other</option>
                    </select>
                  </label>
                  <label>
                    <span>Status</span>
                    <select id="api-models-status" defaultValue="all">
                      <option value="all">All models</option>
                      <option value="ok">Has OK calls</option>
                      <option value="error">Has errors</option>
                    </select>
                  </label>
                  <label>
                    <span>Sort by</span>
                    <select id="api-models-sort" defaultValue="latest_used">
                      <option value="latest_used">Most recently used</option>
                      <option value="most_tokens">Most used (Tokens)</option>
                      <option value="most_calls">Most used (Calls)</option>
                      <option value="most_errors">Most errors</option>
                      <option value="highest_cost">Highest est. cost</option>
                    </select>
                  </label>
                </div>
                <div id="api-llm-models"></div>
              </section>
            </div>

            <div className="api-subpanel stacked-panels" data-api-panel="quotas" hidden>
              <section className="panel" id="api-quota-monitor-panel">
                <div className="panel-heading">
                  <div>
                    <h2>Live API Quota &amp; Rate-Limit Monitor (RPM · TPM · Daily)</h2>
                    <p id="api-quota-reset-note">Tracks per-minute (60s) and daily (since midnight PT) requests &amp; tokens against your Free-tier ceilings</p>
                  </div>
                  <div className="panel-actions">
                    <button type="button" id="api-quota-edit-toggle" className="top-btn">Edit My Limits</button>
                    <button type="button" id="api-quota-refresh" className="top-btn">Refresh Quotas</button>
                  </div>
                </div>
                <div className="toolbar telemetry-toolbar">
                  <label>
                    <span>Provider</span>
                    <select id="api-quota-provider" defaultValue="all">
                      <option value="all">All providers</option>
                      <option value="bedrock">AWS Bedrock (Nova)</option>
                      <option value="gemini">Google Gemini</option>
                      <option value="groq">Groq</option>
                      <option value="openrouter">OpenRouter</option>
                      <option value="other">Other</option>
                    </select>
                  </label>
                  <label>
                    <span>Sort by</span>
                    <select id="api-quota-sort" defaultValue="default">
                      <option value="default">Default priority</option>
                      <option value="latest_used">Most recently used</option>
                      <option value="most_today">Most used today</option>
                      <option value="most_30d">Most used (30 days)</option>
                    </select>
                  </label>
                </div>
                <div id="api-quota-summary" className="quota-summary-grid"></div>
                <div id="api-quota-editor" className="quota-editor" hidden></div>
                <div id="api-quota-cards" className="quota-grid"></div>
                <div className="quota-footer-links">
                  <span>Verify official account limits:</span>
                  <a href="https://us-east-1.console.aws.amazon.com/bedrock/home?region=us-east-1" target="_blank" rel="noreferrer">AWS Bedrock Console ↗</a>
                  <a href="https://aistudio.google.com/rate-limit" target="_blank" rel="noreferrer">Google AI Studio Rate Limits ↗</a>
                  <a href="https://console.groq.com/settings/limits" target="_blank" rel="noreferrer">Groq Console Limits ↗</a>
                  <a href="https://openrouter.ai/settings/keys" target="_blank" rel="noreferrer">OpenRouter Keys ↗</a>
                </div>
              </section>
            </div>

            <div className="api-subpanel stacked-panels" data-api-panel="routes" hidden>
              <section className="panel">
                <div className="panel-heading">
                  <div>
                    <h2>Top tracked HTTP &amp; API routes (30 days)</h2>
                    <p>Tracks /api/* and /studio/* routes (static assets &amp; bots excluded)</p>
                  </div>
                </div>
                <div id="api-llm-routes"></div>
              </section>
            </div>

            <div className="api-subpanel stacked-panels" data-api-panel="agency" hidden>
              <section className="panel">
                <div className="panel-heading">
                  <div>
                    <h2>Recorded Agency job activity</h2>
                    <p>Rolling 30 days · Latest stored job state</p>
                  </div>
                </div>
                <div id="api-llm-agency"></div>
              </section>
            </div>
          </section>

          <section id="ai-agents" className="view" aria-labelledby="page-title" hidden>
            <div id="ai-agents-metrics" className="metrics metrics-live"></div>

            <nav className="workspace-tabs api-subtabs" aria-label="AI Agent streams">
              <button type="button" className="workspace-tab" data-eval-agent="all" aria-current="location">All Agents</button>
              <button type="button" className="workspace-tab" data-eval-agent="public_ai">Public AI Agent</button>
              <button type="button" className="workspace-tab" data-eval-agent="studio_ai">Studio AI Agent</button>
              <button type="button" className="workspace-tab" data-eval-agent="article_ai">Article AI Agent</button>
            </nav>

            <section className="panel">
              <div className="panel-heading">
                <div>
                  <h2 id="ai-agents-table-title">AI Chat Evaluation &amp; Mistake Log (30-day retention)</h2>
                  <p id="ai-agents-table-subtitle">PII-scrubbed excerpts · Automatic Watchdog flags · Click any row to inspect &amp; triage</p>
                </div>
                <div className="panel-actions">
                  <button type="button" id="refresh-ai-evals" className="top-btn">Refresh logs</button>
                </div>
              </div>
              <div className="eval-filter-bar" role="group" aria-label="Filter evaluation logs">
                <button type="button" className="eval-pill active" data-eval-filter="all">All</button>
                <button type="button" className="eval-pill" data-eval-filter="flagged">Watchdog Flagged</button>
                <button type="button" className="eval-pill" data-eval-filter="thumbs_down">Thumbs Down</button>
                <button type="button" className="eval-pill" data-eval-filter="errors">Errors</button>
                <button type="button" className="eval-pill" data-eval-filter="mistakes">Confirmed Mistakes</button>
                <button type="button" className="eval-pill" data-eval-filter="unreviewed">Unreviewed</button>
                <button type="button" className="eval-pill" data-eval-filter="fixed">Fixed</button>
              </div>
              <div id="ai-agents-list" aria-live="polite"></div>
              <div id="ai-agents-pager"></div>
            </section>
          </section>

          <section id="accounts" className="view" aria-labelledby="page-title" hidden>
            <div className="panel">
              <div className="toolbar" id="live-accounts-toolbar" hidden>
                <label>
                  <span>Search accounts</span>
                  <input id="live-account-search" type="search" placeholder="Search by name, email, or account ID…" />
                </label>
                <label>
                  <span>Sort by</span>
                  <select id="live-account-sort" defaultValue="last_signed_in">
                    <option value="last_signed_in">Last sign-in</option>
                    <option value="most_active">Most active</option>
                    <option value="newest">Newest signups</option>
                  </select>
                </label>
              </div>
              <div className="toolbar" data-demo-only>
                <label><span>Search accounts</span><input id="account-search" type="search" placeholder="Name, domain, or account ID" /></label>
                <label><span>Plan</span><select id="plan-filter"><option>All plans</option><option>Free</option><option>Pro Creator</option><option>Pro Plus</option></select></label>
              </div>
              <div id="account-list" aria-live="polite"></div>
            </div>
          </section>

          <section id="tools" className="view" aria-labelledby="page-title" hidden>
            <div id="live-tools-view" hidden>
              <div id="live-tools-metrics" className="metrics metrics-live"></div>
              <div className="stacked-panels">
                <section className="panel">
                  <div className="panel-heading">
                    <div>
                      <h2>Most-used public tools</h2>
                      <p>Top recorded completions with live URLs &amp; last-used timestamps · All time</p>
                    </div>
                  </div>
                  <div className="toolbar telemetry-toolbar">
                    <label>
                      <span>Sort by</span>
                      <select id="live-recorded-tools-sort" defaultValue="runs">
                        <option value="runs">Most runs</option>
                        <option value="latest">Latest used</option>
                        <option value="name">Tool name</option>
                      </select>
                    </label>
                    <label>
                      <span>Search tool</span>
                      <input id="live-recorded-tools-search" type="search" placeholder="Search tool name or slug…" />
                    </label>
                  </div>
                  <div id="live-tools"></div>
                </section>
                <section className="panel">
                  <div className="panel-heading">
                    <div>
                      <h2>Live Public Tool Activity Feed (Human vs. Bot &amp; Source Monitor)</h2>
                      <p>Latest 40 recorded public tool runs — exact time, clickable URL, signed-in user or guest, country, traffic source &amp; bot check</p>
                    </div>
                  </div>
                  <div id="live-recent-tool-runs"></div>
                </section>
                <section className="panel">
                  <div className="panel-heading">
                    <div>
                      <h2>Public Pool API &amp; AI breakdown (30 days)</h2>
                      <p>Public AI Agent Chat &amp; Free Tools telemetry</p>
                    </div>
                  </div>
                  <div id="live-public-telemetry"></div>
                </section>
                <section className="panel">
                  <div className="panel-heading">
                    <div>
                      <h2>Per-tool Public API &amp; LLM usage (30 days)</h2>
                      <p>Exact tokens, LLM calls, HTTP requests &amp; last used per public tool</p>
                    </div>
                  </div>
                  <div className="toolbar telemetry-toolbar">
                    <label>
                      <span>Sort by</span>
                      <select id="live-public-tool-sort" defaultValue="most_tokens">
                        <option value="most_tokens">Most used (Tokens)</option>
                        <option value="most_ai">Most LLM &amp; Image calls</option>
                        <option value="most_http">Most HTTP requests</option>
                        <option value="highest_cost">Highest est. cost</option>
                        <option value="least_used">Least used</option>
                        <option value="latest_used">Latest used</option>
                      </select>
                    </label>
                    <label>
                      <span>Search tool</span>
                      <input id="live-public-tool-search" type="search" placeholder="Search public tool…" />
                    </label>
                  </div>
                  <div id="live-public-tools-telemetry"></div>
                </section>
              </div>
            </div>
            <div className="panel" data-demo-only>
              <div className="toolbar">
                <label><span>Search tools</span><input id="tool-search" type="search" placeholder="Name or category" /></label>
                <label><span>Sort by</span><select id="tool-sort"><option value="runs">Most runs</option><option value="likes">Most likes</option><option value="name">Tool name</option></select></label>
              </div>
              <div id="tool-list" aria-live="polite"></div>
            </div>
          </section>

          <section id="monetization" className="view" aria-labelledby="page-title" hidden>
            <p id="monetization-migration-notice" className="notice" hidden>
              Apply <code>20261212050000_studio_admin_monetization_control_v1.sql</code> in Supabase to enable live plan overrides and AI key pool management.
            </p>
            <div id="monetization-kpis" className="metrics metrics-live"></div>

            <section className="panel monetization-users-panel">
              <div className="panel-heading">
                <div>
                  <h2>Signed-In Users &amp; Plan Manager</h2>
                  <p>View every signed-in account, verify Creem vs. Admin source badges, upgrade plans, or revoke abusive accounts to Free (sends an instant in-Studio notification)</p>
                </div>
                <div className="panel-actions">
                  <button type="button" id="refresh-monetization" className="top-btn">Refresh</button>
                </div>
              </div>
              <div className="monetization-toolbar">
                <input
                  id="monetization-user-search"
                  type="search"
                  placeholder="Search signed-in users by email or name..."
                  aria-label="Search signed-in users by email or name"
                />
                <select id="monetization-plan-filter" aria-label="Filter users by plan" defaultValue="all">
                  <option value="all">All Plans</option>
                  <option value="free">Free</option>
                  <option value="starter">Starter</option>
                  <option value="pro">Pro</option>
                  <option value="agency">Agency</option>
                  <option value="unlimited">Unlimited</option>
                </select>
              </div>
              <p id="monetization-users-status" className="monetization-status" role="status"></p>
              <div id="monetization-users-list"></div>
              <div id="monetization-users-pager" className="monetization-pagination"></div>
            </section>

            <section className="panel monetization-billing-panel">
              <div className="panel-heading">
                <div>
                  <h2>Payment Analytics &amp; Plan-Change History</h2>
                  <p>Live Creem checkouts, upgrades, discount codes, renewals, cancellations, and Admin Studio overrides with exact timestamps</p>
                </div>
                <div className="panel-actions">
                  <select id="monetization-events-filter" aria-label="Filter billing history" defaultValue="all">
                    <option value="all">All Events</option>
                    <option value="creem">Creem Payments Only</option>
                    <option value="admin_override">Admin Overrides Only</option>
                  </select>
                </div>
              </div>
              <div id="monetization-billing-events"></div>
            </section>

            <div className="monetization-grid">
              <section id="monetization-quota-panel" className="panel">
                <div className="panel-heading">
                  <div>
                    <h2>Selected User Quota &amp; Bonus Credits</h2>
                    <p>Inspect live monthly usage, reset counters, or grant bonus articles and visuals</p>
                  </div>
                </div>
                <div className="monetization-form">
                  <div id="monetization-selected-user" className="monetization-selected-banner">
                    <span className="muted">Click <strong>Bonus</strong> on any signed-in user above to inspect monthly usage or grant bonus credits.</span>
                  </div>
                  <div id="monetization-user-summary"></div>
                  <div className="tier-btn-row">
                    <button type="button" id="monetization-inspect-user" className="top-btn">Inspect Live Snapshot</button>
                    <button type="button" id="monetization-reset-quota" className="top-btn">Reset Monthly Counters</button>
                  </div>
                  <div>
                    <small>Switch Selected User Plan:</small>
                    <div id="monetization-tier-buttons" className="tier-btn-row"></div>
                  </div>
                  <div className="monetization-form-row">
                    <label>
                      <span>Bonus Articles</span>
                      <input id="monetization-bonus-articles" type="number" min="0" max="500" defaultValue="5" />
                    </label>
                    <label>
                      <span>Bonus Visuals</span>
                      <input id="monetization-bonus-visuals" type="number" min="0" max="1500" defaultValue="15" />
                    </label>
                  </div>
                  <label>
                    <span>Admin Note (optional)</span>
                    <input id="monetization-admin-note" type="text" placeholder="Founder testing / VIP grant" />
                  </label>
                  <div>
                    <button type="button" id="monetization-grant-bonus" className="tier-btn">Grant Bonus Credits</button>
                  </div>
                  <details className="monetization-advanced-uuid">
                    <summary>Advanced: Manual User UUID lookup</summary>
                    <label>
                      <span>User UUID</span>
                      <input id="monetization-user-id" type="text" placeholder="00000000-0000-0000-0000-000000000000" />
                    </label>
                  </details>
                  <p id="monetization-plan-status" className="monetization-status" role="status"></p>
                </div>
              </section>

              <section className="panel">
                <div className="panel-heading">
                  <div>
                    <h2>Add Encrypted AI Key to Pool</h2>
                    <p>Encrypted with AES-256-GCM before storage; separates Free vs. Paid traffic lanes</p>
                  </div>
                </div>
                <form id="monetization-add-key-form" className="monetization-form">
                  <div className="monetization-form-row">
                    <label>
                      <span>Provider</span>
                      <select name="provider" defaultValue="gemini">
                        <option value="gemini">Google Gemini</option>
                        <option value="openai">OpenAI</option>
                        <option value="bedrock">AWS Bedrock</option>
                        <option value="anthropic">Anthropic</option>
                        <option value="openrouter">OpenRouter</option>
                        <option value="cloudflare">Cloudflare</option>
                        <option value="fal">Fal</option>
                        <option value="other">Other</option>
                      </select>
                    </label>
                    <label>
                      <span>Traffic Lane</span>
                      <select name="lane" defaultValue="paid_lane">
                        <option value="paid_lane">Paid Lane (Starter/Pro/Agency)</option>
                        <option value="free_lane">Free Lane (Free Tier)</option>
                        <option value="fallback">Fallback Lane</option>
                      </select>
                    </label>
                  </div>
                  <div className="monetization-form-row">
                    <label>
                      <span>Key Label</span>
                      <input name="label" type="text" required placeholder="Gemini Paid Pool #1" />
                    </label>
                    <label>
                      <span>Priority (lower = first)</span>
                      <input name="priority" type="number" min="1" max="1000" defaultValue="10" />
                    </label>
                  </div>
                  <label>
                    <span>Provider API Key (encrypted immediately, never displayed again)</span>
                    <input name="apiKey" type="password" required placeholder="AIza... / sk-..." />
                  </label>
                  <label>
                    <span>Model Override (optional)</span>
                    <input name="modelOverride" type="text" placeholder="gemini-2.5-flash" />
                  </label>
                  <div>
                    <button type="submit" className="tier-btn tier-pro">Encrypt &amp; Save Key</button>
                  </div>
                  <p id="monetization-key-status" className="monetization-status" role="status"></p>
                </form>
              </section>
            </div>

            <div className="monetization-grid">
              <section className="panel">
                <div className="panel-heading">
                  <div>
                    <h2>Pooled AI Key Vault</h2>
                    <p>Active, paused, and rate-limited keys across Free, Paid, and Fallback lanes</p>
                  </div>
                </div>
                <div id="monetization-ai-keys"></div>
              </section>
              <section className="panel">
                <div className="panel-heading">
                  <div>
                    <h2>Anti-Domain-Recycling Watchlist</h2>
                    <p>Normalized root domains consuming Free-tier monthly allowances</p>
                  </div>
                </div>
                <div id="monetization-domain-watch"></div>
              </section>
            </div>
          </section>

          <section id="inbox" className="view" aria-labelledby="page-title" hidden>
            <div id="contact-inbox-root"></div>
          </section>

          <section id="founder-hub" className="view" aria-labelledby="page-title" hidden>
            <div id="founder-hub-root"></div>
          </section>

          <section id="account-page" className="view account-page" aria-labelledby="page-title" hidden></section>
          <footer id="dataset-footer"></footer>
        </main>
      </div>
      <dialog id="account-detail" aria-labelledby="detail-title">
        <div className="dialog-head"><div><h2 id="detail-title"></h2><p id="detail-subtitle"></p></div><form method="dialog"><button aria-label="Close account details">Close</button></form></div>
        <dl id="detail-fields"></dl>
      </dialog>
      <dialog id="eval-detail" className="eval-dialog" aria-labelledby="eval-detail-title">
        <div className="dialog-head">
          <div>
            <h2 id="eval-detail-title">AI Chat Turn</h2>
            <p id="eval-detail-subtitle"></p>
          </div>
          <form method="dialog"><button aria-label="Close chat inspection">Close</button></form>
        </div>
        <div id="eval-detail-body" className="eval-detail-body"></div>
      </dialog>
      <dialog id="plan-change-dialog" className="plan-dialog" aria-labelledby="plan-dialog-title">
        <div className="dialog-head">
          <div>
            <h2 id="plan-dialog-title">Change User Plan</h2>
            <p id="plan-dialog-subtitle">Review the account details and confirm the new subscription tier.</p>
          </div>
          <form method="dialog">
            <button type="submit" aria-label="Close plan change dialog">Close</button>
          </form>
        </div>
        <form id="plan-change-form" className="plan-dialog-body">
          <div id="plan-dialog-user" className="plan-dialog-user"></div>
          <label className="plan-dialog-field">
            <span>New Plan Tier</span>
            <select id="plan-dialog-tier" name="planTier" required>
              <option value="free">Free ($0/mo)</option>
              <option value="starter">Starter ($9/mo)</option>
              <option value="pro">Pro ($19/mo)</option>
              <option value="agency">Agency ($49/mo)</option>
              <option value="unlimited">Unlimited (Admin Override)</option>
            </select>
          </label>
          <label className="plan-dialog-field">
            <span>Admin Note (optional)</span>
            <input id="plan-dialog-note" name="note" type="text" placeholder="e.g. Upgraded via support / VIP testing account" />
          </label>
          <label className="plan-dialog-checkbox">
            <input id="plan-dialog-reset" name="resetMonthly" type="checkbox" />
            <span>Also reset monthly usage counters to 0</span>
          </label>
          <label className="plan-dialog-checkbox" id="plan-dialog-cancel-creem-wrap" hidden>
            <input id="plan-dialog-cancel-creem" name="cancelCreemSub" type="checkbox" />
            <span>Also cancel user&apos;s active Creem subscription immediately (prevents auto-renewal billing)</span>
          </label>
          <p id="plan-dialog-status" className="monetization-status" role="status"></p>
          <div className="plan-dialog-actions">
            <button type="button" id="plan-dialog-cancel" className="tier-btn">Cancel</button>
            <button type="submit" id="plan-dialog-confirm" className="tier-btn tier-pro">Confirm Plan Change</button>
          </div>
        </form>
      </dialog>
      <dialog id="delete-user-dialog" className="plan-dialog" aria-labelledby="delete-user-dialog-title">
        <div className="dialog-head">
          <div>
            <h2 id="delete-user-dialog-title">Delete User &amp; Reset All Data</h2>
            <p id="delete-user-dialog-subtitle">Permanently removes this user&apos;s Auth account and all Studio/Writer/Tool records so the same Google account can sign in fresh as a brand-new Free user.</p>
          </div>
          <form method="dialog">
            <button type="submit" aria-label="Close delete user dialog">Close</button>
          </form>
        </div>
        <form id="delete-user-form" className="plan-dialog-body">
          <div id="delete-user-summary" className="plan-dialog-user"></div>
          <label className="plan-dialog-checkbox">
            <input id="delete-user-clear-domain" name="clearDomainUsage" type="checkbox" defaultChecked />
            <span>Also reset shared Free-tier domain counters for this user&apos;s connected website(s) (great for re-testing Free quotas)</span>
          </label>
          <label className="plan-dialog-checkbox" id="delete-user-cancel-creem-wrap" hidden>
            <input id="delete-user-cancel-creem" name="cancelCreemSub" type="checkbox" />
            <span>Also cancel this user&apos;s active Creem subscription immediately</span>
          </label>
          <label className="plan-dialog-field">
            <span>Type <strong>DELETE</strong> to permanently confirm</span>
            <input id="delete-user-confirm-input" name="confirm" type="text" required autoComplete="off" placeholder="DELETE" />
          </label>
          <p id="delete-user-status" className="monetization-status" role="status"></p>
          <div className="plan-dialog-actions">
            <button type="button" id="delete-user-cancel" className="tier-btn">Cancel</button>
            <button type="submit" id="delete-user-confirm-btn" className="tier-btn tier-btn-danger">Permanently Delete User</button>
          </div>
        </form>
      </dialog>
    </>
  );
}
