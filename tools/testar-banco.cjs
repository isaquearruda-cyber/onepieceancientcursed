// PostgreSQL efêmero. Não lê credenciais nem se conecta ao Supabase de produção.
const {PGlite}=require('@electric-sql/pglite');
const fs=require('node:fs');
(async()=>{
 const db=new PGlite();
 try{
    await db.exec("create role anon; create role authenticated; create schema realtime; create function realtime.send(jsonb,text,text,boolean) returns void language sql as 'select';");
    const dir='supabase/migrations/';
    const migracoes=fs.readdirSync(dir).filter(s=>s.endsWith('.sql')).sort();
    for(const f of migracoes)await db.exec(fs.readFileSync(dir+f,'utf8'));
    await db.exec(fs.readFileSync('tools/testar-tripulacoes.sql','utf8'));
    console.log(migracoes.length+' migrações, cofre, cargos, alianças, recompensas e incursão para 20 passaram.')
 }finally{await db.close()}
})().catch(e=>{console.error(e.message,e.detail,e.where);process.exitCode=1});
