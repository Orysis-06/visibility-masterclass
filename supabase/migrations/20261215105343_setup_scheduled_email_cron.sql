select cron.schedule(
  'send-scheduled-emails',
  '*/5 * * * *',
  $$
  select net.http_post(
    -- url := 'https://lxuecdpnglrheqlpteyh.supabase.co/functions/v1/send-scheduled-emails',
    url := 'https://ycowseuwtcgqvrseiuoy.supabase.co/functions/v1/send-scheduled-emails',
    
    headers := jsonb_build_object(
      'Content-Type', 'application/json',
      'Authorization', 'Bearer 3nTNPa6zlHutHjX5Xl19aO4t2iafJH+ofWJP+oEB9Qo='
    ),
    body := '{}'::jsonb
  );
  $$
);