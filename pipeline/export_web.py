"""Export the CharBase SQLite database to compact JSON for the static web explorer."""
import json, sqlite3, shutil, datetime, math
import numpy as np, pandas as pd

DB = 'charbase/db/charbase.sqlite'
OUT = 'charbase-web/public/data/'
con = sqlite3.connect(DB)
q = lambda s: pd.read_sql(s, con)

def clean(v):
    if v is None: return None
    if isinstance(v, float):
        if math.isnan(v): return None
        return float(f'{v:.4g}') if abs(v) < 1e5 else round(v, 1)
    if isinstance(v, (np.integer,)): return int(v)
    if isinstance(v, (np.floating,)): return clean(float(v))
    if isinstance(v, (np.bool_,)): return bool(v)
    return v

def records(df):
    return [{k: clean(v) for k, v in r.items() if clean(v) is not None} for r in df.to_dict('records')]

def columnar(df):
    cols = list(df.columns)
    return {'columns': cols, 'rows': [[clean(v) for v in r] for r in df.itertuples(index=False, name=None)]}

obs = q('select * from observations')
obs = obs.drop(columns=['source_file'])      # keep provenance via source_table/row; file names in papers
papers = q('select * from papers')
summary = q('select * from summary_effects')
sub = q('select * from subgroup_effects')
studies = q('select * from primary_studies')
links = q('select * from study_links')
recs = q('select paper_id, study_key, study_ref, source, notes from study_records')

meta = {
    'built': datetime.date.today().isoformat(),
    'source_review': {'citation': 'Schmidt, H.-P., Kammann, C., Hagemann, N., et al. (2021). Biochar in agriculture – A systematic review of 26 global meta-analyses. GCB Bioenergy 13, 1708–1730.',
                      'doi': '10.1111/gcbb.12889'},
    'categories': records(q('select * from categories')),
    'outcomes': records(q('select * from outcomes')),
    'papers': records(papers),
    'counts': {'observations': len(obs), 'papers': len(papers), 'primary_studies': len(studies),
               'subgroup_effects': len(sub), 'summary_effects': len(summary),
               'sites': int(obs[['latitude', 'longitude']].dropna().drop_duplicates().shape[0]),
               'row_level_papers': int((papers.data_status == 'row_level').sum())},
}
json.dump(meta, open(OUT + 'meta.json', 'w'), separators=(',', ':'), ensure_ascii=False)
json.dump(columnar(obs), open(OUT + 'observations.json', 'w'), separators=(',', ':'), ensure_ascii=False)
json.dump({'summary': records(summary), 'subgroups': records(sub)}, open(OUT + 'effects.json', 'w'), separators=(',', ':'), ensure_ascii=False)
json.dump({'studies': records(studies), 'links': records(links), 'records': records(recs)},
          open(OUT + 'studies.json', 'w'), separators=(',', ':'), ensure_ascii=False)
shutil.copy(DB, 'charbase-web/public/downloads/charbase.sqlite')
shutil.copy('charbase/db/charbase_exports.zip', 'charbase-web/public/downloads/charbase_exports.zip')
shutil.copy('charbase/db/schema.md', 'charbase-web/public/downloads/schema.md')
import os
print({f: os.path.getsize(OUT + f) for f in os.listdir(OUT)})