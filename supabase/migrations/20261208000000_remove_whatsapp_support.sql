alter table public.notification_logs
  drop constraint if exists notification_logs_channel_check;

delete from public.notification_logs
where channel = 'whatsapp';

alter table public.notification_logs
  add constraint notification_logs_channel_check check (channel = 'email');

alter table public.registrations
  drop column if exists whatsapp_consent;
