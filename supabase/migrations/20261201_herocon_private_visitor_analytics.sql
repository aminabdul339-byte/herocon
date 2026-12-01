create table public.herocon_analytics_events (
 id uuid primary key,
 session_id uuid not null,
 occurred_at timestamptz not null default now(),
 kind text not null check (kind in ('view','heartbeat')),
 path text not null check (length(path) between 1 and 180 and path ~ '^/[a-zA-Z0-9/_-]*$'),
 source text not null check (source in ('Direct','Search','Social','Referral')),
 device text not null check (device in ('Desktop','Mobile','Tablet','Other')),
 country text not null check (country ~ '^([A-Z]{2}|Unknown)$')
);
create index herocon_analytics_time on public.herocon_analytics_events (occurred_at desc);
create index herocon_analytics_session on public.herocon_analytics_events (session_id,occurred_at desc);
alter table public.herocon_analytics_events enable row level security;
revoke all on public.herocon_analytics_events from public,anon,authenticated;
grant select,insert,delete on public.herocon_analytics_events to anon;
-- Dedicated server-held header: the database stores only its SHA-256 digest.
create policy analytics_server_only on public.herocon_analytics_events for all to anon
 using (encode(sha256(convert_to(coalesce(current_setting('request.headers',true)::jsonb->>'x-herocon-analytics-key',''),'UTF8')),'hex')='305f4112ca36bab6da697fb8a80a2b5275b3178b7903bde7fca127b2c83bf175')
 with check (encode(sha256(convert_to(coalesce(current_setting('request.headers',true)::jsonb->>'x-herocon-analytics-key',''),'UTF8')),'hex')='305f4112ca36bab6da697fb8a80a2b5275b3178b7903bde7fca127b2c83bf175');
create function public.herocon_analytics_summary(p_days integer default 7) returns jsonb
language sql stable security invoker set search_path = '' as $$
with bounds as (
 select case when p_days=1 then date_trunc('hour',now())-interval '23 hours'
 else date_trunc('day',now())-make_interval(days=>case when p_days=30 then 29 else 6 end) end as start,
 case when p_days=1 then interval '1 hour' else interval '1 day' end as step
), recent as (
 select e.* from public.herocon_analytics_events e,bounds b where e.occurred_at>=b.start and e.occurred_at<=now()
), views as (select * from recent where kind='view'),
 sessions as (select distinct on (session_id) session_id,source,device,country from recent order by session_id,occurred_at),
 live as (select distinct on(session_id) session_id,path from public.herocon_analytics_events where occurred_at>=now()-interval '5 minutes' order by session_id,occurred_at desc),
 buckets as (
 select t as bucket, (select count(*) from views v,bounds b where v.occurred_at>=t and v.occurred_at<t+b.step) as views,
 (select count(distinct session_id) from recent r,bounds b where r.occurred_at>=t and r.occurred_at<t+b.step) as sessions
 from bounds b cross join lateral generate_series(b.start,now(),b.step) t
), top_pages as (select path as label,count(*) as count from views group by path order by count desc,path limit 10),
 top_products as (select path as label,count(*) as count from views where path like '/product/%' or path like '/shop-for-yourself/%' group by path order by count desc,path limit 8),
 sources as (select source as label,count(*) as count from sessions group by source order by count desc,source),
 devices as (select device as label,count(*) as count from sessions group by device order by count desc,device),
 countries as (select country as label,count(*) as count from sessions group by country order by count desc,country limit 8),
 live_pages as (select path as label,count(*) as count from live group by path order by count desc,path limit 6)
select jsonb_build_object('active',(select count(*) from live),'sessions',(select count(*) from sessions),'views',(select count(*) from views),
 'productViews',(select count(*) from views where path like '/product/%' or path like '/shop-for-yourself/%'),
 'finderViews',(select count(*) from views where path='/find-product'),
 'series',coalesce((select jsonb_agg(to_jsonb(buckets) order by bucket) from buckets),'[]'::jsonb),
 'pages',coalesce((select jsonb_agg(to_jsonb(top_pages)) from top_pages),'[]'::jsonb),
 'products',coalesce((select jsonb_agg(to_jsonb(top_products)) from top_products),'[]'::jsonb),
 'sources',coalesce((select jsonb_agg(to_jsonb(sources)) from sources),'[]'::jsonb),
 'devices',coalesce((select jsonb_agg(to_jsonb(devices)) from devices),'[]'::jsonb),
 'countries',coalesce((select jsonb_agg(to_jsonb(countries)) from countries),'[]'::jsonb),
 'livePages',coalesce((select jsonb_agg(to_jsonb(live_pages)) from live_pages),'[]'::jsonb),
 'generatedAt',now(),'firstRecorded',(select min(occurred_at) from public.herocon_analytics_events));
$$;
revoke all on function public.herocon_analytics_summary(integer) from public,anon,authenticated;
grant execute on function public.herocon_analytics_summary(integer) to anon;

