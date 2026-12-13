# Public tools and Studio

All guests, free accounts, and paid accounts use the same public tool pages. Guests can run tools and see public likes and recorded runs. Signed-in users can like a tool once, remove the like, save favourites across browsers, and find their saved tools from Studio. Existing tool limits still apply.

Studio's value is the connected website workflow. Prompts inherit site context and playbook progress stays with the workspace. Tool recommendations in Studio and playbooks open the same public pages. The vault offers direct links to saved tools and the public catalogue.

## Counting use

A run is recorded when a visitor finishes an explicitly started operation on a public tool page. Loading the page, opening an embed, displaying prefabricated results, or generating an error contributes zero. The first tracked paths are Meta Title Generator, Keyword Clustering (AI or instant grouping), and URL/context analysis in Schema Markup Generator. The collected fields are tool ID and a random run ID. The database keeps the total and retains short-lived run receipts for retry deduplication. Cloudflare throttles submissions. Treat the totals as product usage indicators for the tracked flows, with coverage starting at deployment.

Saved and liked tools are account features. The same public aggregate counts are visible to visitors and owners. A counter appears for a tracked tool once its data source is available. Subsequent tools can add an explicit successful-result event where the semantics are clear. Live-editing utilities need a defined completion action such as a successful export.

## What to evaluate

Measure completed runs per tool and return visits to saved tools. Use those numbers to find tools people use repeatedly and workflows that may justify richer connected-site features. Keep ranking expectations separate from product engagement.

[Google Search guidance on page experience](https://developers.google.com/search/docs/appearance/page-experience)
