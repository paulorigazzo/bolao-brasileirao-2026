-- Definição canônica obtida por pg_get_functiondef, somente leitura, 03/12/2026.
-- Fixture para testes; não é migração nem substitui a função remota.
CREATE OR REPLACE FUNCTION public.calcular_pontos(p_palpite_casa integer, p_palpite_fora integer, p_resultado_casa integer, p_resultado_fora integer)
  RETURNS integer
  LANGUAGE plpgsql
  IMMUTABLE
AS $function$
  declare
  sinal_palpite integer;
  sinal_resultado integer;
  begin
  if p_resultado_casa is null or p_resultado_fora is null then return 0; end if;
  if p_palpite_casa=p_resultado_casa and p_palpite_fora=p_resultado_fora then return 10; end if;

  sinal_palpite := sign(p_palpite_casa-p_palpite_fora);
  sinal_resultado := sign(p_resultado_casa-p_resultado_fora);

  if sinal_palpite <> sinal_resultado then return 0; end if;
  if (p_palpite_casa-p_palpite_fora)=(p_resultado_casa-p_resultado_fora) then return 5; end if;
  if sinal_resultado=0 then return 1; end if;
  return 3;
  end;
  $function$
;
