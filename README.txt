Files created for Looker Studio Community Visualization.

Files:
- manifest.json        (use this raw URL as the "manifest path" in Looker Studio)
- index.html           (main HTML; references index.js)
- index.js             (JavaScript extracted from your original HTML)

Next steps:
1. Create a public GitHub repo and upload these three files.
2. Get the raw URL for manifest.json, e.g.:
   https://raw.githubusercontent.com/<username>/<repo>/main/manifest.json
3. In Looker Studio: Add a chart -> Community visualizations and components -> Build your own
   Paste the manifest.json raw URL into the "manifest path" field.

Notes:
- The visualization uses window.dscc in the script. When testing in Looker Studio it should work as a Community Visualization.
- If you want, I can prepare a sample GitHub repo layout or help generate an icon.png and README for the repo.