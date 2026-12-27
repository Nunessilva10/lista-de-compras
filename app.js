"use strict";
// O app guarda tudo no aparelho primeiro e manda pro Supabase quando tem internet.
const API="https://rlaysksxoxwyrwsbihrw.supabase.co/rest/v1/rpc/",KEY="sb_publishable_83n2_h9Vnfbia0Zk3bx7dw_WPJpMB2t",G="lista-casa";
const $=i=>document.getElementById(i),SEC=["Hortifruti","Carnes e frios","Laticínios e ovos","Padaria","Mercearia","Congelados","Bebidas","Higiene","Limpeza","Casa","Pet","Outros"];
const PAL={"Pet":"racao|petisco|areia de gato|tapete higienico|antipulga","Higiene":"sabonete|shampoo|xampu|condicionador|pasta de dente|creme dental|escova de dente|fio dental|desodorante|papel higienico|absorvente|barbear|gilete|cotonete|algodao|fralda|protetor solar|hidratante","Limpeza":"detergente|sabao|amaciante|desinfetante|agua sanitaria|esponja|bombril|palha de aco|multiuso|limpador|alcool|saco de lixo|pano de chao|vassoura|rodo|alvejante|veja|inseticida|lustra","Congelados":"congelad|sorvete|pizza|nugget|hamburguer|lasanha|polpa","Bebidas":"agua mineral|agua de coco|agua com gas|refrigerante|guarana|coca|suco|cerveja|vinho|energetico|whisky|cha gelado|heineken|garrafao|botijao de agua","Laticínios e ovos":"leite em po|leite|queijo|mucarela|mussarela|iogurte|manteiga|margarina|requeijao|creme de leite|ovo|nata|coalhada","Carnes e frios":"carne|frango|peito|asa|linguica|salsicha|presunto|mortadela|bacon|peixe|camarao|costel|porco|picanha|maminha|bife|charque|calabresa|sardinha fresca|tilapia|figado|patinho","Padaria":"pao|bolo|bisnaga|torrada|croissant","Hortifruti":"banana|maca|laranja|limao|mamao|manga|uva|melancia|melao|abacaxi|abacate|goiaba|morango|pera|maracuja|tomate|cebola|alho|batata doce|batata inglesa|batata|cenoura|beterraba|macaxeira|inhame|jerimum|abobora|alface|couve|repolho|brocolis|pimentao|coentro|cebolinha|cheiro verde|pepino|chuchu|quiabo|gengibre|fruta|verdura","Mercearia":"arroz|feijao|macarrao|massa|farinha|cuscuz|flocao|goma|tapioca|acucar|sal|oleo|azeite|vinagre|cafe|achocolatado|aveia|granola|biscoito|bolacha|molho|extrato|maionese|ketchup|mostarda|milho|ervilha|sardinha|atum|tempero|caldo|leite condensado|leite de coco|chocolate|amendoim|gelatina|fermento|cha|mel|adocante|pipoca|batata palha","Casa":"lampada|pilha|fosforo|isqueiro|vela|papel aluminio|filme|papel toalha|guardanapo|copo|prato|filtro|gas|botijao|carvao"};
const COM=["Arroz","Feijão","Café","Açúcar","Óleo","Sal","Macarrão","Cuscuz","Farinha","Leite","Ovos","Pão","Queijo","Manteiga","Frango","Carne moída","Banana","Tomate","Cebola","Alho","Batata","Papel higiênico","Sabonete","Pasta de dente","Detergente","Sabão em pó","Água sanitária","Ração"];
const LS={get:(k,d)=>{try{return JSON.parse(localStorage.getItem(G+k))??d}catch{return d}},set:(k,v)=>{try{localStorage.setItem(G+k,JSON.stringify(v))}catch{}}};
let srv=LS.get("-srv",{}),pend=LS.get("-pend",{}),voo={},ver=LS.get("-ver",0),cod=LS.get("-cod",""),modo=LS.get("-modo",0),ab=null,ant=null,tt,rec,trava,falha=false;
const brl=v=>v.toLocaleString("pt-BR",{style:"currency",currency:"BRL"}),n2=v=>String(Math.round(v*1000)/1000).replace(".",",");
const lim=s=>String(s).normalize("NFD").replace(/[\u0300-\u036f]/g,"").toLowerCase().trim();
const esc=s=>String(s).replace(/[&<>"']/g,c=>"&#"+c.charCodeAt(0)+";"),num=v=>typeof v==="number"&&isFinite(v)&&v>=0?v:0;
const ler=s=>{s=String(s).replace(/[^\d.,]/g,"");if(s.includes(","))s=s.replace(/\./g,"").replace(",",".");const v=parseFloat(s);return isFinite(v)?Math.min(v,99999):0};
const dado=id=>({...srv[id],...voo[id],...pend[id]});
function itens(){return[...new Set([...Object.keys(srv),...Object.keys(voo),...Object.keys(pend)])].map(id=>{const x={id,...dado(id)};x.n=String(x.n||"");x.u=String(x.u||"un");x.q=num(x.q)||1;x.p=num(x.p);x.v=num(x.v);if(!SEC.includes(x.c))x.c="Outros";return x}).filter(x=>x.n&&!x.del)}
function secao(n){const t=" "+lim(n)+" ";let m="Outros",z=0;for(const c in PAL)for(const p of PAL[c].split("|"))if(p.length>z&&t.includes(" "+p)){m=c;z=p.length}return m}
function parte(s){s=s.trim().replace(/^[\-•*☐✓✅]\s*/,"");const m=s.match(/^(\d+(?:[.,]\d+)?)\s*(kg|quilos?|g|gramas|l|litros?|ml|pct|pacotes?|cx|caixas?|latas?|garrafas?|d[uú]zias?|un)?\.?\s+(?:de\s+)?(.+)$/i);
 if(!m)return{n:s,q:1,u:"un"};let u=lim(m[2]||"un");u=/^quilo/.test(u)?"kg":/^litro/.test(u)?"l":/^grama/.test(u)?"g":/^pacote/.test(u)?"pct":/^caixa/.test(u)?"cx":/^lata/.test(u)?"lata":/^garrafa/.test(u)?"garrafa":/^duzia/.test(u)?"dúzia":u;return{n:m[3],q:ler(m[1])||1,u}}
function guarda(){LS.set("-srv",srv);LS.set("-ver",ver);const p={};for(const i of new Set([...Object.keys(voo),...Object.keys(pend)]))p[i]={...voo[i],...pend[i]};LS.set("-pend",p)}
function muda(id,p){pend[id]={...pend[id],...p};guarda();render();envia()}
function anota(txt){const novos=[];for(const s of txt.split(/\n|;|,(?!\d)/)){const d=parte(s);if(!d.n)continue;d.n=(d.n[0].toUpperCase()+d.n.slice(1)).slice(0,80);
  const j=itens().find(x=>lim(x.n)===lim(d.n));
  if(j){const era={on:!!j.on,ok:!!j.ok,q:j.q,u:j.u};novos.push([j.id,era]);muda(j.id,{on:true,ok:false,...(/^\s*\d/.test(s)?{q:d.q,u:d.u}:j.on?{}:{q:j.q})})}
  else{const id="c"+Date.now().toString(36)+Math.random().toString(36).slice(2,6);novos.push([id,{del:true}]);muda(id,{n:d.n,q:d.q,u:d.u,p:0,c:secao(d.n),on:true,ok:false})}}
 if(novos.length)toast(novos.length>1?novos.length+" itens anotados":dado(novos[0][0]).n+" anotado",()=>novos.forEach(([i,p])=>muda(i,p)))}
async function rpc(f,b){const r=await fetch(API+f,{method:"POST",headers:{apikey:KEY,"Content-Type":"application/json"},body:JSON.stringify({p_cod:cod,...b})});if(!r.ok){const e=await r.json().catch(()=>({})),x=new Error(e.message);x.cod=/codigo_invalido/.test(e.message);x.ruim=/dados_invalidos|lista_cheia/.test(e.message);throw x}return r.json()}
let ocupado=false;
async function envia(){if(ocupado||!cod)return;ocupado=true;try{for(;;){const id=Object.keys(pend)[0];if(!id)break;voo[id]=pend[id];delete pend[id];
   try{await rpc("festa_salvar",{p_id:id,p_dados:voo[id],p_por:"casa"});srv[id]={...srv[id],...voo[id]};delete voo[id];guarda()}
   catch(e){const v=voo[id];delete voo[id];if(e.ruim){toast(e.message.includes("cheia")?"A lista chegou no limite de itens.":"Essa mudança não foi aceita.");guarda();render();continue}pend[id]={...v,...pend[id]};guarda();throw e}}
  const r=await rpc("festa_ler",{p_v:ver});if(r.itens&&r.v>=ver){srv=r.itens;ver=r.v;guarda();render()}falha=false}
 catch(e){falha=true;if(e.cod){cod="";LS.set("-cod","");entra("Esse código não abriu a lista. Confere e tenta de novo.")}}finally{ocupado=false;estado()}}
function estado(){const n=Object.keys(pend).length;$("est").textContent=falha||!navigator.onLine?(n?`Sem internet, ${n} pra enviar`:"Sem internet"):""}
function casa(x){const i=esc(x.id);return `<div class="it" data-id="${i}"><button class="nm" data-a="e" id="e-${i}" aria-expanded="${ab===x.id}">${esc(x.n)}<small>${x.p?brl(x.p)+" da última vez, toca pra mudar":"toca pra mudar"}</small></button><div class="qt"><button data-a="-" id="a-${i}" aria-label="Diminuir ${esc(x.n)}">−</button><b>${n2(x.q)}${x.u==="un"?"":" "+esc(x.u)}</b><button data-a="+" id="b-${i}" aria-label="Aumentar ${esc(x.n)}">+</button></div><button class="x" data-a="x" id="x-${i}" aria-label="Tirar ${esc(x.n)}">×</button></div>${ab===x.id?`<form class="ed" data-id="${i}"><label class="in">Nome<input name="n" id="f1" maxlength="80" required value="${esc(x.n)}"></label><label>Quantidade<input name="q" id="f2" inputmode="decimal" value="${n2(x.q)}"></label><label>Unidade<input name="u" id="f3" maxlength="12" value="${esc(x.u)}"></label><label>Preço (R$)<input name="p" id="f4" inputmode="decimal" value="${x.p?n2(x.p):""}"></label><label>Seção<select name="c" id="f5">${SEC.map(c=>`<option${c===x.c?" selected":""}>${c}</option>`).join("")}</select></label><button class="pri">Salvar</button></form>`:""}`}
function merc(x){const i=esc(x.id);return `<div class="it ${x.ok?"ok":""}" data-id="${i}"><button class="mk" role="checkbox" aria-checked="${!!x.ok}" data-a="k" id="k-${i}"><span class="bx"></span><span>${esc(x.n)}<small>${n2(x.q)} ${esc(x.u)}</small></span></button><input class="pr" id="p-${i}" inputmode="decimal" placeholder="R$" aria-label="Preço de cada ${esc(x.n)}" value="${x.p?n2(x.p):""}"></div>`}
const grupo=(a,f)=>SEC.map(c=>{const l=a.filter(x=>x.c===c).sort((p,q)=>p.n.localeCompare(q.n));return l.length?`<section><h2>${c}</h2>${l.map(f).join("")}</section>`:""}).join("");
let baixo=false,sujo=false;
function render(forca){const f=document.activeElement;if(!forca&&(baixo||f&&f.closest("#l")&&f.matches("input,select"))){sujo=true;rodape();return}sujo=false;
 const id=f?.id,t=itens(),a=t.filter(x=>x.on);let h="";
 if(modo){const v=a.filter(x=>!x.ok),k=a.filter(x=>x.ok);h=a.length?(v.length?grupo(v,merc):`<div class="vz"><strong>Pegou tudo</strong><p>Toca em “Terminei a compra” pra limpar a lista.</p></div>`)+(k.length?`<section><h2>No carrinho</h2>${k.map(merc).join("")}</section>`:""):`<div class="vz"><strong>Lista vazia</strong><p>Anota em casa o que tá faltando e abre aqui no mercado.</p></div>`}
 else{h=a.length?grupo(a,casa):`<div class="vz"><strong>Nada faltando por enquanto</strong><p>Escreve ali em cima. Dá pra anotar vários de uma vez: “2 kg arroz, café, leite”.</p></div>`;
  const ja=t.filter(x=>!x.on).sort((p,q)=>q.v-p.v).slice(0,24),tem=new Set(t.map(x=>lim(x.n))),sg=COM.filter(n=>!tem.has(lim(n)));
  if(ja.length)h+=`<h2>Tu já comprou, toca pra anotar de novo</h2><div class="ch">${ja.map(x=>`<button data-n="${esc(x.n)}">${esc(x.n)}</button>`).join("")}</div>`;
  if(sg.length&&ja.length<12)h+=`<h2>Sugestões</h2><div class="ch">${sg.map(n=>`<button data-n="${n}">${n}</button>`).join("")}</div>`}
 $("l").innerHTML=h;if(id&&$(id)&&$(id)!==document.activeElement)$(id).focus({preventScroll:true});rodape()}
function rodape(){const a=itens().filter(x=>x.on),k=a.filter(x=>x.ok),s=l=>l.reduce((t,x)=>t+x.q*x.p,0);$("pe").hidden=!modo||!a.length;$("tot").textContent=`${k.length} de ${a.length} pegos`;const sp=a.filter(x=>!x.p).length;$("inf").textContent=`${brl(s(k))} até agora${sp?`, ${sp} sem preço`:`, lista toda ${brl(s(a))}`}`;$("fim").disabled=!k.length;$("fim").style.opacity=k.length?1:.45;estado()}
function toast(m,un){$("to").firstChild.textContent=m;$("un").hidden=!un;ant=un||null;$("to").hidden=false;clearTimeout(tt);tt=setTimeout(()=>$("to").hidden=true,6000)}
$("l").addEventListener("click",e=>{const b=e.target.closest("button");if(!b)return;if(b.dataset.n)return anota(b.dataset.n);const a=b.dataset.a;if(!a)return;const id=b.closest("[data-id]").dataset.id,x=itens().find(y=>y.id===id);if(!x)return;const st=x.u==="kg"||x.u==="l"?.5:x.u==="g"||x.u==="ml"?100:1;
 if(a==="k")muda(id,{ok:!x.ok});else if(a==="e"){ab=ab===id?null:id;render(true)}else if(a==="x"){const novo=!x.v;muda(id,novo?{del:true}:{on:false,ok:false});toast(x.n+" saiu da lista",()=>muda(id,{on:true,del:false}))}else muda(id,{q:Math.max(st,x.q+(a==="+"?st:-st))})});
$("l").addEventListener("submit",e=>{e.preventDefault();const f=e.target,d=new FormData(f),n=String(d.get("n")).trim();if(!n)return;ab=null;muda(f.dataset.id,{n,q:ler(d.get("q"))||1,u:String(d.get("u")).trim()||"un",p:ler(d.get("p")),c:d.get("c")});render(true)});
$("l").addEventListener("change",e=>{if(e.target.classList.contains("pr"))muda(e.target.closest(".it").dataset.id,{p:ler(e.target.value)})});
$("l").addEventListener("keydown",e=>{if(e.key==="Enter"&&e.target.classList.contains("pr"))e.target.blur()});
$("l").addEventListener("focusout",()=>setTimeout(()=>sujo&&render(),150));
addEventListener("pointerdown",()=>baixo=true,true);for(const v of["pointerup","pointercancel"])addEventListener(v,()=>setTimeout(()=>{baixo=false;sujo&&render()}),true);
$("add").onsubmit=e=>{e.preventDefault();const v=$("n").value.trim();if(!v)return;$("n").value="";anota(v)};
$("un").onclick=()=>{ant&&ant();$("to").hidden=true};
$("fim").onclick=()=>{const k=itens().filter(x=>x.on&&x.ok),v=Date.now();if(!k.length)return;k.forEach(x=>muda(x.id,{on:false,ok:false,v}));toast(k.length+(k.length>1?" itens comprados":" item comprado")+", lista limpa",()=>k.forEach(x=>muda(x.id,{on:true,ok:true,v:x.v})))};
async function tela(){try{if(modo&&!document.hidden)trava=await navigator.wakeLock?.request("screen");else{await trava?.release();trava=null}}catch{}}
const setM=m=>{modo=m;ab=null;LS.set("-modo",m);$("m0").setAttribute("aria-pressed",!m);$("m1").setAttribute("aria-pressed",!!m);$("add").hidden=!!m;render(true);tela();scrollTo(0,0)};$("m0").onclick=()=>setM(0);$("m1").onclick=()=>setM(1);
$("cfg").onclick=()=>$("dg").showModal();$("fe").onclick=()=>$("dg").close();
const copia=async(t,m)=>{try{await navigator.clipboard.writeText(t);toast(m)}catch{toast("Não deu pra copiar neste navegador.")}$("dg").close()};
$("lk").onclick=()=>copia(location.origin+location.pathname+"#"+cod,"Link copiado");
$("wpp").onclick=()=>{const a=itens().filter(x=>x.on);copia("*Lista de compras*\n"+SEC.map(c=>{const l=a.filter(x=>x.c===c);return l.length?`\n*${c}*\n`+l.map(x=>`${x.ok?"✅":"☐"} ${x.n} (${n2(x.q)} ${x.u})`).join("\n")+"\n":""}).join(""),"Copiado. Agora é só colar no WhatsApp.")};
const inst=matchMedia("(display-mode:standalone)").matches||navigator.standalone;$("como").hidden=!!inst;
addEventListener("beforeinstallprompt",e=>{e.preventDefault();rec=e;$("ins").hidden=false;$("como").hidden=true});$("ins").onclick=async()=>{$("dg").close();rec?.prompt();await rec?.userChoice;rec=null;$("ins").hidden=true};
function entra(m){if(m)$("pc").textContent=m;if(!$("dc").open)$("dc").showModal()}
$("dc").addEventListener("cancel",e=>e.preventDefault());
function troca(c){c=decodeURIComponent(c).split("#").pop().trim();if(!c)return;if(c!==LS.get("-dono",c)){srv={};pend={};ver=0}cod=c;LS.set("-cod",c);LS.set("-dono",c);guarda();envia()}
$("fc").onsubmit=e=>{e.preventDefault();$("dc").close();troca($("k").value)};
function hash(){const h=location.hash.slice(1);if(h){history.replaceState(null,"",location.pathname);troca(h)}}
addEventListener("hashchange",hash);
hash();setM(modo?1:0);if(!cod)entra();else envia();
setInterval(()=>{if(!document.hidden)envia()},15000);addEventListener("online",envia);addEventListener("offline",estado);document.addEventListener("visibilitychange",()=>{if(!document.hidden){envia();tela()}});
if("serviceWorker"in navigator)navigator.serviceWorker.register("sw.js").catch(()=>{});navigator.storage?.persist?.().catch(()=>{});
