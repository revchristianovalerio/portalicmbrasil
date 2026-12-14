-- Cole no SQL Editor e clique em Run. Todas as linhas devem mostrar "OK".
select 'Tabelas criadas (esperado 16)' as verificacao,
       count(*)::text as resultado,
       case when count(*) >= 16 then 'OK' else 'FALTANDO — rode o 1-instalar-banco.sql' end as situacao
from information_schema.tables where table_schema = 'public' and table_type = 'BASE TABLE'
union all
select 'Segurança por igreja (RLS) ativa', count(*)::text,
       case when count(*) >= 16 then 'OK' else 'FALTANDO' end
from pg_tables where schemaname = 'public' and rowsecurity
union all
select 'Pasta de fotos (bucket media)', count(*)::text,
       case when count(*) = 1 then 'OK' else 'FALTANDO' end
from storage.buckets where id = 'media'
union all
select 'Administração nacional cadastrada', count(*)::text,
       case when count(*) >= 1 then 'OK' else 'FALTANDO — veja o passo 4' end
from public.profiles where is_national_admin;
