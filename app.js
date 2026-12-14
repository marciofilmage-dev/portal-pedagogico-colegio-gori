(() => {
 const cfg=window.APP_CONFIG||{}, ready=!!(cfg.SUPABASE_URL&&cfg.SUPABASE_ANON_KEY&&window.supabase);
 const db=ready?window.supabase.createClient(cfg.SUPABASE_URL,cfg.SUPABASE_ANON_KEY):null;
 const $=s=>document.querySelector(s);
 const subjects=["Arte","Ciências","Educação Física","Geografia","História","Língua Inglesa","Língua Portuguesa","Matemática","Educação Digital e Computação","Ensino Religioso","Biologia","Física","Química","Filosofia","Sociologia","Projeto de Vida","Itinerários Formativos"];
 const grades=["6º ano","7º ano","8º ano","9º ano","1ª série","2ª série","3ª série"];
 let activities=[],session=null;
 const LOCAL_KEY="gori_portal_activities_v1";
 function readLocal(){try{return JSON.parse(localStorage.getItem(LOCAL_KEY)||"[]")}catch{return[]}}
 function writeLocal(items){try{localStorage.setItem(LOCAL_KEY,JSON.stringify(items));return true}catch(e){console.error(e);return false}}
 const esc=s=>String(s??"").replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));
 function fillOptions(id,values,first){$(id).innerHTML='<option value="">'+first+'</option>'+values.map(x=>'<option>'+x+'</option>').join("")}
 fillOptions("#grade",grades,"Todos");fillOptions("#subject",subjects,"Todos");
 fillOptions("#form-grade",grades,"Selecione");fillOptions("#form-subject",subjects,"Selecione");
 function stageFor(g){return g.includes("ano")?"Ensino Fundamental – Anos Finais":"Ensino Médio"}
 function seed(){
  return [
   {id:"sample1",title:"Leitura e interpretação de texto",stage:"Ensino Fundamental – Anos Finais",grade:"6º ano",subject:"Língua Portuguesa",term:"1º trimestre",topic:"Gênero textual, compreensão e inferência",skill:"Leitura, localização de informações e inferência de sentidos.",support_text:"Leia um texto escolhido pelo professor. Observe o título, o assunto, a finalidade e quem participa da situação comunicativa.",questions:"1. Qual é o assunto principal do texto?\n2. Identifique duas informações explícitas.\n3. O que podemos concluir a partir de uma informação que não está escrita diretamente? Explique.\n4. Qual é a finalidade do texto? Justifique com elementos do texto.",activity_type:"Fixação"},
   {id:"sample2",title:"Números racionais e operações",stage:"Ensino Fundamental – Anos Finais",grade:"7º ano",subject:"Matemática",term:"1º trimestre",topic:"Frações, números decimais e situações-problema",skill:"Resolver e elaborar problemas envolvendo números racionais.",support_text:"Números racionais podem ser representados por frações ou números decimais. Para somar frações com denominadores diferentes, encontramos frações equivalentes com denominador comum.",questions:"1. Calcule: 3/4 + 1/2.\n2. Escreva 0,35 na forma de fração irredutível.\n3. Uma receita utiliza 1,5 litro de água. Quantos litros serão necessários para preparar 3 receitas?\n4. Explique como você resolveu a questão 1.",activity_type:"Fixação"},
   {id:"sample3",title:"Ecossistemas e relações ecológicas",stage:"Ensino Fundamental – Anos Finais",grade:"8º ano",subject:"Ciências",term:"2º trimestre",topic:"Cadeias alimentares e equilíbrio ambiental",skill:"Analisar relações entre os seres vivos e o ambiente.",support_text:"Em um ecossistema, os seres vivos estabelecem relações alimentares. Produtores, consumidores e decompositores participam do fluxo de energia e da ciclagem da matéria.",questions:"1. Diferencie produtor, consumidor e decompositor.\n2. Monte uma cadeia alimentar com quatro organismos.\n3. O que pode acontecer se uma espécie desaparecer dessa cadeia?\n4. Cite duas ações humanas que podem alterar o equilíbrio de um ecossistema.",activity_type:"Revisão"},
   {id:"sample4",title:"Urbanização e transformação do espaço",stage:"Ensino Fundamental – Anos Finais",grade:"9º ano",subject:"Geografia",term:"3º trimestre",topic:"Urbanização, redes urbanas e desigualdades",skill:"Analisar transformações socioespaciais e suas consequências.",support_text:"A urbanização corresponde ao crescimento da população que vive nas cidades e à expansão do espaço urbano. Esse processo pode ampliar o acesso a serviços, mas também produzir desigualdades.",questions:"1. Explique o que é urbanização.\n2. Diferencie crescimento urbano de planejamento urbano.\n3. Cite dois problemas socioambientais urbanos e suas possíveis causas.\n4. Proponha uma ação do poder público para melhorar a qualidade de vida na cidade.",activity_type:"Fixação"}
  ];
 }
 async function load(){
  let localCatalog=[];
  try{const response=await fetch("./activities.json");if(response.ok)localCatalog=await response.json();}catch(e){console.warn("Catálogo local indisponível",e);}
  if(!db){const saved=readLocal();activities=[...saved,...localCatalog,...(!localCatalog.length?seed():[])];$("#count").textContent=activities.length+" atividades (inclui cadastros deste dispositivo)";render();return;}
  const {data,error}=await db.from("activities").select("id,title,stage,grade,subject,term,topic,skill,support_text,questions,activity_type,created_at").eq("published",true).order("created_at",{ascending:false});
  if(error){activities=localCatalog.length?localCatalog:seed();$("#count").textContent="Catálogo local · banco indisponível";}else{
   const online=data||[];const ids=new Set(online.map(a=>String(a.id)));const saved=readLocal();const allIds=new Set([...online,...localCatalog].map(a=>String(a.id)));activities=[...online,...localCatalog.filter(a=>!ids.has(String(a.id))),...saved.filter(a=>!allIds.has(String(a.id)))];
   $("#count").textContent=activities.length+" atividades disponíveis ("+online.length+" da equipe + "+(activities.length-online.length)+" do catálogo inicial)";
  }
  render();
 }
 function render(){
  const stage=$("#stage").value,grade=$("#grade").value,subject=$("#subject").value,term=$("#term").value,q=$("#search").value.toLowerCase();
  const filtered=activities.filter(a=>(!stage||a.stage===stage)&&(!grade||a.grade===grade)&&(!subject||a.subject===subject)&&(!term||a.term===term)&&(!q||[a.title,a.topic,a.skill,a.subject,a.grade,a.term,a.support_text,a.questions].join(" ").toLowerCase().includes(q)));
  $("#activities").innerHTML=filtered.length?filtered.map(a=>'<article class="activity-card" data-card="'+esc(a.id)+'"><div class="card-tags"><span class="tag">'+esc(a.grade)+'</span><span class="tag">'+esc(a.term)+'</span><span class="tag">'+esc(a.activity_type||"Atividade")+'</span></div><h3>'+esc(a.title)+'</h3><p class="topic">'+esc(a.subject)+' · '+esc(a.topic)+'</p><p>'+esc(a.skill||"Atividade de aprendizagem")+'</p><div class="card-actions"><button class="primary" data-print="'+esc(a.id)+'">Imprimir atividade</button><button class="ghost" data-view="'+esc(a.id)+'">Visualizar</button></div></article>').join(""):'<div class="panel empty">Nenhuma atividade encontrada. Altere os filtros ou cadastre um novo material.</div>';
  $("#count").textContent=filtered.length+" atividade(s) encontrada(s)";
 }
 async function updateAuth(){
  if(!db)return;const {data}=await db.auth.getSession();session=data.session;
  $("#new-activity").textContent=session?"＋ Cadastrar atividade":"Entrar para cadastrar";if($("#activities").children.length)render();
 }
 async function login(){
  if(!db){alert("Configure o Supabase antes de entrar.");return;}
  if(session){await db.auth.signOut();session=null;updateAuth();return;}
  const email=prompt("E-mail cadastrado da equipe pedagógica:");if(!email)return;
  const password=prompt("Senha:");if(!password)return;
  const {data,error}=await db.auth.signInWithPassword({email,password});
  if(error){alert("Não foi possível entrar. Confira o e-mail e a senha.");return;}
  session=data.session;updateAuth();alert("Acesso realizado.");
 }
 function openPrint(a,answers=false){
  const w=window.open("","_blank");if(!w){alert("Permita janelas pop-up para imprimir.");return;}
  const key=answers&&a.answer_key?'<h3>Gabarito do professor</h3><div>'+esc(a.answer_key).replace(/\n/g,"<br>")+'</div>':"";
  w.document.write('<!doctype html><html lang="pt-BR"><meta charset="utf-8"><title>'+esc(a.title)+'</title><style>body{font:12pt Arial;color:#111;margin:18mm;line-height:1.5}h1{text-align:center;font-size:15pt}h2{font-size:14pt;border-bottom:1px solid #555;padding-bottom:6px}.id{display:flex;gap:20px;margin:24px 0 18px}.line{border-bottom:1px solid #333;min-width:130px;flex:1}.meta{font-size:10pt;color:#333}.support{margin:18px 0;white-space:pre-wrap}.questions{white-space:pre-wrap;margin-top:16px}.answer{page-break-before:always;border-top:2px dashed #555;margin-top:40px;padding-top:20px}@media print{button{display:none}}</style><h1>COLÉGIO ESTADUAL JOSÉ LUIZ GORI</h1><p style="text-align:center">Mandaguari – Paraná</p><h2>'+esc(a.title)+'</h2><div class="id"><span>Aluno(a): ______________________________</span><span>Turma: ______</span><span>Data: ___/___/_____</span></div><p class="meta"><b>Componente:</b> '+esc(a.subject)+' &nbsp; <b>Ano/série:</b> '+esc(a.grade)+' &nbsp; <b>Trimestre:</b> '+esc(a.term)+'</p><p class="meta"><b>Conteúdo:</b> '+esc(a.topic)+'</p><p class="meta"><b>Objetivo/habilidade:</b> '+esc(a.skill||"")+'</p><div class="support">'+esc(a.support_text||"")+'</div><div class="questions">'+esc(a.questions||"").replace(/\n/g,"<br>")+'</div><p style="margin-top:35px">Bom trabalho!</p>'+ (answers?'<div class="answer"><h2>Gabarito do professor</h2>'+key+'</div>':"")+'</html>');
  w.document.close();w.focus();setTimeout(()=>w.print(),400);
 }
 $("#activities").addEventListener("click",async e=>{
  const p=e.target.closest("[data-print]");const v=e.target.closest("[data-view]");const g=e.target.closest("[data-answer]");if(!p&&!v&&!g)return;
  const id=(p||v||g).dataset.print||(p||v||g).dataset.view||(p||v||g).dataset.answer;const a=activities.find(x=>String(x.id)===String(id));if(!a)return;if(g){const {data,error}=await db.from("activity_answer_keys").select("answer_key").eq("activity_id",id).single();if(error){alert("Gabarito restrito ao professor que cadastrou a atividade.");return;}openPrint({...a,answer_key:data.answer_key},true);return;}
  if(v){const w=window.open("","_blank");if(!w)return;w.document.write('<html><meta charset="utf-8"><body style="font:15px Arial;max-width:760px;margin:35px auto;line-height:1.6"><h1>'+esc(a.title)+'</h1><p><b>'+esc(a.grade)+' · '+esc(a.subject)+' · '+esc(a.term)+'</b></p><h3>'+esc(a.topic)+'</h3><p>'+esc(a.skill||"")+'</p><p style="white-space:pre-wrap">'+esc(a.support_text||"")+'</p><div style="white-space:pre-wrap">'+esc(a.questions||"")+'</div><button onclick="print()">Imprimir</button></body></html>');w.document.close();}
  else openPrint(a,false);
 });
 ["#stage","#grade","#subject","#term","#search"].forEach(s=>$(s).addEventListener("input",render));
 $("#clear").addEventListener("click",()=>{["#stage","#grade","#subject","#term"].forEach(s=>$(s).value="");$("#search").value="";render();});
 $("#new-activity").addEventListener("click",async()=>{
  if(db&&!session){await login();if(!session)return;}
  $("#activity-form").reset();$("#form-message").textContent=db?"Cadastro conectado ao banco de dados.":"Modo local: o cadastro ficará salvo somente neste navegador.";
  $("#activity-dialog").showModal();
 });
 $("#close-dialog").addEventListener("click",()=>$("#activity-dialog").close());$("#cancel").addEventListener("click",()=>$("#activity-dialog").close());
 $("#activity-form").addEventListener("submit",async e=>{
  e.preventDefault();
  const data=Object.fromEntries(new FormData(e.currentTarget).entries());
  if(!data.title?.trim()||!data.grade||!data.subject||!data.term||!data.topic?.trim()||!data.questions?.trim()){
   $("#form-message").textContent="Preencha título, ano/série, componente, trimestre, conteúdo e questões.";return;
  }
  if(!db){
   const saved=readLocal();data.id="local-"+Date.now();data.stage=data.stage||stageFor(data.grade);data.activity_type=data.activity_type||"Fixação";data.created_at=new Date().toISOString();
   const answerKey=data.answer_key||"";delete data.answer_key;
   if(!writeLocal([data,...saved])){$("#form-message").textContent="Não foi possível gravar neste navegador. Verifique o espaço disponível.";return;}
   $("#activity-dialog").close();await load();alert("Atividade salva neste dispositivo. Para compartilhar com todos os professores, configure o banco de dados Supabase.");return;
  }
  if(!session){$("#form-message").textContent="Entre com uma conta autorizada para salvar no banco compartilhado.";return;}
  const answerKey=data.answer_key||"";delete data.answer_key;data.created_by=session.user.id;data.published=true;
  const {data:created,error}=await db.from("activities").insert(data).select("id").single();
  if(error){$("#form-message").textContent="Não foi possível salvar: "+error.message;return;}
  if(answerKey.trim()){const {error:keyError}=await db.from("activity_answer_keys").insert({activity_id:created.id,created_by:session.user.id,answer_key:answerKey});if(keyError){$("#form-message").textContent="Atividade salva, mas houve erro ao salvar o gabarito: "+keyError.message;return;}}
  $("#activity-dialog").close();await load();alert("Atividade cadastrada e publicada.");
 });
 updateAuth();load();if(db)db.auth.onAuthStateChange(()=>updateAuth());
})();