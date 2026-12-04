# CharBase data dictionary

Built from 26 meta-analyses (Schmidt et al. 2021, GCB Bioenergy, doi:10.1111/gcbb.12889). Files: `charbase.sqlite`, `parquet/<table>.parquet`, `csv/<table>.csv`. View `v_observations` joins observations with paper, outcome and category labels.

## Tables

| table | rows | description |
|---|---|---|
| categories | 9 | The 9 effect categories of Schmidt et al. (2021). |
| papers | 26 | The 26 meta-analyses with DOI, data_status (row_level | study_list_or_subgroups | summary_only) and counts. |
| outcomes | 30 | Controlled outcome vocabulary with category and direction note. |
| observations | 6,643 | One row = one biochar-vs-control comparison for one outcome (row-level data). |
| summary_effects | 68 | Schmidt 2021 Table 1: grand-mean effects per meta-analysis and parameter. |
| subgroup_effects | 498 | Moderator/subgroup effects reported in supplements (Ye 2020, Zhang 2019, Borchard 2019). |
| primary_studies | 665 | Deduplicated primary studies (surname_year key; key_ambiguous flags common-surname keys without DOI). |
| study_links | 1,099 | Which meta-analysis includes which primary study. |
| study_records | 982 | Study-level records from study lists (with any covariates the list gives). |

## observations columns

| column | type | description |
|---|---|---|
| obs_id | TEXT | Stable CharBase observation ID |
| paper_id | TEXT | Source meta-analysis (papers.paper_id) |
| category_id | TEXT | Schmidt 2021 category |
| outcome | TEXT | Controlled outcome code (outcomes.outcome) |
| outcome_raw | TEXT | Outcome as named in the source |
| study_key | TEXT | Primary-study key surname_year (see primary_studies.key_ambiguous) |
| study_ref | TEXT | Primary-study citation as given in the source |
| study_doi | TEXT | Primary-study DOI where the source reports it |
| effect | REAL | Effect size (see effect_metric); lnRR = ln(treatment/control) |
| effect_var | REAL | Sampling variance of effect (if reported or computable) |
| effect_metric | TEXT | lnRR for all row-level data |
| effect_pct | REAL | (exp(lnRR)-1)*100 |
| has_variance | INTEGER | effect_var present (usable for weighted meta-analysis) |
| mean_c | REAL | Control mean (source units) |
| sd_c | REAL | Control SD |
| n_c | REAL | Control replicates |
| mean_t | REAL | Biochar treatment mean |
| sd_t | REAL | Treatment SD |
| n_t | REAL | Treatment replicates |
| feedstock_raw | TEXT | Feedstock as reported |
| feedstock_class | TEXT | wood | crop_residue | manure | biosolids_sludge | other_waste |
| pyrolysis_temp_c | REAL | Highest treatment temperature, °C (ranges -> midpoint) |
| pyrolysis_temp_raw | TEXT | Temperature as reported |
| pyrolysis_tech | TEXT | slow_pyrolysis | fast_pyrolysis | gasification | htc | steam |
| pyrolysis_time_h | REAL | Residence time, h |
| biochar_ph | REAL | Biochar pH |
| biochar_c_pct | REAL | Biochar total C, % w/w |
| biochar_n_pct | REAL | Biochar total N, % w/w |
| biochar_cn | REAL | Biochar C/N mass ratio |
| biochar_hc | REAL | Biochar molar H/Corg |
| biochar_ash_pct | REAL | Ash, % w/w |
| biochar_ssa_m2g | REAL | Specific surface area (BET), m²/g |
| biochar_vm_pct | REAL | Volatile matter, % |
| biochar_cec | REAL | Biochar CEC (source units, mostly cmol/kg) |
| particle_size | TEXT | fine (<2 mm) | coarse |
| rate_t_ha | REAL | Application rate, t/ha |
| rate_pct_w | REAL | Application rate, % w/w of soil |
| experiment_type | TEXT | Design as reported |
| experiment_class | TEXT | field | pot | pot_or_column | incubation |
| duration_days | REAL | Experiment duration, days |
| crop | TEXT | Crop / plant functional type |
| fertilizer | TEXT | none | inorganic | organic | inorganic+organic | yes |
| n_input_kg_ha | REAL | Mineral N input, kg N/ha |
| land_use | TEXT | Land use as reported |
| soil_texture_raw | TEXT | Texture as reported |
| texture_class | TEXT | coarse | medium | fine (from name or sand/clay %) |
| sand_pct | REAL | Sand % |
| silt_pct | REAL | Silt % |
| clay_pct | REAL | Clay % |
| soil_ph | REAL | Soil pH (pre-amendment) |
| soc_g_kg | REAL | Soil organic C, g/kg |
| soil_tn_g_kg | REAL | Soil total N, g/kg |
| soil_cn | REAL | Soil C/N |
| soil_cec | REAL | Soil CEC |
| soil_bulk_density | REAL | Bulk density, g/cm³ |
| soil_type | TEXT | Soil taxonomy (WRB/USDA) as reported |
| soil_depth_cm | TEXT | Sampling depth |
| country | TEXT | Country |
| latitude | REAL | Decimal degrees |
| longitude | REAL | Decimal degrees |
| climate | TEXT | Climate as reported |
| climate_class | TEXT | tropical | subtropical | temperate | arid_semiarid (from text, else |lat|) |
| mat_c | REAL | Mean annual temperature, °C |
| map_mm | REAL | Mean annual precipitation, mm |
| source_file | TEXT | Supplement file |
| source_table | TEXT | Sheet / table in the file |
| source_row | REAL | Row in the source table |
| notes | TEXT | Free-text notes |

## papers columns

`category`, `paper_id`, `doi`, `title`, `journal`, `year`, `first_author`, `n_authors`, `license`, `publisher`, `links`, `categories`, `n_table1_rows`, `data_status`, `n_observations`, `n_primary_studies_linked`, `n_subgroup_effects`, `n_summary_effects`, `citation`

## primary_studies columns

`study_key`, `display_citation`, `doi`, `meta_analyses`, `n_meta_analyses`, `n_observations`, `year`, `key_ambiguous`

## subgroup_effects columns

`paper_id`, `source_table`, `table_caption`, `moderator`, `subgroup`, `n`, `effect`, `ci_low`, `ci_high`, `effect_metric`

## summary_effects columns

`paper_id`, `table1_category`, `authors`, `parameter`, `effect`, `ci95`, `effect_metric`, `n_comparisons`, `n_independent_studies`, `comment`

## Harmonisation rules

- Effect sizes: lnRR = ln(mean_t/mean_c); variance = sd_t²/(n_t·mean_t²) + sd_c²/(n_c·mean_c²) when not reported (Hedges et al. 1999). Borchard 2019 SE converted to SD via √n.
- Units: SOC/soil N reported in % converted to g/kg (×10); biochar C/N reported in g/kg converted to % (÷10). Ranges (e.g. "400-500") stored as midpoint; the raw string is kept in *_raw.
- CH4 (Ji 2018): uptake vs release classified by the sign of the flux; lnR of magnitudes as in the source.
- Plausibility guards set impossible values to NULL (0 triggered in this build).
- Primary-study keys are surname_year; 147 common-surname keys without DOI are flagged `key_ambiguous` and should not be treated as one study.
- Personal data: the e-mail column of Jeffery et al. 2017 is dropped and never published.
- Known source discrepancy: Peng 2018 data matrix contains ~10–15 % more rows per element than the n reported in the paper; all rows kept.