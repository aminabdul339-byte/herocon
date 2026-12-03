-- Staged for review. Do not apply to the live database before CRO release approval.
-- Existing consent, RLS, server-only credential policy, 30-day retention and
-- maintenance/rate-limit trigger remain unchanged.
alter table public.herocon_analytics_events drop constraint herocon_analytics_events_kind_check;
alter table public.herocon_analytics_events add constraint herocon_analytics_events_kind_check
 check (kind in ('view','heartbeat','home_business','home_personal','home_finder','home_product','catalogue_search','category_select','marketplace_click','agent_click','source_copy','returning_visit'));
create function public.herocon_conversion_summary(p_days integer default 7) returns jsonb
language sql stable security invoker set search_path='' as $$
with bounds as (
 select case when p_days=1 then date_trunc('hour',now())-interval '23 hours'
 else date_trunc('day',now())-make_interval(days=>case when p_days=30 then 29 else 6 end) end as start
), recent as (
 select e.* from public.herocon_analytics_events e,bounds b where e.occurred_at>=b.start and e.occurred_at<=now()
), home as (
 select session_id,min(occurred_at) as first_view from recent where kind='view' and path='/' group by session_id
), products as (
 select session_id,min(occurred_at) as first_view from recent where kind='view' and (path like '/product/%' or path like '/shop-for-yourself/%') group by session_id
), counts as (
 select kind as label,count(*) as count from recent where kind not in ('view','heartbeat') group by kind order by count desc,kind
)
select jsonb_build_object(
 'events',coalesce((select jsonb_agg(to_jsonb(counts)) from counts),'[]'::jsonb),
 'homeSessions',(select count(*) from home),
 'homeActionSessions',(select count(*) from home h where exists (select 1 from recent r where r.session_id=h.session_id and r.occurred_at>=h.first_view and r.path='/' and r.kind in ('home_business','home_personal','home_finder','home_product','catalogue_search','category_select'))),
 'productSessions',(select count(*) from products),
 'outboundProductSessions',(select count(*) from products p where exists(select 1 from recent r where r.session_id=p.session_id and r.occurred_at>=p.first_view and r.kind in ('marketplace_click','agent_click') and (r.path like '/product/%' or r.path like '/shop-for-yourself/%')))
);
$$;
revoke all on function public.herocon_conversion_summary(integer) from public,anon,authenticated;
grant execute on function public.herocon_conversion_summary(integer) to anon;
