create function public.herocon_analytics_maintenance() returns trigger
language plpgsql security invoker set search_path='' as $$
begin
 delete from public.herocon_analytics_events where occurred_at < now()-interval '30 days';
 -- Limit bursts from one browser session. This also bounds accidental duplicate events.
 if (select count(*) from public.herocon_analytics_events where session_id=new.session_id and occurred_at>=now()-interval '1 minute')>=30 then return null; end if;
 new.occurred_at=now();
 return new;
end;
$$;
revoke all on function public.herocon_analytics_maintenance() from public,anon,authenticated;
create trigger herocon_analytics_maintenance before insert on public.herocon_analytics_events for each row execute function public.herocon_analytics_maintenance();
