# Economic Census API Coverage

Official catalog snapshots cover 2002, 2007, 2012, 2017, 2022.
174/174 selected callable GET datasets are implemented (100%).

## Provenance

- 2002: [official catalog](https://api.census.gov/data/2002.json); committed snapshot: `inventory/sources/census-2002.json`
- 2007: [official catalog](https://api.census.gov/data/2007.json); committed snapshot: `inventory/sources/census-2007.json`
- 2012: [official catalog](https://api.census.gov/data/2012.json); committed snapshot: `inventory/sources/census-2012.json`
- 2017: [official catalog](https://api.census.gov/data/2017.json); committed snapshot: `inventory/sources/census-2017.json`
- 2022: [official catalog](https://api.census.gov/data/2022.json); committed snapshot: `inventory/sources/census-2022.json`

Dataset fields, predicates, and responses are not inferred here; each query is validated against the selected official dataset metadata at runtime.

## Tool Mapping

| Year | Dataset | Method / path | MCP tool | Status |
| --- | --- | --- | --- | --- |
| 2002 | ewks | `GET /2002/ewks` | `census_2002_ewks_query` | implemented |
| 2007 | ewks | `GET /2007/ewks` | `census_2007_ewks_query` | implemented |
| 2012 | ecn/islandareas | `GET /2012/ecn/islandareas` | `census_2012_ecn_islandareas_query` | implemented |
| 2012 | ecn/islandareas/comp | `GET /2012/ecn/islandareas/comp` | `census_2012_ecn_islandareas_comp_query` | implemented |
| 2012 | ecn/islandareas/ind | `GET /2012/ecn/islandareas/ind` | `census_2012_ecn_islandareas_ind_query` | implemented |
| 2012 | ecn/islandareas/lines | `GET /2012/ecn/islandareas/lines` | `census_2012_ecn_islandareas_lines_query` | implemented |
| 2012 | ecnadmben | `GET /2012/ecnadmben` | `census_2012_ecnadmben_query` | implemented |
| 2012 | ecnbasic | `GET /2012/ecnbasic` | `census_2012_ecnbasic_query` | implemented |
| 2012 | ecnbranddeal | `GET /2012/ecnbranddeal` | `census_2012_ecnbranddeal_query` | implemented |
| 2012 | ecnbridge1 | `GET /2012/ecnbridge1` | `census_2012_ecnbridge1_query` | implemented |
| 2012 | ecnbridge2 | `GET /2012/ecnbridge2` | `census_2012_ecnbridge2_query` | implemented |
| 2012 | ecnbrordeal | `GET /2012/ecnbrordeal` | `census_2012_ecnbrordeal_query` | implemented |
| 2012 | ecncashadv | `GET /2012/ecncashadv` | `census_2012_ecncashadv_query` | implemented |
| 2012 | ecnccard | `GET /2012/ecnccard` | `census_2012_ecnccard_query` | implemented |
| 2012 | ecnclcust | `GET /2012/ecnclcust` | `census_2012_ecnclcust_query` | implemented |
| 2012 | ecncomm | `GET /2012/ecncomm` | `census_2012_ecncomm_query` | implemented |
| 2012 | ecncomp | `GET /2012/ecncomp` | `census_2012_ecncomp_query` | implemented |
| 2012 | ecnconact | `GET /2012/ecnconact` | `census_2012_ecnconact_query` | implemented |
| 2012 | ecnconcess | `GET /2012/ecnconcess` | `census_2012_ecnconcess_query` | implemented |
| 2012 | ecncrfin | `GET /2012/ecncrfin` | `census_2012_ecncrfin_query` | implemented |
| 2012 | ecndissmed | `GET /2012/ecndissmed` | `census_2012_ecndissmed_query` | implemented |
| 2012 | ecnempfunc | `GET /2012/ecnempfunc` | `census_2012_ecnempfunc_query` | implemented |
| 2012 | ecnentsup | `GET /2012/ecnentsup` | `census_2012_ecnentsup_query` | implemented |
| 2012 | ecneoyinv | `GET /2012/ecneoyinv` | `census_2012_ecneoyinv_query` | implemented |
| 2012 | ecneoyinvwh | `GET /2012/ecneoyinvwh` | `census_2012_ecneoyinvwh_query` | implemented |
| 2012 | ecnequip | `GET /2012/ecnequip` | `census_2012_ecnequip_query` | implemented |
| 2012 | ecnexpnrg | `GET /2012/ecnexpnrg` | `census_2012_ecnexpnrg_query` | implemented |
| 2012 | ecnexpsvc | `GET /2012/ecnexpsvc` | `census_2012_ecnexpsvc_query` | implemented |
| 2012 | ecnflspace | `GET /2012/ecnflspace` | `census_2012_ecnflspace_query` | implemented |
| 2012 | ecnfoodsvc | `GET /2012/ecnfoodsvc` | `census_2012_ecnfoodsvc_query` | implemented |
| 2012 | ecnfran | `GET /2012/ecnfran` | `census_2012_ecnfran_query` | implemented |
| 2012 | ecngrant | `GET /2012/ecngrant` | `census_2012_ecngrant_query` | implemented |
| 2012 | ecnguest | `GET /2012/ecnguest` | `census_2012_ecnguest_query` | implemented |
| 2012 | ecnguestsize | `GET /2012/ecnguestsize` | `census_2012_ecnguestsize_query` | implemented |
| 2012 | ecnhosp | `GET /2012/ecnhosp` | `census_2012_ecnhosp_query` | implemented |
| 2012 | ecninvval | `GET /2012/ecninvval` | `census_2012_ecninvval_query` | implemented |
| 2012 | ecnipa | `GET /2012/ecnipa` | `census_2012_ecnipa_query` | implemented |
| 2012 | ecnkob | `GET /2012/ecnkob` | `census_2012_ecnkob_query` | implemented |
| 2012 | ecnlabor | `GET /2012/ecnlabor` | `census_2012_ecnlabor_query` | implemented |
| 2012 | ecnlifomfg | `GET /2012/ecnlifomfg` | `census_2012_ecnlifomfg_query` | implemented |
| 2012 | ecnlifomine | `GET /2012/ecnlifomine` | `census_2012_ecnlifomine_query` | implemented |
| 2012 | ecnlifoval | `GET /2012/ecnlifoval` | `census_2012_ecnlifoval_query` | implemented |
| 2012 | ecnlines | `GET /2012/ecnlines` | `census_2012_ecnlines_query` | implemented |
| 2012 | ecnloan | `GET /2012/ecnloan` | `census_2012_ecnloan_query` | implemented |
| 2012 | ecnlocmfg | `GET /2012/ecnlocmfg` | `census_2012_ecnlocmfg_query` | implemented |
| 2012 | ecnlocmine | `GET /2012/ecnlocmine` | `census_2012_ecnlocmine_query` | implemented |
| 2012 | ecnmargin | `GET /2012/ecnmargin` | `census_2012_ecnmargin_query` | implemented |
| 2012 | ecnmatfuel | `GET /2012/ecnmatfuel` | `census_2012_ecnmatfuel_query` | implemented |
| 2012 | ecnmealcost | `GET /2012/ecnmealcost` | `census_2012_ecnmealcost_query` | implemented |
| 2012 | ecnmenutype | `GET /2012/ecnmenutype` | `census_2012_ecnmenutype_query` | implemented |
| 2012 | ecnpatient | `GET /2012/ecnpatient` | `census_2012_ecnpatient_query` | implemented |
| 2012 | ecnpetrfac | `GET /2012/ecnpetrfac` | `census_2012_ecnpetrfac_query` | implemented |
| 2012 | ecnpetrprod | `GET /2012/ecnpetrprod` | `census_2012_ecnpetrprod_query` | implemented |
| 2012 | ecnpetrrec | `GET /2012/ecnpetrrec` | `census_2012_ecnpetrrec_query` | implemented |
| 2012 | ecnpetrstat | `GET /2012/ecnpetrstat` | `census_2012_ecnpetrstat_query` | implemented |
| 2012 | ecnprofit | `GET /2012/ecnprofit` | `census_2012_ecnprofit_query` | implemented |
| 2012 | ecnpurelec | `GET /2012/ecnpurelec` | `census_2012_ecnpurelec_query` | implemented |
| 2012 | ecnpurmode | `GET /2012/ecnpurmode` | `census_2012_ecnpurmode_query` | implemented |
| 2012 | ecnrdacq | `GET /2012/ecnrdacq` | `census_2012_ecnrdacq_query` | implemented |
| 2012 | ecnrdofc | `GET /2012/ecnrdofc` | `census_2012_ecnrdofc_query` | implemented |
| 2012 | ecnseat | `GET /2012/ecnseat` | `census_2012_ecnseat_query` | implemented |
| 2012 | ecnsize | `GET /2012/ecnsize` | `census_2012_ecnsize_query` | implemented |
| 2012 | ecnsocial | `GET /2012/ecnsocial` | `census_2012_ecnsocial_query` | implemented |
| 2012 | ecntype | `GET /2012/ecntype` | `census_2012_ecntype_query` | implemented |
| 2012 | ecntypop | `GET /2012/ecntypop` | `census_2012_ecntypop_query` | implemented |
| 2012 | ecnvalcon | `GET /2012/ecnvalcon` | `census_2012_ecnvalcon_query` | implemented |
| 2012 | ewks | `GET /2012/ewks` | `census_2012_ewks_query` | implemented |
| 2017 | ecn/islandareas | `GET /2017/ecn/islandareas` | `census_2017_ecn_islandareas_query` | implemented |
| 2017 | ecn/islandareas/comp | `GET /2017/ecn/islandareas/comp` | `census_2017_ecn_islandareas_comp_query` | implemented |
| 2017 | ecn/islandareas/ind | `GET /2017/ecn/islandareas/ind` | `census_2017_ecn_islandareas_ind_query` | implemented |
| 2017 | ecn/islandareas/napcs | `GET /2017/ecn/islandareas/napcs` | `census_2017_ecn_islandareas_napcs_query` | implemented |
| 2017 | ecnadbnprop | `GET /2017/ecnadbnprop` | `census_2017_ecnadbnprop_query` | implemented |
| 2017 | ecnadmben | `GET /2017/ecnadmben` | `census_2017_ecnadmben_query` | implemented |
| 2017 | ecnbasic | `GET /2017/ecnbasic` | `census_2017_ecnbasic_query` | implemented |
| 2017 | ecnbranddeal | `GET /2017/ecnbranddeal` | `census_2017_ecnbranddeal_query` | implemented |
| 2017 | ecnbridge1 | `GET /2017/ecnbridge1` | `census_2017_ecnbridge1_query` | implemented |
| 2017 | ecnbridge2 | `GET /2017/ecnbridge2` | `census_2017_ecnbridge2_query` | implemented |
| 2017 | ecnbrordeal | `GET /2017/ecnbrordeal` | `census_2017_ecnbrordeal_query` | implemented |
| 2017 | ecnccard | `GET /2017/ecnccard` | `census_2017_ecnccard_query` | implemented |
| 2017 | ecnclcust | `GET /2017/ecnclcust` | `census_2017_ecnclcust_query` | implemented |
| 2017 | ecncomm | `GET /2017/ecncomm` | `census_2017_ecncomm_query` | implemented |
| 2017 | ecncomp | `GET /2017/ecncomp` | `census_2017_ecncomp_query` | implemented |
| 2017 | ecnconact | `GET /2017/ecnconact` | `census_2017_ecnconact_query` | implemented |
| 2017 | ecncrfin | `GET /2017/ecncrfin` | `census_2017_ecncrfin_query` | implemented |
| 2017 | ecndirprem | `GET /2017/ecndirprem` | `census_2017_ecndirprem_query` | implemented |
| 2017 | ecndissmed | `GET /2017/ecndissmed` | `census_2017_ecndissmed_query` | implemented |
| 2017 | ecnelmenu | `GET /2017/ecnelmenu` | `census_2017_ecnelmenu_query` | implemented |
| 2017 | ecnempfunc | `GET /2017/ecnempfunc` | `census_2017_ecnempfunc_query` | implemented |
| 2017 | ecnentsup | `GET /2017/ecnentsup` | `census_2017_ecnentsup_query` | implemented |
| 2017 | ecneoyinv | `GET /2017/ecneoyinv` | `census_2017_ecneoyinv_query` | implemented |
| 2017 | ecneoyinvwh | `GET /2017/ecneoyinvwh` | `census_2017_ecneoyinvwh_query` | implemented |
| 2017 | ecnexpnrg | `GET /2017/ecnexpnrg` | `census_2017_ecnexpnrg_query` | implemented |
| 2017 | ecnexpsvc | `GET /2017/ecnexpsvc` | `census_2017_ecnexpsvc_query` | implemented |
| 2017 | ecnflspace | `GET /2017/ecnflspace` | `census_2017_ecnflspace_query` | implemented |
| 2017 | ecnfoodsvc | `GET /2017/ecnfoodsvc` | `census_2017_ecnfoodsvc_query` | implemented |
| 2017 | ecnfran | `GET /2017/ecnfran` | `census_2017_ecnfran_query` | implemented |
| 2017 | ecngrant | `GET /2017/ecngrant` | `census_2017_ecngrant_query` | implemented |
| 2017 | ecnhosp | `GET /2017/ecnhosp` | `census_2017_ecnhosp_query` | implemented |
| 2017 | ecnhotel | `GET /2017/ecnhotel` | `census_2017_ecnhotel_query` | implemented |
| 2017 | ecninstr | `GET /2017/ecninstr` | `census_2017_ecninstr_query` | implemented |
| 2017 | ecninvval | `GET /2017/ecninvval` | `census_2017_ecninvval_query` | implemented |
| 2017 | ecnkob | `GET /2017/ecnkob` | `census_2017_ecnkob_query` | implemented |
| 2017 | ecnlabor | `GET /2017/ecnlabor` | `census_2017_ecnlabor_query` | implemented |
| 2017 | ecnlifomfg | `GET /2017/ecnlifomfg` | `census_2017_ecnlifomfg_query` | implemented |
| 2017 | ecnlifomine | `GET /2017/ecnlifomine` | `census_2017_ecnlifomine_query` | implemented |
| 2017 | ecnloan | `GET /2017/ecnloan` | `census_2017_ecnloan_query` | implemented |
| 2017 | ecnloccons | `GET /2017/ecnloccons` | `census_2017_ecnloccons_query` | implemented |
| 2017 | ecnlocmfg | `GET /2017/ecnlocmfg` | `census_2017_ecnlocmfg_query` | implemented |
| 2017 | ecnlocmine | `GET /2017/ecnlocmine` | `census_2017_ecnlocmine_query` | implemented |
| 2017 | ecnmargin | `GET /2017/ecnmargin` | `census_2017_ecnmargin_query` | implemented |
| 2017 | ecnmatfuel | `GET /2017/ecnmatfuel` | `census_2017_ecnmatfuel_query` | implemented |
| 2017 | ecnnapcsind | `GET /2017/ecnnapcsind` | `census_2017_ecnnapcsind_query` | implemented |
| 2017 | ecnnapcsprd | `GET /2017/ecnnapcsprd` | `census_2017_ecnnapcsprd_query` | implemented |
| 2017 | ecnpatient | `GET /2017/ecnpatient` | `census_2017_ecnpatient_query` | implemented |
| 2017 | ecnpetrfac | `GET /2017/ecnpetrfac` | `census_2017_ecnpetrfac_query` | implemented |
| 2017 | ecnpetrprod | `GET /2017/ecnpetrprod` | `census_2017_ecnpetrprod_query` | implemented |
| 2017 | ecnpetrrec | `GET /2017/ecnpetrrec` | `census_2017_ecnpetrrec_query` | implemented |
| 2017 | ecnpetrstat | `GET /2017/ecnpetrstat` | `census_2017_ecnpetrstat_query` | implemented |
| 2017 | ecnprofit | `GET /2017/ecnprofit` | `census_2017_ecnprofit_query` | implemented |
| 2017 | ecnpurelec | `GET /2017/ecnpurelec` | `census_2017_ecnpurelec_query` | implemented |
| 2017 | ecnpurgas | `GET /2017/ecnpurgas` | `census_2017_ecnpurgas_query` | implemented |
| 2017 | ecnpurmode | `GET /2017/ecnpurmode` | `census_2017_ecnpurmode_query` | implemented |
| 2017 | ecnrdofc | `GET /2017/ecnrdofc` | `census_2017_ecnrdofc_query` | implemented |
| 2017 | ecnsize | `GET /2017/ecnsize` | `census_2017_ecnsize_query` | implemented |
| 2017 | ecnsocial | `GET /2017/ecnsocial` | `census_2017_ecnsocial_query` | implemented |
| 2017 | ecntype | `GET /2017/ecntype` | `census_2017_ecntype_query` | implemented |
| 2017 | ecntypepayer | `GET /2017/ecntypepayer` | `census_2017_ecntypepayer_query` | implemented |
| 2017 | ecntypop | `GET /2017/ecntypop` | `census_2017_ecntypop_query` | implemented |
| 2017 | ecnvalcon | `GET /2017/ecnvalcon` | `census_2017_ecnvalcon_query` | implemented |
| 2022 | ecn/islandareas | `GET /2022/ecn/islandareas` | `census_2022_ecn_islandareas_query` | implemented |
| 2022 | ecn/islandareas/comp | `GET /2022/ecn/islandareas/comp` | `census_2022_ecn_islandareas_comp_query` | implemented |
| 2022 | ecn/islandareas/ind | `GET /2022/ecn/islandareas/ind` | `census_2022_ecn_islandareas_ind_query` | implemented |
| 2022 | ecn/islandareas/napcs | `GET /2022/ecn/islandareas/napcs` | `census_2022_ecn_islandareas_napcs_query` | implemented |
| 2022 | ecnbasic | `GET /2022/ecnbasic` | `census_2022_ecnbasic_query` | implemented |
| 2022 | ecnbranddeal | `GET /2022/ecnbranddeal` | `census_2022_ecnbranddeal_query` | implemented |
| 2022 | ecnbridge1 | `GET /2022/ecnbridge1` | `census_2022_ecnbridge1_query` | implemented |
| 2022 | ecnbridge2 | `GET /2022/ecnbridge2` | `census_2022_ecnbridge2_query` | implemented |
| 2022 | ecnccard | `GET /2022/ecnccard` | `census_2022_ecnccard_query` | implemented |
| 2022 | ecnclcust | `GET /2022/ecnclcust` | `census_2022_ecnclcust_query` | implemented |
| 2022 | ecnclientorg | `GET /2022/ecnclientorg` | `census_2022_ecnclientorg_query` | implemented |
| 2022 | ecncomm | `GET /2022/ecncomm` | `census_2022_ecncomm_query` | implemented |
| 2022 | ecncomp | `GET /2022/ecncomp` | `census_2022_ecncomp_query` | implemented |
| 2022 | ecnconact | `GET /2022/ecnconact` | `census_2022_ecnconact_query` | implemented |
| 2022 | ecncrfin | `GET /2022/ecncrfin` | `census_2022_ecncrfin_query` | implemented |
| 2022 | ecnecomm | `GET /2022/ecnecomm` | `census_2022_ecnecomm_query` | implemented |
| 2022 | ecnelmenu | `GET /2022/ecnelmenu` | `census_2022_ecnelmenu_query` | implemented |
| 2022 | ecnempfunc | `GET /2022/ecnempfunc` | `census_2022_ecnempfunc_query` | implemented |
| 2022 | ecnentsup | `GET /2022/ecnentsup` | `census_2022_ecnentsup_query` | implemented |
| 2022 | ecneoyinv | `GET /2022/ecneoyinv` | `census_2022_ecneoyinv_query` | implemented |
| 2022 | ecnexpbyaux | `GET /2022/ecnexpbyaux` | `census_2022_ecnexpbyaux_query` | implemented |
| 2022 | ecngrant | `GET /2022/ecngrant` | `census_2022_ecngrant_query` | implemented |
| 2022 | ecngrmargprof | `GET /2022/ecngrmargprof` | `census_2022_ecngrmargprof_query` | implemented |
| 2022 | ecnhosp | `GET /2022/ecnhosp` | `census_2022_ecnhosp_query` | implemented |
| 2022 | ecninvval | `GET /2022/ecninvval` | `census_2022_ecninvval_query` | implemented |
| 2022 | ecnkob | `GET /2022/ecnkob` | `census_2022_ecnkob_query` | implemented |
| 2022 | ecnlifomfg | `GET /2022/ecnlifomfg` | `census_2022_ecnlifomfg_query` | implemented |
| 2022 | ecnlifomine | `GET /2022/ecnlifomine` | `census_2022_ecnlifomine_query` | implemented |
| 2022 | ecnloccons | `GET /2022/ecnloccons` | `census_2022_ecnloccons_query` | implemented |
| 2022 | ecnlocmfg | `GET /2022/ecnlocmfg` | `census_2022_ecnlocmfg_query` | implemented |
| 2022 | ecnlocmine | `GET /2022/ecnlocmine` | `census_2022_ecnlocmine_query` | implemented |
| 2022 | ecnmatfuel | `GET /2022/ecnmatfuel` | `census_2022_ecnmatfuel_query` | implemented |
| 2022 | ecnnapcsind | `GET /2022/ecnnapcsind` | `census_2022_ecnnapcsind_query` | implemented |
| 2022 | ecnnapcsprd | `GET /2022/ecnnapcsprd` | `census_2022_ecnnapcsprd_query` | implemented |
| 2022 | ecnpatient | `GET /2022/ecnpatient` | `census_2022_ecnpatient_query` | implemented |
| 2022 | ecnpurelec | `GET /2022/ecnpurelec` | `census_2022_ecnpurelec_query` | implemented |
| 2022 | ecnpurgas | `GET /2022/ecnpurgas` | `census_2022_ecnpurgas_query` | implemented |
| 2022 | ecnpurmode | `GET /2022/ecnpurmode` | `census_2022_ecnpurmode_query` | implemented |
| 2022 | ecnrdofc | `GET /2022/ecnrdofc` | `census_2022_ecnrdofc_query` | implemented |
| 2022 | ecnsize | `GET /2022/ecnsize` | `census_2022_ecnsize_query` | implemented |
| 2022 | ecntelemeds | `GET /2022/ecntelemeds` | `census_2022_ecntelemeds_query` | implemented |
| 2022 | ecntype | `GET /2022/ecntype` | `census_2022_ecntype_query` | implemented |
| 2022 | ecntypepayer | `GET /2022/ecntypepayer` | `census_2022_ecntypepayer_query` | implemented |
| 2022 | ecntypop | `GET /2022/ecntypop` | `census_2022_ecntypop_query` | implemented |
| 2022 | ecnvalcon | `GET /2022/ecnvalcon` | `census_2022_ecnvalcon_query` | implemented |

## Additional Read-Only Tools

- `census_list_datasets`: list the same official, committed inventory.
- `census_dataset_variables`, `census_dataset_geography`, `census_dataset_groups`, and `census_dataset_examples`: fetch official metadata for an inventoried dataset.
- `census_query_dataset`: query an inventoried dataset by year/path without using a generated convenience name.

No omitted callable dataset was invented. Dataset-specific variables and geographies are resolved from each catalog record's official metadata URLs.
