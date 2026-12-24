# Offline Data Scripts (`/scripts/`)

Python is allowed **strictly** in this folder for one-off offline data cleaning and distributor CSV normalization before loading data into PostgreSQL / Supabase.

Do **not** add any Python web server or runtime API backend here.

## Usage

Normalize a distributor price list to JSON:
```powershell
python scripts/normalize_distributor_csv.py scripts/sample_distributor.csv --format json
```

Generate Postgres `INSERT` statements:
```powershell
python scripts/normalize_distributor_csv.py scripts/sample_distributor.csv --format sql
```

Expected CSV columns:
`brand,product_name,sae_viscosity,approvals,bottle_size_l,price_azn,seller_name,in_stock,is_verified,is_promoted`
