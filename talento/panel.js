/* Talento humano: Panel de alertas y Disciplinario (procesos con debido proceso).
   Usa los datos de Talento humano (th_*). Las reglas son las mismas del panel de expedientes. */
window.THPANEL=(function(){
const css=document.createElement('style');css.textContent=`
.pnal{display:flex;flex-direction:column;gap:6px;max-height:620px;overflow:auto}
.pnal .al{display:grid;grid-template-columns:4px 1fr auto;gap:10px;align-items:start;padding:9px 10px;border-radius:10px;background:#fafaf7;cursor:pointer;border:1px solid transparent}
.pnal .al:hover,.pnal .al:focus{border-color:var(--borde);outline:none}
.pnal .al .bar{align-self:stretch;border-radius:4px;background:#9aa}
.pnal .al.crit .bar{background:#c0392b}.pnal .al.warn .bar{background:#e0a100}.pnal .al.info .bar{background:#4a7bd0}
.pnal .al b{font-size:14px}.pnal .al small{display:block;color:var(--gris);font-size:13px;margin-top:2px}.pnal .al .cu{font-size:12.5px;color:var(--gris);white-space:nowrap}
.pngrid{display:grid;grid-template-columns:minmax(0,1.6fr) minmax(0,1fr);gap:14px}
@media(max-width:900px){.pngrid{grid-template-columns:1fr}}
.pnkv{display:grid;grid-template-columns:1fr auto;gap:4px 12px;font-size:14px;margin:0}.pnkv dd{margin:0;text-align:right;font-variant-numeric:tabular-nums}
.pnbar{display:grid;grid-template-columns:minmax(0,9em) 1fr 2em;gap:8px;align-items:center;font-size:13.5px;margin:4px 0}
.pnbar .tr{height:8px;border-radius:6px;background:#eee;overflow:hidden}.pnbar .fi{display:block;height:100%;background:var(--azul,#6b3fa0)}
.pnbar span:first-child{overflow:hidden;text-overflow:ellipsis;white-space:nowrap}
.pnclic{cursor:pointer}
.dctl{position:relative;margin:10px 0 0;padding-left:20px;border-left:2px solid var(--borde)}
.dctl .et{position:relative;padding:0 0 14px}
.dctl .et:before{content:'';position:absolute;left:-27px;top:3px;width:12px;height:12px;border-radius:50%;background:var(--azul,#6b3fa0)}
.dctl .et.no:before{background:#fff;border:2px solid var(--borde)}
.dctl .et .cab{display:flex;justify-content:space-between;gap:8px;align-items:center;flex-wrap:wrap}
.dctl .et .tx{font-size:14px;margin-top:3px}.dctl .et .tx small{color:var(--gris)}
.dccard{border:1px solid var(--borde);border-radius:14px;padding:14px;margin-top:12px;background:#fff}
.dcform{border:1px solid var(--borde);border-radius:12px;padding:12px;margin:8px 0;background:#fcfbff}
.dcguia{font-size:13px;color:var(--gris);margin:12px 0 0}
`;document.head.appendChild(css);

const CH={crit:'mal',warn:'pen',info:'vi',ok:'ok',mute:''};
const MESES=['enero','febrero','marzo','abril','mayo','junio','julio','agosto','septiembre','octubre','noviembre','diciembre'];
const DIAS_PREAVISO=35;
const ETAPAS=[['citacion','Citación a descargos'],['descargos','Diligencia de descargos'],['decision','Decisión'],['notificacion','Notificación'],['recurso','Segunda instancia (si apela)']];
const GRAVEDAD=['Leve','Grave','Gravísima'];
const RESULTADOS=['Archivo sin sanción','Llamado de atención escrito','Multa','Suspensión','Terminación con justa causa'];
const MEDIOS=['Entrega personal firmada','Correo electrónico','Correo certificado','Se negó a firmar (con testigos)'];
const P={ok:false,con:[],docs:[],novs:[],disc:[],pre:[],cfg:{diasAlerta:35,smmlv:1750905,auxTransporte:249095}};
const D={sel:null,filtro:'abiertos',nuevo:null,edit:null};

async function cargar(){
  const [c,d,n,di,pr,cf]=await Promise.all([q(sb.from('th_contratos').select('*').order('inicio')),q(sb.from('th_documentos').select('id,empleado_id,categoria,vence').not('vence','is',null)),
    q(sb.from('th_novedades').select('id,empleado_id,tipo,desde').in('tipo',['Examen médico ocupacional','Entrega de dotación'])),q(sb.from('th_disciplinarios').select('*')),
    sb.from('preavisos').select('empleado_id,contrato_id,email,enviado_en'),q(sb.from('th_config').select('clave,valor'))]);
  P.con=c||[];P.docs=d||[];P.novs=n||[];P.disc=di||[];P.pre=(pr&&pr.data)||[];(cf||[]).forEach(x=>{P.cfg[x.clave]=x.valor;});
  if(!V.ok)await cargarVacTH();P.ok=true;}
const activos=()=>T.emp.filter(e=>e.estado==='activo');
const contratosE=e=>P.con.filter(c=>c.empleado_id===e.id&&!c.es_otrosi);
const vig=e=>{const l=contratosE(e);return l[l.length-1]||null;};
function renov(e){const c=contratosE(e);let n=0;for(let i=c.length-1;i>=0;i--){if(c[i].tipo==='Término fijo')n++;else break;}return Math.max(0,n-1);}
function finPrueba(e){if(e.periodo_prueba_fin)return e.periodo_prueba_fin;if(!e.fecha_ingreso)return null;const c0=contratosE(e)[0];let dias=60;
  if(c0&&c0.tipo==='Término fijo'&&c0.fin){const dur=diasEntre(c0.inicio||e.fecha_ingreso,c0.fin)+1;if(dur<360)dias=Math.min(60,Math.floor(dur/5));}
  if(c0&&(c0.tipo==='Aprendizaje SENA'||c0.tipo==='Prestación de servicios'))return null;return sumD(e.fecha_ingreso,dias);}
const aplicaAux=e=>Number(e.salario)>0&&Number(e.salario)<=2*Number(P.cfg.smmlv);
function proxDotacion(){const t=hoyCO(),y=+t.slice(0,4),f=[`${y}-04-30`,`${y}-08-31`,`${y}-12-20`,`${y+1}-04-30`],prox=f.find(x=>x>=t),i=f.indexOf(prox);return {prox,prev:i>0?f[i-1]:`${y-1}-12-20`};}
function dotPend(){const {prox,prev}=proxDotacion();return activos().filter(e=>e.fecha_ingreso&&aplicaAux(e)&&diasEntre(e.fecha_ingreso,prox)>=90&&!P.novs.some(n=>n.empleado_id===e.id&&n.tipo==='Entrega de dotación'&&n.desde>prev));}
/* Preaviso: se identifica cada contrato con el id del expediente si viene de allá, o con el id de Talento.
   Mientras el envío diario (Make) no lea Talento (th_config preavisoTalento distinto de true), los contratos creados solo en Talento quedan como alerta manual. */
const pvId=(e,c)=>[e.exp_id||e.id,c.exp_ref||c.id];
const preAuto=c=>!!c.exp_ref||P.cfg.preavisoTalento===true||P.cfg.preavisoTalento==='true';
function preaviso(e,c){if(!c||c.tipo!=='Término fijo'||!c.fin)return null;const t=hoyCO(),envio=sumD(c.fin,-DIAS_PREAVISO),limite=sumD(c.fin,-30),[ei,ci]=pvId(e,c);
  const pv=P.pre.find(p=>p.empleado_id===ei&&p.contrato_id===ci);
  if(pv)return {k:'enviado',txt:`Preaviso de no renovación enviado el ${fCorta(pv.enviado_en.slice(0,10))} a ${pv.email}`};
  if(!preAuto(c))return null;
  if(c.sin_preaviso)return {k:'excluido'};
  if(t>limite)return {k:'tarde',txt:`No se envió preaviso y ya pasó el plazo (${fCorta(limite)}): el contrato se prorroga por un periodo igual`};
  if(!/@/.test(e.email||''))return {k:'sincorreo'};
  return {k:'programado',txt:`El preaviso de no renovación se enviará automáticamente ${t>=envio?'en el próximo envío diario':'el '+fCorta(envio)} a ${e.email}`};}
const estadoDisc=p=>{if(p.clase!=='proceso')return {txt:'Registrado',n:'mute',fin:true};
  if(p.recurso&&p.recurso.resultado==='Pendiente')return {txt:'En segunda instancia',n:'info'};
  if(p.notificacion)return {txt:'Cerrado',n:'ok',fin:true};if(p.decision)return {txt:'Decidido · falta notificar',n:'warn'};
  if(p.descargos)return {txt:'Pendiente de decisión',n:'warn'};if(p.citacion)return {txt:`Descargos el ${fCorta(p.citacion.fechaDescargos)}`,n:'info'};
  return {txt:'Abierto · falta citar',n:'warn'};};
const abiertos=()=>P.disc.filter(p=>p.clase==='proceso'&&!estadoDisc(p).fin&&(empDe(p.empleado_id)||{}).estado==='activo');
function habiles(a,b){if(!a||!b)return null;let n=0;for(let f=sumD(a,1);f<b;f=sumD(f,1)){const w=new Date(f+'T12:00:00Z').getUTCDay();if(w!==6&&esHabil(f))n++;}return n;}  // lunes a viernes sin festivos

function alertasDe(e){const out=[],t=hoyCO(),dA=Number(P.cfg.diasAlerta)||35;if(e.estado!=='activo')return out;
  const c=vig(e);
  if(c&&c.tipo==='Término fijo'&&c.fin){const pre=sumD(c.fin,-30),dPre=diasEntre(t,pre),dFin=diasEntre(t,c.fin),r=renov(e),ep=preaviso(e,c),envio=sumD(c.fin,-DIAS_PREAVISO);
    const nota=r>=3?' Ya lleva 3 renovaciones: la siguiente debe ser por mínimo 1 año.':'';
    if(dFin<0)out.push({n:'crit',tipo:'Contrato vencido sin registrar',fecha:c.fin,txt:`Terminó el ${fCorta(c.fin)}. Registra la renovación o el retiro.`});
    else if(ep&&ep.k==='enviado'){if(dFin<=15)out.push({n:'info',tipo:'Termina contrato con preaviso enviado',fecha:c.fin,txt:`${ep.txt}. Prepara liquidación, examen médico de egreso y paz y salvo.`});}
    else if(ep&&ep.k==='sincorreo'){if(dPre<=dA)out.push({n:diasEntre(t,envio)<=7?'crit':'warn',tipo:'Sin correo para el preaviso',fecha:envio,txt:`Agrega el correo en la ficha antes del ${fCorta(envio)} para que salga el preaviso de no renovación. Vence el ${fCorta(c.fin)}.`});}
    else if(ep&&ep.k==='tarde')out.push({n:'crit',tipo:'Preaviso no enviado',fecha:c.fin,txt:`${ep.txt}.${nota}`});
    else if(ep&&ep.k==='programado'){if(dPre<=dA)out.push({n:'info',tipo:'Preaviso automático programado',fecha:envio,txt:`${ep.txt}. Vence el ${fCorta(c.fin)}. Si lo vas a renovar, márcalo en Contratos.`});}
    else if(dPre<0)out.push({n:'crit',tipo:'Preaviso vencido',fecha:c.fin,txt:`El preaviso era hasta el ${fCorta(pre)}. Si no se entregó, el contrato se prorroga por un periodo igual.${nota}`});
    else if(dPre<=dA)out.push({n:dPre<=10?'crit':'warn',tipo:'Decidir renovación',fecha:pre,txt:`Preaviso a más tardar el ${fCorta(pre)} (faltan ${dPre} días). Vence el ${fCorta(c.fin)}.${nota}`});}
  const fp=finPrueba(e);if(fp){const d=diasEntre(t,fp);if(d>=0&&d<=20)out.push({n:'warn',tipo:'Termina el periodo de prueba',fecha:fp,txt:`Evaluar desempeño antes del ${fCorta(fp)} (faltan ${d} días).`});}
  for(const k of P.con.filter(x=>x.empleado_id===e.id))if(!k.archivo)out.push({n:'info',tipo:k.es_otrosi?'Otrosí sin documento firmado':'Contrato sin documento firmado',fecha:k.inicio,txt:`${k.tipo||'Contrato'} desde ${fCorta(k.inicio)}: sube el PDF firmado.`});
  const ex=P.novs.filter(n=>n.empleado_id===e.id&&n.tipo==='Examen médico ocupacional'&&n.desde).map(n=>n.desde).sort().pop();
  if(ex){if(diasEntre(ex,t)>365)out.push({n:'warn',tipo:'Examen médico periódico vencido',fecha:sumD(ex,365),txt:`El último examen fue el ${fCorta(ex)}.`});}
  else if(e.fecha_ingreso&&diasEntre(e.fecha_ingreso,t)>30)out.push({n:'info',tipo:'Sin examen médico registrado',fecha:e.fecha_ingreso,txt:'Registra el examen de ingreso o el último periódico en Novedades.'});
  for(const d of P.docs.filter(x=>x.empleado_id===e.id)){const dd=diasEntre(t,d.vence);if(dd<0)out.push({n:'crit',tipo:`${d.categoria} vencido`,fecha:d.vence,txt:`Venció el ${fCorta(d.vence)}.`});else if(dd<=30)out.push({n:'warn',tipo:`${d.categoria} por vencer`,fecha:d.vence,txt:`Vence el ${fCorta(d.vence)} (faltan ${dd} días).`});}
  const r=resumenTH(e);if(r.nPend>=2)out.push({n:'warn',tipo:'Vacaciones acumuladas',fecha:'',txt:`Tiene ${hN(r.pend)} días hábiles pendientes de ${r.nPend} periodos cumplidos.`});
  if(!e.cargo_id)out.push({n:'info',tipo:'Sin cargo asignado',fecha:'',txt:'Asígnale un cargo en Equipo y jerarquía para que tenga horario base, jornada y KPI.'});
  for(const p of P.disc.filter(x=>x.empleado_id===e.id&&x.clase==='proceso'&&!estadoDisc(x).fin)){const ini=p.fecha_conocimiento||p.fecha_hechos;
    if(!p.decision&&ini&&diasEntre(ini,t)>30)out.push({n:'warn',tipo:'Proceso disciplinario lento',fecha:ini,txt:`Han pasado ${diasEntre(ini,t)} días desde que se conocieron los hechos sin decisión. Por inmediatez conviene cerrarlo pronto.`,disc:true});
    if(!p.citacion)out.push({n:'info',tipo:'Proceso disciplinario sin citación',fecha:ini,txt:'Entrega la citación a descargos con los hechos, las faltas y las pruebas.',disc:true});
    else if(!p.descargos){const fd=p.citacion.fechaDescargos,dd=fd?diasEntre(t,fd):null;
      if(dd!==null&&dd<0)out.push({n:'crit',tipo:'Descargos sin registrar',fecha:fd,txt:`La diligencia era el ${fCorta(fd)}. Registra el acta o si no asistió.`,disc:true});
      else if(dd!==null&&dd<=3)out.push({n:'info',tipo:'Diligencia de descargos próxima',fecha:fd,txt:`${fCorta(fd)}${p.citacion.hora?' a las '+p.citacion.hora:''}.`,disc:true});}
    else if(!p.decision)out.push({n:'warn',tipo:'Decisión disciplinaria pendiente',fecha:p.descargos.fecha,txt:`Los descargos fueron el ${fCorta(p.descargos.fecha)}. Falta la decisión motivada.`,disc:true});
    else if(!p.notificacion)out.push({n:'warn',tipo:'Decisión disciplinaria sin notificar',fecha:p.decision.fecha,txt:`Se decidió «${p.decision.resultado}» el ${fCorta(p.decision.fecha)}.`,disc:true});}
  return out;}
const RANK={crit:0,warn:1,info:2};
const todas=()=>activos().flatMap(e=>alertasDe(e).map(x=>({...x,e}))).sort((x,y)=>RANK[x.n]-RANK[y.n]||(x.fecha||'9').localeCompare(y.fecha||'9'));

/* ===== Panel ===== */
function vPanel(){const act=activos(),al=todas(),t=hoyCO(),crit=al.filter(a=>a.n==='crit').length;
  const venc90=act.filter(e=>{const c=vig(e);return c&&c.tipo==='Término fijo'&&c.fin&&c.fin>=t&&diasEntre(t,c.fin)<=90;}).length;
  const nomina=act.reduce((s,e)=>s+(Number(e.salario)||0),0),porArea={};act.forEach(e=>{const k=e.area||'Sin área';porArea[k]=(porArea[k]||0)+1;});const maxA=Math.max(1,...Object.values(porArea));
  const porTipo={};act.forEach(e=>{const c=vig(e),k=c?c.tipo:'Sin contrato';porTipo[k]=(porTipo[k]||0)+1;});
  const mes=+t.slice(5,7),cumple=act.filter(e=>e.fecha_nacimiento&&+e.fecha_nacimiento.slice(5,7)===mes).sort((a,b)=>a.fecha_nacimiento.slice(8)<b.fecha_nacimiento.slice(8)?-1:1);
  const {prox}=proxDotacion(),dot=dotPend(),ab=abiertos();
  const enVac=act.map(e=>({e,r:resumenTH(e)})).filter(x=>x.r.ahora),proxVac=act.map(e=>({e,r:resumenTH(e)})).filter(x=>x.r.prox&&diasEntre(t,x.r.prox.desde)<=30).sort((a,b)=>a.r.prox.desde<b.r.prox.desde?-1:1);
  const sinCargo=act.filter(e=>!e.cargo_id).length,sinJefe=act.filter(e=>!e.jefe_id).length;
  $('vista').innerHTML=`<div class="thbar"><h2 class="saludo" style="margin:0">Panel</h2><span class="sp"></span><span class="n" style="margin:0">${fMedia(t)}</span></div>
    <div class="vkp"><div><small>Personal activo</small><b>${act.length}</b><small>${T.emp.length-act.length} retirados en el archivo</small></div>
      <div><small>Alertas urgentes</small><b style="color:${crit?'#c0392b':'inherit'}">${crit}</b><small>${al.length} alertas abiertas en total</small></div>
      <div><small>Contratos fijos que vencen</small><b>${venc90}</b><small>en los próximos 90 días</small></div>
      <div><small>Salarios básicos / mes</small><b>${cop(nomina)}</b><small>sin prestaciones ni aportes</small></div></div>
    <div class="pngrid"><div class="panel"><h3 style="margin-top:0">Qué hay que atender</h3><div class="pnal">${al.length?al.slice(0,60).map(a=>`<div class="al ${a.n}" data-a="${a.disc?'pn-disc':'ver'}" data-id="${a.e.id}" tabindex="0" role="button"><span class="bar"></span><div><b>${esc(a.tipo)} · ${esc(nombre(a.e))}</b><small>${esc(a.txt)}</small></div><span class="cu">${a.fecha?fCorta(a.fecha):''}</span></div>`).join('')+(al.length>60?`<p class="n">…y ${al.length-60} más.</p>`:''):'<div class="vacio"><b>Todo al día</b><br>No hay contratos, periodos de prueba ni documentos por vencer.</div>'}</div></div>
    <div>
      <div class="panel"><h3 style="margin-top:0">Vacaciones</h3><dl class="pnkv"><dt>De vacaciones hoy</dt><dd>${enVac.length}</dd><dt>Salen en los próximos 30 días</dt><dd>${proxVac.length}</dd></dl>
        ${enVac.concat(proxVac).length?`<p class="n" style="margin:8px 0 0">${enVac.map(x=>`${esc(nombre(x.e))} (hasta el ${fCorta(x.r.ahora.hasta)})`).concat(proxVac.map(x=>`${esc(nombre(x.e))} (desde el ${fCorta(x.r.prox.desde)})`)).join(' · ')}</p>`:''}
        <p style="margin:8px 0 0"><button type="button" data-a="pn-ir" data-id="vacaciones">Ver vacaciones →</button></p></div>
      <div class="panel pnclic" data-a="pn-ir" data-id="disciplinario"><h3 style="margin-top:0">Disciplinario</h3><dl class="pnkv"><dt>Procesos abiertos</dt><dd style="color:${ab.length?'#b07800':'inherit'}">${ab.length}</dd></dl></div>
      <div class="panel"><h3 style="margin-top:0">Próxima dotación</h3><b style="font-size:19px">${fMedia(prox)}</b><p class="n" style="margin:4px 0 0">${dot.length} ${dot.length===1?'persona pendiente':'personas pendientes'} de entrega (salario hasta 2 SMMLV y 3 meses de antigüedad)${dot.length?': '+dot.slice(0,8).map(e=>esc(nombre(e))).join(', ')+(dot.length>8?'…':''):''}</p></div>
      <div class="panel pnclic" data-a="pn-ir" data-id="equipo"><h3 style="margin-top:0">Equipo</h3><dl class="pnkv"><dt>Sin cargo asignado</dt><dd>${sinCargo}</dd><dt>Sin jefe inmediato</dt><dd>${sinJefe}</dd><dt>Con usuario de la app</dt><dd>${act.filter(e=>e.usuario_id).length}</dd></dl></div>
      <div class="panel"><h3 style="margin-top:0">Personal por área</h3>${Object.entries(porArea).sort((a,b)=>b[1]-a[1]).map(([k,n])=>`<div class="pnbar"><span title="${esc(k)}">${esc(k)}</span><span class="tr"><span class="fi" style="width:${n/maxA*100}%"></span></span><span>${n}</span></div>`).join('')}
        <p style="margin:10px 0 0">${Object.entries(porTipo).map(([k,n])=>`<span class="chip vi">${esc(k)} · ${n}</span>`).join(' ')}</p></div>
      <div class="panel"><h3 style="margin-top:0">Cumpleaños de ${MESES[mes-1]}</h3>${cumple.length?`<dl class="pnkv">${cumple.map(e=>`<dt>${esc(nombre(e))}</dt><dd>${+e.fecha_nacimiento.slice(8)} ${MESES[mes-1].slice(0,3)}</dd>`).join('')}</dl>`:'<p class="n" style="margin:0">Nadie cumple años este mes.</p>'}</div>
    </div></div>`;}

/* ===== Disciplinario ===== */
const fechaP=p=>p.fecha_hechos||p.fecha||'';
function vDisc(){if(D.sel&&empDe(D.sel))return vDiscPersona();D.sel=null;
  const filas=P.disc.filter(p=>D.filtro==='todos'||(p.clase==='proceso'&&!estadoDisc(p).fin)).sort((a,b)=>fechaP(b).localeCompare(fechaP(a)));
  const ab=abiertos(),cnt=s=>ab.filter(p=>estadoDisc(p).txt.startsWith(s)).length;
  $('vista').innerHTML=`<div class="thbar"><h2 class="saludo" style="margin:0">Disciplinario</h2><span class="sp"></span><select id="dcEmp" aria-label="Empleado"><option value="">Elegir empleado…</option>${activos().sort((a,b)=>nombre(a).localeCompare(nombre(b),'es')).map(e=>`<option value="${e.id}">${esc(nombre(e))}</option>`).join('')}</select><button type="button" class="primary" data-a="dc-ir">Abrir su historia</button></div>
    <div class="vkp"><div><small>Procesos abiertos</small><b>${ab.length}</b></div><div><small>Por citar</small><b>${cnt('Abierto')}</b></div><div><small>Decisión pendiente</small><b>${cnt('Pendiente')}</b></div><div><small>Por notificar</small><b>${cnt('Decidido')}</b></div></div>
    <div class="panel"><div class="thfiltros"><select id="dcFil" aria-label="Qué mostrar"><option value="abiertos"${D.filtro!=='todos'?' selected':''}>Procesos abiertos</option><option value="todos"${D.filtro==='todos'?' selected':''}>Toda la historia</option></select></div>
    ${filas.length?`<div class="scroll"><table class="tbl"><thead><tr><th>Empleado</th><th>Registro</th><th>Hechos o motivo</th><th>Estado</th></tr></thead><tbody>${filas.map(p=>{const e=empDe(p.empleado_id)||{},st=estadoDisc(p);
      return `<tr class="clic" data-a="dc-ver" data-id="${p.empleado_id}"><td><b>${esc(nombre(e))}</b><small>${esc((cargoDe(e.cargo_id)||{}).nombre||e.cargo||'')}</small></td><td>${p.clase==='proceso'?'Proceso · '+esc(p.gravedad||''):'Llamado de atención '+esc((p.modalidad||'').toLowerCase())}${p.decision?`<small>${esc(p.decision.resultado)}</small>`:''}</td>
      <td style="max-width:28em">${esc((p.hechos||p.motivo||'').slice(0,140))}<small>${fCorta(fechaP(p))}</small></td><td><span class="chip ${CH[st.n]}">${esc(st.txt)}</span></td></tr>`;}).join('')}</tbody></table></div>`
      :`<div class="vacio"><b>${D.filtro==='todos'?'Sin registros disciplinarios':'No hay procesos abiertos'}</b><br>Elige un empleado arriba para registrar un llamado de atención o abrir un proceso.</div>`}</div>
    <p class="dcguia">Guía del debido proceso (art. 115 CST, Ley 2466 de 2025): comunicar por escrito los hechos y las faltas, trasladar todas las pruebas, dar mínimo 5 días hábiles para los descargos, permitir que vaya acompañado, decidir de forma motivada y proporcional, notificar y, si la estructura lo permite, ofrecer segunda instancia. Valídalo con el Reglamento Interno y el asesor laboral.</p>`;
  $('dcFil').onchange=ev=>{D.filtro=ev.target.value;vDisc();};}
const archIn=(actual)=>`<label class="w2">${actual?'Reemplazar documento':'Documento firmado'}<input type="file" name="file" accept=".pdf,.jpg,.jpeg,.png,.webp">${actual?`<small class="thsub">Si lo deja vacío se conserva ${esc(actual.nombre||'el actual')}</small>`:''}</label>`;
const habTxt=(a,b)=>{const h=habiles(a,b);return h===null?'':h>=5?`${h} días hábiles de plazo`:`<b style="color:#c0392b">Solo ${h} días hábiles: la ley exige mínimo 5</b>`;};
function formEtapa(p,k){const v=p[k]||{},op=(arr,sel)=>arr.map(x=>`<option${x===sel?' selected':''}>${esc(x)}</option>`).join('');
  const pie=`<div class="thbar"><span class="sp"></span><button type="button" data-a="dc-cancelar">Cancelar</button><button class="primary" type="submit">Guardar</button></div>`;
  const ab=`<form class="dcform" id="dcEt" data-p="${p.id}" data-g="${k}"><div class="thgrid">`;
  if(k==='citacion'){let s=hoyCO(),n=0;while(n<6){s=sumD(s,1);const w=new Date(s+'T12:00:00Z').getUTCDay();if(w!==6&&esHabil(s))n++;}
    return ab+`<label>Fecha de entrega de la citación<input type="date" name="fecha" required value="${esc(v.fecha||hoyCO())}"></label>
      <label>Fecha de la diligencia<input type="date" name="fechaDescargos" required value="${esc(v.fechaDescargos||s)}"><small class="thsub" id="dcHab">${habTxt(v.fecha||hoyCO(),v.fechaDescargos||s)}</small></label>
      <label>Hora<input type="time" name="hora" value="${esc(v.hora||'09:00')}"></label><label class="wall">Lugar<input name="lugar" value="${esc(v.lugar||'Oficina administrativa, planta Dosquebradas')}"></label>
      <label class="wall">Pruebas que se le trasladan<textarea name="pruebas" rows="3" required placeholder="Ej.: informe del coordinador del 20 de octubre, registro de ingreso, fotografías">${esc(v.pruebas||'')}</textarea></label>${archIn(v.archivo)}</div>
      <p class="n" style="margin:6px 0 0">La ley exige mínimo 5 días hábiles entre la citación y la diligencia. El trabajador puede ir acompañado y debe conocer todas las pruebas.</p>${pie}</form>`;}
  if(k==='descargos')return ab+`<label>Fecha<input type="date" name="fecha" required value="${esc(v.fecha||(p.citacion&&p.citacion.fechaDescargos)||hoyCO())}"></label>
      <label>Asistencia<select name="asistio">${op(['Asistió','No asistió','Asistió y se negó a firmar el acta'],v.asistio)}</select></label><label>Acompañantes<input name="acompanantes" value="${esc(v.acompanantes||'')}" placeholder="Nombres o «ninguno»"></label>
      <label class="wall">Resumen de lo que dijo el trabajador<textarea name="resumen" rows="3">${esc(v.resumen||'')}</textarea></label>${archIn(v.archivo)}</div>${pie}</form>`;
  if(k==='decision')return ab+`<label>Fecha de la decisión<input type="date" name="fecha" required value="${esc(v.fecha||hoyCO())}"></label><label>Decisión<select name="resultado" id="dcRes">${op(RESULTADOS,v.resultado)}</select></label>
      <label class="dcSusp" ${v.resultado==='Suspensión'?'':'hidden'}>Días de suspensión<input type="number" name="dias" min="1" max="60" value="${esc(v.dias||'')}"></label>
      <label class="dcSusp" ${v.resultado==='Suspensión'?'':'hidden'}>Desde<input type="date" name="desde" value="${esc(v.desde||'')}"></label><label class="dcSusp" ${v.resultado==='Suspensión'?'':'hidden'}>Hasta<input type="date" name="hasta" value="${esc(v.hasta||'')}"></label>
      <label class="wall">Motivación<textarea name="motivacion" rows="4" required placeholder="Hechos probados, pruebas valoradas, descargos del trabajador, norma incumplida y por qué la sanción es proporcional">${esc(v.motivacion||'')}</textarea></label>${archIn(v.archivo)}</div>
      <p class="n" style="margin:6px 0 0">La decisión debe ser razonada y proporcional. Una suspensión no puede pasar de 8 días la primera vez ni de 2 meses en reincidencia (art. 112 CST), y la sanción debe estar en el Reglamento Interno. Una suspensión queda también como novedad de nómina.</p>${pie}</form>`;
  if(k==='notificacion')return ab+`<label>Fecha<input type="date" name="fecha" required value="${esc(v.fecha||hoyCO())}"></label><label>Medio<select name="medio">${op(MEDIOS,v.medio)}</select></label>${archIn(v.archivo)}</div>${pie}</form>`;
  if(k==='recurso')return ab+`<label>Fecha en que lo presentó<input type="date" name="fecha" required value="${esc(v.fecha||hoyCO())}"></label><label>Resultado<select name="resultado">${op(['Pendiente','Confirma la decisión','Modifica la decisión','Revoca la decisión'],v.resultado)}</select></label>
      <label>Fecha del resultado<input type="date" name="fechaResultado" value="${esc(v.fechaResultado||'')}"></label><label class="wall">Quién resolvió y por qué<textarea name="nota" rows="2">${esc(v.nota||'')}</textarea></label>${archIn(v.archivo)}</div>${pie}</form>`;
  return '';}
function resumenEt(p,k){const v=p[k];if(!v)return '';const l=[];
  if(k==='citacion'){l.push(`Entregada el ${fCorta(v.fecha)} · diligencia el ${fCorta(v.fechaDescargos)}${v.hora?' a las '+esc(v.hora):''}${v.lugar?' · '+esc(v.lugar):''}`);const h=habiles(v.fecha,v.fechaDescargos);if(h!==null)l.push(`<span class="chip ${h>=5?'ok':'mal'}">${h} días hábiles de plazo</span>`);if(v.pruebas)l.push(`<small>Pruebas: ${esc(v.pruebas)}</small>`);}
  if(k==='descargos'){l.push(`${fCorta(v.fecha)} · ${esc(v.asistio||'')}${v.acompanantes?' · acompañado por '+esc(v.acompanantes):''}`);if(v.resumen)l.push(`<small>${esc(v.resumen)}</small>`);}
  if(k==='decision'){l.push(`${fCorta(v.fecha)} · <b>${esc(v.resultado)}</b>${v.resultado==='Suspensión'&&v.dias?` por ${esc(v.dias)} días${v.desde?` (${fCorta(v.desde)} a ${fCorta(v.hasta)})`:''}`:''}`);if(v.motivacion)l.push(`<small>${esc(v.motivacion)}</small>`);}
  if(k==='notificacion')l.push(`${fCorta(v.fecha)} · ${esc(v.medio||'')}`);
  if(k==='recurso')l.push(`Presentado el ${fCorta(v.fecha)} · ${esc(v.resultado||'')}${v.fechaResultado?' el '+fCorta(v.fechaResultado):''}${v.nota?` · <small>${esc(v.nota)}</small>`:''}`);
  return l.map(x=>`<div class="tx">${x}</div>`).join('');}
const verDoc=(a,pid,k)=>a&&a.id?`<button type="button" class="arch" data-a="dc-arch" data-p="${pid}" data-g="${k}">📎 ${esc((a.nombre||'Ver').length>28?a.nombre.slice(0,26)+'…':a.nombre||'Ver')}</button>`:'';
function tarjeta(e,p){const st=estadoDisc(p),ed=D.edit&&D.edit.pid===p.id?D.edit.k:null;
  if(p.clase!=='proceso')return `<div class="dccard"><div class="thbar" style="margin:0"><b>Llamado de atención ${esc((p.modalidad||'').toLowerCase())}</b><span class="sp"></span>${verDoc(p.archivo,p.id,'llamado')}<button type="button" data-a="dc-borrar" data-p="${p.id}">Quitar</button></div>
    <div class="n" style="margin:2px 0">${fCorta(p.fecha)}</div><div>${esc(p.motivo||'')}</div></div>`;
  const sig=ETAPAS.slice(0,4).find(([k])=>!p[k]),pasos=ETAPAS.filter(([k])=>k!=='recurso'||p.recurso||p.notificacion);
  return `<div class="dccard"><div class="thbar" style="margin:0"><b>Proceso disciplinario</b><span class="chip ${CH[st.n]}">${esc(st.txt)}</span>${p.gravedad?`<span class="chip">${esc(p.gravedad)}</span>`:''}<span class="sp"></span><button type="button" data-a="dc-borrar" data-p="${p.id}">Eliminar</button></div>
    <div class="n" style="margin:2px 0">Hechos del ${fCorta(p.fecha_hechos)} · conocidos el ${fCorta(p.fecha_conocimiento)}</div><div>${esc(p.hechos||'')}</div>${p.faltas?`<div class="n" style="margin:4px 0 0">Faltas: ${esc(p.faltas)}</div>`:''}
    <div class="dctl">${pasos.map(([k,l])=>{const hecho=!!p[k];return `<div class="et ${hecho?'':'no'}"><div class="cab"><b>${esc(l)}</b><span>${hecho?verDoc(p[k].archivo,p.id,k):''}${hecho&&ed!==k?` <button type="button" data-a="dc-etapa" data-p="${p.id}" data-g="${k}">Editar</button>`:''}${!hecho&&ed!==k&&(k===(sig&&sig[0])||k==='recurso')?` <button type="button" class="primary" data-a="dc-etapa" data-p="${p.id}" data-g="${k}">Registrar</button>`:''}</span></div>
      ${ed===k?formEtapa(p,k):hecho?resumenEt(p,k):`<div class="tx"><small>${k==='recurso'?'Solo si el trabajador apela la decisión.':'Pendiente'}</small></div>`}</div>`;}).join('')}</div>
    ${p.decision&&p.decision.resultado==='Terminación con justa causa'&&e.estado!=='retirado'?`<div class="pend" style="margin-top:6px"><span>Registra la salida en la pestaña Retiro de la ficha con el motivo «Terminación con justa causa».</span><button type="button" data-a="dc-retiro" data-id="${e.id}">Ir a Retiro</button></div>`:''}</div>`;}
function vDiscPersona(){const e=empDe(D.sel),L=P.disc.filter(p=>p.empleado_id===e.id).sort((a,b)=>fechaP(b).localeCompare(fechaP(a))),n=D.nuevo;
  $('vista').innerHTML=`<div class="thbar"><button type="button" data-a="dc-volver">← Disciplinario</button><span class="sp"></span><button type="button" data-a="ver" data-id="${e.id}">Ver expediente</button></div>
    <div class="panel"><h2 style="margin:0">${esc(nombre(e))}</h2><p class="n" style="margin:2px 0 10px">${esc((cargoDe(e.cargo_id)||{}).nombre||e.cargo||'Sin cargo')}${e.area?' · '+esc(e.area):''}</p>
    <div class="thbar"><button type="button" class="${n==='proceso'?'primary':''}" data-a="dc-nuevo" data-c="proceso">+ Abrir proceso disciplinario</button><button type="button" class="${n==='llamado'?'primary':''}" data-a="dc-nuevo" data-c="llamado">+ Registrar llamado de atención</button></div>
    ${n==='proceso'?`<form class="dcform" id="dcNuevo" data-c="proceso"><div class="thgrid"><label>Fecha de los hechos<input type="date" name="fecha_hechos" required max="${hoyCO()}"></label><label>Fecha en que la empresa los conoció<input type="date" name="fecha_conocimiento" required value="${hoyCO()}" max="${hoyCO()}"></label>
      <label>Gravedad según el Reglamento<select name="gravedad">${GRAVEDAD.map(x=>`<option>${x}</option>`).join('')}</select></label>
      <label class="wall">Hechos<textarea name="hechos" rows="3" required placeholder="Qué pasó, cuándo, dónde y cómo (tiempo, modo y lugar)"></textarea></label><label class="wall">Faltas que se le imputan<textarea name="faltas" rows="2" placeholder="Artículos del Reglamento Interno, cláusulas del contrato o normas del CST"></textarea></label></div>
      <div class="thbar"><span class="sp"></span><button type="button" data-a="dc-cancelar">Cancelar</button><button class="primary" type="submit">Abrir proceso</button></div></form>`:''}
    ${n==='llamado'?`<form class="dcform" id="dcNuevo" data-c="llamado"><div class="thgrid"><label>Fecha<input type="date" name="fecha" required value="${hoyCO()}"></label><label>Modalidad<select name="modalidad"><option>Escrito</option><option>Verbal</option></select></label>${archIn(null)}
      <label class="wall">Motivo<textarea name="motivo" rows="2" required></textarea></label></div><p class="n" style="margin:6px 0 0">Si el Reglamento Interno trata el llamado de atención como sanción, debe hacerse con proceso disciplinario y descargos.</p>
      <div class="thbar"><span class="sp"></span><button type="button" data-a="dc-cancelar">Cancelar</button><button class="primary" type="submit">Registrar</button></div></form>`:''}
    ${L.length?L.map(p=>tarjeta(e,p)).join(''):'<div class="vacio"><b>Sin llamados de atención ni procesos disciplinarios</b><br>Aquí queda la historia disciplinaria con cada etapa y sus documentos firmados.</div>'}</div>`;
  const f=$('dcEt');if(f){const fe=f.querySelector('[name=fecha]'),fd=f.querySelector('[name=fechaDescargos]');if(fd){const up=()=>{$('dcHab').innerHTML=habTxt(fe.value,fd.value);};fe.oninput=up;fd.oninput=up;}
    const r=$('dcRes');if(r)r.onchange=()=>f.querySelectorAll('.dcSusp').forEach(x=>x.hidden=r.value!=='Suspensión');f.scrollIntoView({behavior:'smooth',block:'center'});}}
async function recargar(){P.disc=await q(sb.from('th_disciplinarios').select('*'))||[];}
/* La suspensión queda como novedad para la nómina (sin salario esos días) */
async function novSuspension(p){const v=p.decision||{},desc=`Suspensión por proceso disciplinario (decisión del ${fCorta(v.fecha)})`;
  const ya=await q(sb.from('th_novedades').select('id').eq('empleado_id',p.empleado_id).eq('origen','disciplinario').eq('exp_ref',String(p.id)));
  if(v.resultado==='Suspensión'&&v.desde&&v.hasta){const fila={empleado_id:p.empleado_id,tipo:'Suspensión disciplinaria',desde:v.desde,hasta:v.hasta,dias:Number(v.dias)||null,descripcion:desc,origen:'disciplinario',exp_ref:String(p.id)};
    if(ya&&ya.length)await q(sb.from('th_novedades').update(fila).eq('id',ya[0].id));else await q(sb.from('th_novedades').insert({...fila,creado_por:T.yo.id,creado_nombre:T.yo.nombre}));}
  else if(ya&&ya.length)await q(sb.from('th_novedades').delete().in('id',ya.map(x=>x.id)));}

$('vista').addEventListener('submit',async ev=>{if(T.tab!=='disciplinario')return;const f=ev.target;if(f.id!=='dcNuevo'&&f.id!=='dcEt')return;ev.preventDefault();
  const fd=new FormData(f),b=f.querySelector('[type=submit]'),g=k=>(fd.get(k)||'').toString().trim()||null;b.disabled=true;
  try{const file=fd.get('file'),arch=file&&file.size?await subir(file):null;
    if(f.id==='dcNuevo'){const c=f.dataset.c;
      const fila=c==='proceso'?{empleado_id:D.sel,clase:'proceso',fecha:g('fecha_hechos'),fecha_hechos:g('fecha_hechos'),fecha_conocimiento:g('fecha_conocimiento'),gravedad:g('gravedad'),hechos:g('hechos'),faltas:g('faltas'),creado_por:T.yo.nombre}
        :{empleado_id:D.sel,clase:'llamado',fecha:g('fecha'),modalidad:g('modalidad'),motivo:g('motivo'),archivo:arch,creado_por:T.yo.nombre};
      if(c==='proceso'&&fila.fecha_conocimiento<fila.fecha_hechos){aviso('La empresa no pudo conocer los hechos antes de que ocurrieran.',true);return;}
      await q(sb.from('th_disciplinarios').insert(fila));D.nuevo=null;await recargar();aviso(c==='proceso'?'Proceso abierto. Siga con la citación a descargos.':'Llamado de atención registrado.');}
    else{const p=P.disc.find(x=>x.id===f.dataset.p),k=f.dataset.g,prev=p[k]||{},v={};
      for(const [kk,val] of fd.entries())if(kk!=='file')v[kk]=(val||'').toString().trim();v.archivo=arch||prev.archivo||null;
      if(k==='decision'&&v.resultado==='Suspensión'&&(!v.desde||!v.hasta||v.hasta<v.desde)){aviso('Escriba las fechas de la suspensión.',true);return;}
      if(k==='decision'&&v.resultado!=='Suspensión'){delete v.dias;delete v.desde;delete v.hasta;}
      await q(sb.from('th_disciplinarios').update({[k]:v,actualizado_en:new Date().toISOString()}).eq('id',p.id));p[k]=v;
      if(k==='decision')await novSuspension(p);
      D.edit=null;await recargar();aviso('Guardado.');}
    vDiscPersona();}catch(x){}finally{b.disabled=false;}});
$('vista').addEventListener('click',async ev=>{if(!['panel','disciplinario'].includes(T.tab))return;const b=ev.target.closest('[data-a]');if(!b)return;const a=b.dataset.a,id=b.dataset.id;
  if(a==='pn-ir')ir(id);
  else if(a==='pn-disc'){D.sel=id;D.nuevo=null;D.edit=null;ir('disciplinario');}
  else if(a==='dc-ir'){const v=$('dcEmp').value;if(!v){aviso('Elija el empleado.',true);return;}D.sel=v;D.nuevo=null;vDiscPersona();}
  else if(a==='dc-ver'){D.sel=id;D.nuevo=null;D.edit=null;vDiscPersona();window.scrollTo(0,0);}
  else if(a==='dc-volver'){D.sel=null;vDisc();}
  else if(a==='dc-nuevo'){D.nuevo=D.nuevo===b.dataset.c?null:b.dataset.c;D.edit=null;vDiscPersona();}
  else if(a==='dc-cancelar'){D.nuevo=null;D.edit=null;vDiscPersona();}
  else if(a==='dc-etapa'){D.edit={pid:b.dataset.p,k:b.dataset.g};D.nuevo=null;vDiscPersona();}
  else if(a==='dc-arch'){const p=P.disc.find(x=>x.id===b.dataset.p);if(!p)return;abrirArchivo(b.dataset.g==='llamado'?p.archivo:(p[b.dataset.g]||{}).archivo);}
  else if(a==='dc-retiro'){T.sel=id;T.ftab='retiro';T.edit=null;ir('empleados');}
  else if(a==='dc-borrar'){const p=P.disc.find(x=>x.id===b.dataset.p);if(!p)return;
    if(!(await confirmar('Eliminar',`¿Eliminar ${p.clase==='proceso'?'este proceso disciplinario con todas sus etapas':'este llamado de atención'} de ${nombre(empDe(p.empleado_id))}? Los documentos subidos se conservan en el almacenamiento.`,'Eliminar')))return;
    try{if(p.clase==='proceso')await q(sb.from('th_novedades').delete().eq('origen','disciplinario').eq('exp_ref',String(p.id)));await q(sb.from('th_disciplinarios').delete().eq('id',p.id));await recargar();aviso('Eliminado.');vDiscPersona();}catch(x){}}
});
$('vista').addEventListener('keydown',ev=>{if(T.tab==='panel'&&ev.key==='Enter'&&ev.target.matches('.pnal .al'))ev.target.click();});

async function abrir(tab){if(!P.ok){$('vista').innerHTML='<p class="n">Cargando…</p>';try{await cargar();}catch(e){$('vista').innerHTML='<div class="vacio">No se pudo cargar. Revisa la conexión y recarga.</div>';return;}if(T.tab!==tab)return;}
  else if(tab==='panel'){try{await cargar();}catch(e){}}
  else await recargar();
  if(T.tab!==tab)return;tab==='panel'?vPanel():vDisc();}
return {abrir,estadoDisc,api:{P,cargar,activos,vig,renov,finPrueba,aplicaAux,preaviso,pvId,todas,habiles,DIAS_PREAVISO,MESES},abrirDe:id=>{D.sel=id;D.nuevo=null;D.edit=null;ir('disciplinario');}};
})();
