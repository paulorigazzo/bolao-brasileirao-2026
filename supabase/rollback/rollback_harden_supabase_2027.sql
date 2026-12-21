-- Reversão excepcional: restaura definições/permissões anteriores, inclusive fragilidades.
-- Não executar como rotina. Exige revisão e autorização operacional; nenhum dado é removido.
begin;
set local lock_timeout='5s';
set local statement_timeout='60s';

CREATE OR REPLACE FUNCTION public.atualizar_meu_perfil(p_nome text, p_celular text DEFAULT NULL::text)
 RETURNS participantes
 LANGUAGE plpgsql
 SECURITY DEFINER
 SET search_path TO 'public'
AS $function$
declare
  v_email text := lower(coalesce(auth.jwt() ->> 'email', ''));
  v_phone text := nullif(regexp_replace(coalesce(p_celular,''), '\\D', '', 'g'), '');
  v_result public.participantes;
  v_status text;
begin
  if auth.uid() is null then
    raise exception 'Sessão inválida.';
  end if;

  if length(trim(coalesce(p_nome,''))) < 2 then
    raise exception 'Informe um nome com pelo menos 2 caracteres.';
  end if;

  if v_phone is not null and length(v_phone) not between 12 and 13 then
    raise exception 'Informe o celular com DDD.';
  end if;

  select status into v_status
  from public.participantes_autorizados
  where lower(email) = v_email;

  if coalesce(v_status,'approved') <> 'approved' then
    raise exception 'Seu cadastro ainda não está aprovado.';
  end if;

  update public.participantes
  set nome = trim(p_nome),
      celular = v_phone
  where user_id = auth.uid()
  returning * into v_result;

  if v_result.user_id is null then
    insert into public.participantes (user_id, nome, email, celular)
    values (auth.uid(), trim(p_nome), v_email, v_phone)
    returning * into v_result;
  end if;

  update public.participantes_autorizados
  set nome = trim(p_nome),
      celular = v_phone,
      atualizado_em = now()
  where lower(email) = v_email;

  -- O nome é apenas uma informação de exibição. A identidade real continua sendo user_id.
  update public.palpites
  set usuario = trim(p_nome)
  where user_id = auth.uid();

  return v_result;
end;
$function$
;

CREATE OR REPLACE FUNCTION public.atualizar_meu_perfil_v2(p_nome text, p_celular text DEFAULT NULL::text)
 RETURNS jsonb
 LANGUAGE plpgsql
 SECURITY DEFINER
 SET search_path TO 'public'
AS $function$
declare
  v_uid uuid := auth.uid();
  v_email text := lower(coalesce(auth.jwt() ->> 'email', ''));
  v_name text := trim(coalesce(p_nome, ''));
  v_phone text := nullif(regexp_replace(coalesce(p_celular, ''), '[^0-9]', '', 'g'), '');
  v_status text;
  v_result public.participantes;
begin
  if v_uid is null or v_email = '' then
    raise exception 'Sessão inválida. Entre novamente com sua conta Google.';
  end if;

  if length(v_name) < 2 then
    raise exception 'Informe um nome com pelo menos 2 caracteres.';
  end if;

  if v_phone is not null and length(v_phone) not between 12 and 13 then
    raise exception 'Informe o celular com DDD.';
  end if;

  select coalesce(status, case when ativo then 'approved' else 'inactive' end)
    into v_status
  from public.participantes_autorizados
  where lower(email) = v_email
  limit 1;

  if coalesce(v_status, 'approved') <> 'approved' then
    raise exception 'Seu cadastro ainda não está aprovado.';
  end if;

  insert into public.participantes (user_id, nome, email, celular)
  values (v_uid, v_name, v_email, v_phone)
  on conflict (user_id) do update
    set nome = excluded.nome,
        email = excluded.email,
        celular = excluded.celular
  returning * into v_result;

  update public.participantes_autorizados
     set nome = v_name,
         celular = v_phone,
         atualizado_em = now()
   where lower(email) = v_email;

  -- O nome histórico em palpites não é regravado. A aplicação resolve o nome
  -- atual pelo user_id, evitando acionar a proteção de prazo dos palpites.

  return to_jsonb(v_result);
end;
$function$
;

CREATE OR REPLACE FUNCTION public.solicitar_participacao(p_nome text, p_celular text DEFAULT NULL::text)
 RETURNS participantes_autorizados
 LANGUAGE plpgsql
 SECURITY DEFINER
 SET search_path TO 'public'
AS $function$
declare
  v_email text := lower(coalesce(auth.jwt() ->> 'email', ''));
  v_result public.participantes_autorizados;
begin
  if auth.uid() is null or v_email = '' then
    raise exception 'É necessário entrar com uma conta Google.';
  end if;

  if length(trim(coalesce(p_nome,''))) < 2 then
    raise exception 'Informe um nome válido.';
  end if;

  insert into public.participantes_autorizados
    (nome, email, celular, ativo, administrador, status, solicitado_em, criado_em, atualizado_em)
  values
    (trim(p_nome), v_email, nullif(regexp_replace(coalesce(p_celular,''), '\\D', '', 'g'), ''), false, false, 'pending', now(), now(), now())
  on conflict (email) do update
    set nome = excluded.nome,
        celular = coalesce(excluded.celular, public.participantes_autorizados.celular),
        solicitado_em = case
          when public.participantes_autorizados.status in ('rejected','inactive') then now()
          else coalesce(public.participantes_autorizados.solicitado_em, now())
        end,
        status = case
          when public.participantes_autorizados.status = 'approved' then 'approved'
          else 'pending'
        end,
        ativo = case
          when public.participantes_autorizados.status = 'approved' then true
          else false
        end,
        atualizado_em = now()
  returning * into v_result;

  return v_result;
end;
$function$
;

CREATE OR REPLACE FUNCTION public.solicitar_participacao_v2(p_nome text, p_celular text DEFAULT NULL::text, p_time_favorito text DEFAULT NULL::text)
 RETURNS participantes_autorizados
 LANGUAGE plpgsql
 SECURITY DEFINER
 SET search_path TO 'public'
AS $function$
declare
  v_email text := lower(coalesce(auth.jwt() ->> 'email', ''));
  v_phone text := nullif(regexp_replace(coalesce(p_celular, ''), '[^0-9]', '', 'g'), '');
  v_team text := nullif(trim(coalesce(p_time_favorito, '')), '');
  v_result public.participantes_autorizados;
begin
  if auth.uid() is null or v_email = '' then
    raise exception 'É necessário entrar com uma conta Google.';
  end if;

  if length(trim(coalesce(p_nome, ''))) < 2 then
    raise exception 'Informe um nome com pelo menos 2 caracteres.';
  end if;

  if v_phone is not null and length(v_phone) not between 12 and 13 then
    raise exception 'Confira o DDD e o número do celular.';
  end if;

  if v_team is not null and length(v_team) > 80 then
    raise exception 'Time favorito inválido.';
  end if;

  insert into public.participantes_autorizados
    (nome, email, celular, time_favorito, ativo, administrador, status, solicitado_em, criado_em, atualizado_em)
  values
    (trim(p_nome), v_email, v_phone, v_team, false, false, 'pending', now(), now(), now())
  on conflict (email) do update
    set nome = excluded.nome,
        celular = excluded.celular,
        time_favorito = excluded.time_favorito,
        solicitado_em = case
          when public.participantes_autorizados.status in ('rejected', 'inactive') then now()
          else coalesce(public.participantes_autorizados.solicitado_em, now())
        end,
        status = case
          when public.participantes_autorizados.status = 'approved' then 'approved'
          else 'pending'
        end,
        ativo = case
          when public.participantes_autorizados.status = 'approved' then true
          else false
        end,
        atualizado_em = now()
  returning * into v_result;

  return v_result;
end;
$function$
;

CREATE OR REPLACE FUNCTION public.alterar_status_participante_autorizado(p_id uuid, p_ativo boolean)
 RETURNS participantes_autorizados
 LANGUAGE plpgsql
 SECURITY DEFINER
 SET search_path TO 'public'
AS $function$
                                                                                                        declare
                                                                                                          resultado public.participantes_autorizados;
                                                                                                            email_alvo text;
                                                                                                            begin
                                                                                                              if not public.usuario_atual_e_admin() then
                                                                                                                  raise exception 'Apenas administradores podem alterar participantes.';
                                                                                                                    end if;
                                                                                                                      select email into email_alvo from public.participantes_autorizados where id=p_id;
                                                                                                                        if email_alvo is null then raise exception 'Participante não encontrado.'; end if;
                                                                                                                          if lower(email_alvo)=lower(coalesce(auth.jwt()->>'email','')) and p_ativo=false then
                                                                                                                              raise exception 'Você não pode desativar o próprio acesso administrativo.';
                                                                                                                                end if;
                                                                                                                                  update public.participantes_autorizados
                                                                                                                                       set ativo=p_ativo, atualizado_em=now()
                                                                                                                                          where id=p_id
                                                                                                                                             returning * into resultado;
                                                                                                                                               return resultado;
                                                                                                                                               end;
                                                                                                                                               $function$
;

CREATE OR REPLACE FUNCTION public.usuario_atual_e_admin()
 RETURNS boolean
 LANGUAGE sql
 STABLE SECURITY DEFINER
 SET search_path TO 'public'
AS $function$
                                  select exists (
                                      select 1 from public.participantes_autorizados
                                          where lower(email)=lower(coalesce(auth.jwt()->>'email',''))
                                                and ativo=true and administrador=true
                                                  );
                                                  $function$
;
alter function public.calcular_pontos(integer,integer,integer,integer) reset search_path;
alter function public.atualizar_data_participante_autorizado() reset search_path;
revoke all on function public.registrar_participante_autorizado() from public,anon,authenticated,service_role;
grant execute on function public.registrar_participante_autorizado() to public;
grant execute on function public.registrar_participante_autorizado() to "postgres";
grant execute on function public.registrar_participante_autorizado() to "anon";
grant execute on function public.registrar_participante_autorizado() to "authenticated";
grant execute on function public.registrar_participante_autorizado() to "service_role";
revoke all on function public.usuario_atual_e_admin() from public,anon,authenticated,service_role;
grant execute on function public.usuario_atual_e_admin() to "postgres";
grant execute on function public.usuario_atual_e_admin() to "anon";
grant execute on function public.usuario_atual_e_admin() to "authenticated";
grant execute on function public.usuario_atual_e_admin() to "service_role";
revoke all on function public.palpite_no_prazo(bigint) from public,anon,authenticated,service_role;
grant execute on function public.palpite_no_prazo(bigint) to public;
grant execute on function public.palpite_no_prazo(bigint) to "postgres";
grant execute on function public.palpite_no_prazo(bigint) to "anon";
grant execute on function public.palpite_no_prazo(bigint) to "authenticated";
grant execute on function public.palpite_no_prazo(bigint) to "service_role";
revoke all on function public.limitar_participantes_ativos() from public,anon,authenticated,service_role;
grant execute on function public.limitar_participantes_ativos() to public;
grant execute on function public.limitar_participantes_ativos() to "postgres";
grant execute on function public.limitar_participantes_ativos() to "anon";
grant execute on function public.limitar_participantes_ativos() to "authenticated";
grant execute on function public.limitar_participantes_ativos() to "service_role";
revoke all on function public.salvar_participante_autorizado(text,text,boolean) from public,anon,authenticated,service_role;
grant execute on function public.salvar_participante_autorizado(text,text,boolean) to public;
grant execute on function public.salvar_participante_autorizado(text,text,boolean) to "postgres";
grant execute on function public.salvar_participante_autorizado(text,text,boolean) to "anon";
grant execute on function public.salvar_participante_autorizado(text,text,boolean) to "authenticated";
grant execute on function public.salvar_participante_autorizado(text,text,boolean) to "service_role";
revoke all on function public.alterar_status_participante_autorizado(uuid,boolean) from public,anon,authenticated,service_role;
grant execute on function public.alterar_status_participante_autorizado(uuid,boolean) to public;
grant execute on function public.alterar_status_participante_autorizado(uuid,boolean) to "postgres";
grant execute on function public.alterar_status_participante_autorizado(uuid,boolean) to "anon";
grant execute on function public.alterar_status_participante_autorizado(uuid,boolean) to "authenticated";
grant execute on function public.alterar_status_participante_autorizado(uuid,boolean) to "service_role";
revoke all on function public.registrar_meu_perfil(text) from public,anon,authenticated,service_role;
grant execute on function public.registrar_meu_perfil(text) to public;
grant execute on function public.registrar_meu_perfil(text) to "postgres";
grant execute on function public.registrar_meu_perfil(text) to "anon";
grant execute on function public.registrar_meu_perfil(text) to "authenticated";
grant execute on function public.registrar_meu_perfil(text) to "service_role";
revoke all on function public.atualizar_meu_perfil(text,text) from public,anon,authenticated,service_role;
grant execute on function public.atualizar_meu_perfil(text,text) to public;
grant execute on function public.atualizar_meu_perfil(text,text) to "postgres";
grant execute on function public.atualizar_meu_perfil(text,text) to "anon";
grant execute on function public.atualizar_meu_perfil(text,text) to "authenticated";
grant execute on function public.atualizar_meu_perfil(text,text) to "service_role";
revoke all on function public.decidir_solicitacao_participacao(uuid,text) from public,anon,authenticated,service_role;
grant execute on function public.decidir_solicitacao_participacao(uuid,text) to public;
grant execute on function public.decidir_solicitacao_participacao(uuid,text) to "postgres";
grant execute on function public.decidir_solicitacao_participacao(uuid,text) to "anon";
grant execute on function public.decidir_solicitacao_participacao(uuid,text) to "authenticated";
grant execute on function public.decidir_solicitacao_participacao(uuid,text) to "service_role";
revoke all on function public.solicitar_participacao(text,text) from public,anon,authenticated,service_role;
grant execute on function public.solicitar_participacao(text,text) to public;
grant execute on function public.solicitar_participacao(text,text) to "postgres";
grant execute on function public.solicitar_participacao(text,text) to "anon";
grant execute on function public.solicitar_participacao(text,text) to "authenticated";
grant execute on function public.solicitar_participacao(text,text) to "service_role";
revoke all on function public.atualizar_meu_perfil_v2(text,text) from public,anon,authenticated,service_role;
grant execute on function public.atualizar_meu_perfil_v2(text,text) to public;
grant execute on function public.atualizar_meu_perfil_v2(text,text) to "postgres";
grant execute on function public.atualizar_meu_perfil_v2(text,text) to "anon";
grant execute on function public.atualizar_meu_perfil_v2(text,text) to "authenticated";
grant execute on function public.atualizar_meu_perfil_v2(text,text) to "service_role";
revoke all on function public.deletar_participante_bolao(uuid) from public,anon,authenticated,service_role;
grant execute on function public.deletar_participante_bolao(uuid) to public;
grant execute on function public.deletar_participante_bolao(uuid) to "postgres";
grant execute on function public.deletar_participante_bolao(uuid) to "anon";
grant execute on function public.deletar_participante_bolao(uuid) to "authenticated";
grant execute on function public.deletar_participante_bolao(uuid) to "service_role";
revoke all on function public.obter_limite_participantes_ativos() from public,anon,authenticated,service_role;
grant execute on function public.obter_limite_participantes_ativos() to public;
grant execute on function public.obter_limite_participantes_ativos() to "postgres";
grant execute on function public.obter_limite_participantes_ativos() to "anon";
grant execute on function public.obter_limite_participantes_ativos() to "authenticated";
grant execute on function public.obter_limite_participantes_ativos() to "service_role";
revoke all on function public.solicitar_participacao_v2(text,text,text) from public,anon,authenticated,service_role;
grant execute on function public.solicitar_participacao_v2(text,text,text) to public;
grant execute on function public.solicitar_participacao_v2(text,text,text) to "postgres";
grant execute on function public.solicitar_participacao_v2(text,text,text) to "anon";
grant execute on function public.solicitar_participacao_v2(text,text,text) to "authenticated";
grant execute on function public.solicitar_participacao_v2(text,text,text) to "service_role";
revoke all on function public.registrar_meu_perfil_consolidado() from public,anon,authenticated,service_role;
grant execute on function public.registrar_meu_perfil_consolidado() to public;
grant execute on function public.registrar_meu_perfil_consolidado() to "postgres";
grant execute on function public.registrar_meu_perfil_consolidado() to "anon";
grant execute on function public.registrar_meu_perfil_consolidado() to "authenticated";
grant execute on function public.registrar_meu_perfil_consolidado() to "service_role";
revoke all on function public.definir_limite_participantes_ativos(integer) from public,anon,authenticated,service_role;
grant execute on function public.definir_limite_participantes_ativos(integer) to public;
grant execute on function public.definir_limite_participantes_ativos(integer) to "postgres";
grant execute on function public.definir_limite_participantes_ativos(integer) to "anon";
grant execute on function public.definir_limite_participantes_ativos(integer) to "authenticated";
grant execute on function public.definir_limite_participantes_ativos(integer) to "service_role";
revoke all on function public.validar_limite_participantes_ativos() from public,anon,authenticated,service_role;
grant execute on function public.validar_limite_participantes_ativos() to public;
grant execute on function public.validar_limite_participantes_ativos() to "postgres";
grant execute on function public.validar_limite_participantes_ativos() to "anon";
grant execute on function public.validar_limite_participantes_ativos() to "authenticated";
grant execute on function public.validar_limite_participantes_ativos() to "service_role";
revoke all on function public.validar_palpite() from public,anon,authenticated,service_role;
grant execute on function public.validar_palpite() to public;
grant execute on function public.validar_palpite() to "postgres";
grant execute on function public.validar_palpite() to "anon";
grant execute on function public.validar_palpite() to "authenticated";
grant execute on function public.validar_palpite() to "service_role";
drop policy if exists "jogos leitura autenticados" on public.jogos;
create policy "jogos leitura autenticados" on public.jogos as PERMISSIVE for SELECT to authenticated using (true);
drop policy if exists "participantes podem ler jogos" on public.jogos;
create policy "participantes podem ler jogos" on public.jogos as PERMISSIVE for SELECT to authenticated using (email_autorizado());
drop policy if exists "usuario cria seu palpite no prazo" on public.palpites;
create policy "usuario cria seu palpite no prazo" on public.palpites as PERMISSIVE for INSERT to authenticated with check ((email_autorizado() AND (user_id = auth.uid()) AND palpite_no_prazo(id_jogo)));
drop policy if exists "usuario altera seu palpite no prazo" on public.palpites;
create policy "usuario altera seu palpite no prazo" on public.palpites as PERMISSIVE for UPDATE to authenticated using ((email_autorizado() AND (user_id = auth.uid()))) with check ((email_autorizado() AND (user_id = auth.uid()) AND palpite_no_prazo(id_jogo)));
drop policy if exists "participante atualiza o proprio time favorito" on public.participantes;
create policy "participante atualiza o proprio time favorito" on public.participantes as PERMISSIVE for UPDATE to authenticated using ((user_id = auth.uid())) with check ((user_id = auth.uid()));
drop index public.liga_membros_adicionado_por_idx;
drop index public.ligas_criado_por_idx;
drop index public.push_automaticos_subscription_id_idx;
drop index public.push_consolidados_adm_subscription_id_idx;
commit;
