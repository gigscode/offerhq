-- Workbook download analysis

select
  date_trunc('week', created_at) as week,
  count(*) as downloads,
  count(*) filter (where email_updates_consent) as updates_opted_in
from public.workbook_downloads
group by week
order by week desc;

select
  count(*) as total_downloads,
  count(*) filter (where email_updates_consent) as updates_opt_ins,
  min(created_at) as first_download,
  max(created_at) as latest_download
from public.workbook_downloads;

select
  first_name,
  email,
  email_updates_consent,
  created_at
from public.workbook_downloads
order by created_at desc;
