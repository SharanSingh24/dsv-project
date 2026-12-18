"""Data quality audit for accidents_raw.csv (run: python audit.py). Needs pandas."""
import pandas as pd
df = pd.read_csv("../data/accidents_raw.csv")
alias = {"orissa": "Odisha"}
df["state"] = df["state"].str.strip().str.title()
df["state"] = df["state"].apply(lambda s: alias.get(s.lower(), s))
print("Rows:", len(df))
print("Missing values:\n", df.isna().sum())
print("Duplicate rows:", df.duplicated().sum())
print("Invalid (killed > accidents):\n", df[df.killed > df.accidents])
clean = df.drop_duplicates()
clean = clean[clean.killed <= clean.accidents].copy()
clean["severity_index"] = (clean.killed / clean.accidents * 100).round(1)
clean.to_csv("../data/accidents_clean.csv", index=False)
print(clean.sort_values("severity_index", ascending=False).head(10))
