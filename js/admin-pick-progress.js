export function adminRoundGameIds(games=[],round){
  const target=Number(round);
  if(!Number.isInteger(target)) return [];
  return [...new Set(games
    .filter(game=>Number(game?.rodada)===target)
    .map(game=>Number(game?.id_jogo))
    .filter(Number.isSafeInteger))];
}

export async function loadAdminPickProgress({supabase,isAdmin=false,gameIds=[]}={}){
  const ids=[...new Set(gameIds.map(Number).filter(Number.isSafeInteger))];
  if(!isAdmin || !ids.length) return {data:[],error:null};
  try {
    const pageSize=500,rows=[],seen=new Set(),allowedIds=new Set(ids);
    let total=null;
    for(let from=0;;from+=pageSize){
      const page=await supabase.from("progresso_palpites_adm")
        .select("user_id,usuario,id_jogo,atualizado_em",{count:"exact"})
        .in("id_jogo",ids)
        .order("id_jogo",{ascending:true}).order("user_id",{ascending:true})
        .range(from,from+pageSize-1);
      if(page.error)throw page.error;
      if(!Array.isArray(page.data)||!Number.isSafeInteger(page.count)||page.count<0) throw new Error("Não foi possível confirmar a quantidade de palpites da ADM.");
      if(total===null)total=page.count;
      if(page.count!==total)throw new Error("Os palpites mudaram durante a leitura da ADM. Atualize novamente.");
      if(page.data.length!==Math.min(pageSize,Math.max(0,total-from))) throw new Error("A consulta da ADM retornou uma página incompleta de palpites.");
      for(const row of page.data){
        const gameId=Number(row.id_jogo);
        if(!Number.isSafeInteger(gameId)||!allowedIds.has(gameId)||typeof row.user_id!=="string"||!row.user_id) throw new Error("Registro de progresso da ADM inválido.");
        const key=JSON.stringify([gameId,row.user_id]);
        if(seen.has(key))throw new Error("A consulta da ADM retornou palpites repetidos.");
        seen.add(key);rows.push(row);
      }
      if(rows.length===total)return {data:rows,error:null};
    }
  }catch(error){
    return {data:null,error};
  }
}
