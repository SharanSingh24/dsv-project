# Data Quality Auditing and Visual Analysis of State-wise Road Accident Severity in India

Open `index.html` in any browser. No internet or install needed.

- `index.html`, `style.css`, `app.js`: the website (audit scorecard, issue log, charts, findings)
- `data/accidents_raw.csv`: sample data with seeded defects (duplicate, missing value, impossible value, name errors)
- `data/data.js`: the same CSV embedded for the page. Regenerate it after changing the CSV.
- `audit/audit.py`: pandas version of the audit

IMPORTANT: figures are rounded and partly illustrative. For submission, replace the CSV with official MoRTH
"Road Accidents in India" or data.gov.in numbers (columns: state,year,accidents,killed,injured), then re-embed:
`python3 -c "open('data/data.js','w').write('const RAW_CSV = `'+open('data/accidents_raw.csv').read()+'`;')"`
