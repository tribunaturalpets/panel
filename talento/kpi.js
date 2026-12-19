/* Talento humano: registro de resultados de KPI por periodo (se guardan en th_cargos.mediciones, como en el panel de expedientes). */
window.THKPI=(function(){
const css=document.createElement('style');css.textContent=`
.kpic{border:1px solid var(--borde);border-radius:14px;padding:12px 14px;margin-top:12px;background:#fff}
.kpic h3{margin:0 0 2px}.kpitbl td{vertical-align:top}.kpitbl input,.kpitbl select{min-width:0;width:100%}
.kpires{display:flex;flex-wrap:wrap;gap:6px;margin-top:4px}.kpires .chip{cursor:default}
.kpires button{border:0;background:none;color:#a33;cursor:pointer;padding:0 2px;font-size:14px}
`;document.head.appendChild(css);
const PASO={Diaria:1,Semanal:1,Mensual:1,Bimestral:2,Trimestral:3,Semestral:6,Anual:12};
const MESES=['enero','febrero','marzo','abril','mayo','junio','julio','agosto','septiembre','octubre','noviembre','diciembre'];
const K={per:hoyCO().slice(0,7),cargos:[],ok:false};
const corta=k=>k.frecuencia==='Diaria'||k.frecuencia==='Semanal';
const tocaMedir=(k,per)=>{const p=PASO[k.frecuencia]||1;return p===1||((+per.split('-')[1]-1)%p)===p-1;};
const finMes=p=>{const y=+p.slice(0,4),m=+p.slice(5,7);return sumD(m===12?`${y+1}-01-01`:`${y}-${String(m+1).padStart(2,'0')}-01`,-1);};
const mesTxt=p=>{const [y,m]=p.split('-');return `${MESES[+m-1]} ${y}`;};
function semana(f){const d=new Date(f+'T12:00:00Z'),dia=d.getUTCDay()||7;d.setUTCDate(d.getUTCDate()+4-dia);const y=d.getUTCFullYear(),w=Math.ceil(((d-Date.UTC(y,0,1))/864e5+1)/7);return `${y}-W${String(w).padStart(2,'0')}`;}
function lunes(p){const m=String(p).match(/^(\d{4})-W(\d{2})$/);if(!m)return null;const j=new Date(Date.UTC(+m[1],0,4)),d=j.getUTCDay()||7;j.setUTCDate(j.getUTCDate()-d+1+(+m[2]-1)*7);return j.toISOString().slice(0,10);}
const mesDe=p=>{const l=lunes(p);return l?sumD(l,3).slice(0,7):String(p).slice(0,7);};
const perTxt=p=>{if(/^\d{4}-\d{2}-\d{2}$/.test(p))return fCorta(p);const l=lunes(p);if(l)return `Semana del ${fCorta(l)}`;return mesTxt(p);};
const cumpl=(k,v)=>{const m=Number(k.meta),x=Number(v);if(v===''||v==null||isNaN(x)||k.meta===''||k.meta==null||isNaN(m))return null;
  if(k.sentido==='menor'){if(x<=m)return 100+(m?Math.min(50,(m-x)/m*100):0);return m===0?0:m/x*100;}if(m===0)return x>=0?100:0;return x/m*100;};
const sem=p=>p==null?'':p>=100?'ok':p>=80?'pen':'mal';
const meta=k=>`${k.sentido==='menor'?'≤':'≥'} ${k.meta===''||k.meta==null?'—':Number(k.meta).toLocaleString('es-CO')} ${k.unidad||''}`.trim();
const persDe=c=>T.emp.filter(e=>e.estado==='activo'&&e.cargo_id===c.id).sort((a,b)=>nombre(a).localeCompare(nombre(b),'es'));
const medicion=(c,k)=>(c.mediciones||[]).filter(m=>m.kpiId===k.id&&mesDe(m.periodo)===K.per);
const quien=id=>{if(!id)return 'Todo el cargo';const e=empDe(id)||T.emp.find(x=>x.exp_id===id);return e?nombre(e):'Persona retirada';};
async function cargar(){K.cargos=(await q(sb.from('th_cargos').select('id,nombre,area,kpis,mediciones').order('nombre'))||[]).filter(c=>(c.kpis||[]).length);K.ok=true;}
function pendientes(){let n=0;for(const c of K.cargos){if(!persDe(c).length)continue;for(const k of c.kpis)if(tocaMedir(k,K.per)&&!medicion(c,k).length)n++;}return n;}
function vista(){const pend=pendientes();
  $('vista').innerHTML=`<div class="thbar"><button type="button" data-a="kpi-volver">← Cargos y KPI</button><span class="sp"></span><label class="n" style="margin:0;display:flex;gap:6px;align-items:center">Periodo <input type="month" id="kpiPer" value="${K.per}" max="${hoyCO().slice(0,7)}"></label></div>
    <div class="panel"><h2 style="margin:0">Resultados de KPI · ${esc(mesTxt(K.per))}</h2>
    <p class="n">${pend?`<b>${pend} indicador${pend===1?'':'es'}</b> sin resultado en ${esc(mesTxt(K.per))}.`:`Todos los indicadores que tocan en ${esc(mesTxt(K.per))} tienen resultado.`} Registre el resultado de todo el cargo o el de cada persona. Los indicadores diarios y semanales se promedian en el mes.</p>
    ${K.cargos.length?K.cargos.map(c=>{const P=persDe(c);return `<div class="kpic"><h3>${esc(c.nombre)}</h3><p class="n" style="margin:0 0 8px">${esc(c.area||'')}${P.length?` · ${P.length} persona${P.length===1?'':'s'}: ${esc(P.map(nombre).join(', '))}`:' · sin personas asignadas'}</p>
      <div class="scroll"><table class="tbl kpitbl"><thead><tr><th>Indicador</th><th>Meta</th><th>Resultados del periodo</th><th style="min-width:150px">Medido a</th><th style="min-width:130px">${'Periodo'}</th><th style="min-width:90px">Resultado</th><th style="min-width:150px">Observación</th><th></th></tr></thead><tbody>
      ${c.kpis.map(k=>{const ms=medicion(c,k),toca=tocaMedir(k,K.per);return `<tr data-c="${c.id}" data-k="${esc(k.id)}"><td><b>${esc(k.nombre)}</b><small>${esc(k.frecuencia||'Mensual')}${k.formula?' · '+esc(k.formula):''}</small></td><td class="nw">${esc(meta(k))}</td>
        <td>${ms.length?`<div class="kpires">${ms.map(m=>{const p=cumpl(k,m.valor);return `<span class="chip ${sem(p)}" title="${esc(perTxt(m.periodo))}${m.nota?' · '+esc(m.nota):''}">${esc(Number(m.valor).toLocaleString('es-CO'))} ${esc(k.unidad||'')}${p==null?'':' · '+Math.round(Math.min(p,150))+' %'} · ${esc(quien(m.empleadoId))}${corta(k)?' · '+esc(perTxt(m.periodo)):''}</span><button type="button" data-a="kpi-borrar" data-c="${c.id}" data-m="${esc(m.id||'')}" title="Quitar resultado" aria-label="Quitar resultado">×</button>`;}).join('')}</div>`:toca?'<span class="chip pen">Sin medir</span>':'<span class="n" style="margin:0">No toca este mes</span>'}</td>
        <td><select data-f="emp"><option value="">Todo el cargo</option>${P.map(e=>`<option value="${e.id}">${esc(nombre(e))}</option>`).join('')}</select></td>
        <td>${corta(k)?`<input type="date" data-f="per" value="${K.per===hoyCO().slice(0,7)?hoyCO():K.per+'-01'}" min="${K.per}-01" max="${finMes(K.per)}">`:`<span class="n" style="margin:0">${esc(mesTxt(K.per))}</span>`}</td>
        <td><input type="number" step="any" data-f="valor" aria-label="Resultado de ${esc(k.nombre)}"></td><td><input data-f="nota" maxlength="200" placeholder="Opcional"></td><td><button type="button" class="primary" data-a="kpi-guardar">Guardar</button></td></tr>`;}).join('')}</tbody></table></div></div>`;}).join('')
      :'<div class="vacio"><b>No hay cargos con indicadores</b><br>Agregue los KPI en cada cargo y luego registre aquí sus resultados.</div>'}</div>`;
  $('kpiPer').onchange=ev=>{if(ev.target.value){K.per=ev.target.value;vista();}};}
async function guardar(tr){const c=K.cargos.find(x=>x.id===+tr.dataset.c),k=c&&c.kpis.find(x=>String(x.id)===tr.dataset.k);if(!k)return;
  const g=f=>tr.querySelector(`[data-f=${f}]`),v=g('valor').value;if(v===''||isNaN(Number(v))){aviso('Escriba el resultado.',true);return;}
  let per=K.per;if(corta(k)){const f=g('per').value;if(!f||f.slice(0,7)!==K.per){aviso('Elija un día dentro del periodo.',true);return;}per=k.frecuencia==='Semanal'?semana(f):f;}
  const m={id:Math.random().toString(36).slice(2,14),kpiId:k.id,periodo:per,valor:Number(v),empleadoId:g('emp').value||null,nota:g('nota').value.trim()||null,registrado:new Date().toISOString(),por:T.yo.nombre};
  const fr=await q(sb.from('th_cargos').select('mediciones').eq('id',c.id).single());const L=((fr&&fr.mediciones)||[]).filter(x=>!(x.kpiId===m.kpiId&&x.periodo===m.periodo&&(x.empleadoId||null)===m.empleadoId));
  if(L.length<((fr&&fr.mediciones)||[]).length&&!(await confirmar('Reemplazar resultado',`Ya había un resultado de «${k.nombre}» para ${quien(m.empleadoId)} en ${perTxt(per)}. ¿Reemplazarlo?`,'Reemplazar')))return;
  L.push(m);await q(sb.from('th_cargos').update({mediciones:L,actualizado_en:new Date().toISOString()}).eq('id',c.id));c.mediciones=L;aviso('Resultado guardado.');vista();}
async function borrar(cid,mid){const c=K.cargos.find(x=>x.id===+cid);if(!c||!mid)return;if(!(await confirmar('Quitar resultado','¿Quitar este resultado de KPI?','Quitar')))return;
  const fr=await q(sb.from('th_cargos').select('mediciones').eq('id',c.id).single());const L=((fr&&fr.mediciones)||[]).filter(x=>x.id!==mid);
  await q(sb.from('th_cargos').update({mediciones:L,actualizado_en:new Date().toISOString()}).eq('id',c.id));c.mediciones=L;aviso('Resultado quitado.');vista();}
$('vista').addEventListener('click',async ev=>{if(T.tab!=='cargos')return;const b=ev.target.closest('[data-a]');if(!b)return;const a=b.dataset.a;
  try{if(a==='kpi-abrir'){CG.kpi=true;$('vista').innerHTML='<p class="n">Cargando…</p>';await cargar();vista();window.scrollTo(0,0);}
  else if(a==='kpi-volver'){CG.kpi=false;vCargos();}
  else if(a==='kpi-guardar'){b.disabled=true;try{await guardar(b.closest('tr'));}finally{b.disabled=false;}}
  else if(a==='kpi-borrar')await borrar(b.dataset.c,b.dataset.m);}catch(x){}});
return {abrir:async()=>{await cargar();vista();}};
})();
