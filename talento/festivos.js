/* Talento humano · Elección de festivos de los asesores comerciales.
   - Coordinación abre la elección del mes: domingos y festivos sin nadie, 1 persona por día (8:00 a. m. a 5:00 p. m., 1 hora de almuerzo).
   - Orden: de quien más comisionó a quien menos en el mes base (resumen que guarda Comisiones, con el ajuste de calidad).
   - Reparto justo: nadie toma un segundo festivo mientras otro no tenga el primero. Cada turno dura 24 horas; si se vence, pasa al
     siguiente y esa persona elige al final de la vuelta; si se le vence dos veces seguidas, pierde el turno del mes.
   - Cada asesor elige en «Mi horario»; coordinación ve el avance y puede cambiar o liberar cualquier día. */
window.THFEST=(function(){
const st=document.createElement('style');st.textContent=`
#thfest .fe{border:1px solid var(--borde);border-radius:14px;padding:12px 16px;margin:0 0 14px;background:#fff}
#thfest .fe.tuyo{border:2px solid #B25E00;background:#FFF8EC}
#thfest .fe h3{margin:0 0 6px;font-size:16px}#thfest .fe p{margin:6px 0}
#thfest .fed{display:flex;flex-wrap:wrap;gap:8px;margin:8px 0}
#thfest .fed button{display:flex;flex-direction:column;align-items:flex-start;min-height:46px;padding:8px 14px;font-weight:700}
#thfest .fed button small{font-weight:400;font-size:12px;opacity:.85}
#thfest details{margin-top:6px}#thfest summary{cursor:pointer;color:var(--gris);font-size:13px}
.fetb{width:100%;border-collapse:collapse;font-size:13.5px;margin:6px 0 10px}.fetb th,.fetb td{text-align:left;padding:6px 8px;border-bottom:1px solid #E8EDE4;vertical-align:middle}
.fetb th{font-size:12px;color:var(--gris);font-weight:600}.fetb td.num,.fetb th.num{text-align:right}.fetb select{min-width:180px;height:36px}
.fetb .lib{color:#B25E00;font-weight:600}.fetb small{color:var(--gris)}
#dFest{width:min(760px,96vw)}#dFest h4{margin:14px 0 4px;font-size:14px}
#dFest .fchk{display:flex;flex-wrap:wrap;gap:6px}#dFest .fchk label{display:flex;gap:6px;align-items:center;border:1px solid #E2E8DC;border-radius:10px;padding:6px 10px;font-weight:600;font-size:13px}
#dFest .fchk label small{font-weight:400;color:var(--gris)}#dFest .fchk label.oc{opacity:.6}
#dFest .reg{background:#F4F7F1;border-radius:10px;padding:8px 12px;font-size:13px;margin:8px 0}
#dFest .chip{display:inline-block;border-radius:99px;padding:2px 10px;font-size:12px;font-weight:700;background:#E8F1FB;color:#2F6FB5}
#dFest .chip.c{background:#E1F5F2;color:#0B7A70}#dFest .warn{background:#FFF4E2;border-radius:10px;padding:8px 12px;font-size:13px}
`;document.head.appendChild(st);
const MES=['enero','febrero','marzo','abril','mayo','junio','julio','agosto','septiembre','octubre','noviembre','diciembre'];
const DSC=['dom','lun','mar','mié','jue','vie','sáb'],MC=['ene','feb','mar','abr','may','jun','jul','ago','sep','oct','nov','dic'];
const nMes=m=>MES[+m.slice(5,7)-1]+' '+m.slice(0,4);
const addMes=(m,n)=>{const d=new Date(m.slice(0,7)+'-01T12:00:00Z');d.setUTCMonth(d.getUTCMonth()+n);return d.toISOString().slice(0,7);};
const dtxt=f=>{const d=new Date(f+'T12:00:00Z');return DSC[d.getUTCDay()]+' '+d.getUTCDate()+' '+MC[d.getUTCMonth()];};
const hh=t=>{const[h,m]=String(t||'').split(':').map(Number);if(isNaN(h))return '';return (h%12||12)+':'+String(m||0).padStart(2,'0')+(h<12?' a. m.':' p. m.');};
const money=n=>'$ '+Math.round(n||0).toLocaleString('es-CO');
const hoy=()=>new Date(Date.now()-5*3600e3).toISOString().slice(0,10);
const msg=e=>String(e&&e.message||e||'').replace(/^.*?ERROR:\s*/,'')||'No se pudo. Revisa la conexión.';
async function rpc(n,a){const r=await sb.rpc(n,a);if(r.error)throw r.error;return r.data;}
const horTxt=h=>`${hh(h.entrada)} a ${hh(h.salida)}, ${Number(h.alm)>=60&&Number(h.alm)%60===0?(h.alm/60)+' hora'+(h.alm>60?'s':''):h.alm+' min'} de almuerzo`;
const estadoP=p=>p.declina?'No eligió más':p.pospuesto?'Se le venció el turno':'';

/* ===== Mi horario (asesor) ===== */
function htmlMio(E){
  const yo=E.part.find(p=>p.mio),mis=E.dias.filter(d=>d.mio),libres=E.dias.filter(d=>!d.emp),t=E.turno,mt=nMes(E.mes);
  let x=`<div class="fe ${t&&t.mio?'tuyo':''}"><h3>Festivos de ${esc(mt)}</h3>`;
  if(E.estado==='abierta'&&t&&t.mio){
    x+=`<p><b>Te toca elegir.</b> El día que elijas trabajas de ${esc(horTxt(E.horario))}. Plazo: <b>${esc(t.hasta_txt)}</b></p>
      <div class="fed">${libres.map(d=>`<button type="button" class="primary" data-fe="elegir" data-f="${d.fecha}">${esc(d.txt)}${d.nombre&&d.nombre!=='Domingo'?`<small>${esc(d.nombre)}</small>`:''}</button>`).join('')}</div>
      <p class="n"><button type="button" class="lnk" data-fe="no">No quiero ${mis.length?'más festivos':'festivo'} este mes</button></p>`;}
  else if(E.estado==='abierta'&&t){
    x+=`<p>Ahora elige <b>${esc(t.nombre)}</b> (plazo: ${esc(t.hasta_txt)})${yo&&!yo.declina?'. Te avisamos cuando sea tu turno.':''}</p>`;
    if(yo&&yo.declina)x+='<p class="n">Ya no tienes turnos para elegir este mes.</p>';}
  if(mis.length)x+=`<p>Vas a trabajar: <b>${mis.map(d=>esc(d.txt)).join(', ')}</b> (${esc(horTxt(E.horario))}).</p>`;
  else if(E.estado==='cerrada')x+='<p>No tienes festivos para trabajar este mes.</p>';
  x+=`<details><summary>Ver los días y el orden para elegir</summary><table class="fetb"><thead><tr><th>Día</th><th>Quién trabaja</th></tr></thead><tbody>
    ${E.dias.map(d=>`<tr><td>${esc(d.txt)}${d.nombre&&d.nombre!=='Domingo'?` <small>${esc(d.nombre)}</small>`:''}</td><td>${d.quien?esc(d.quien):'<span class="lib">Libre</span>'}</td></tr>`).join('')}</tbody></table>
    <p class="n">Orden (de quien más comisionó a quien menos): ${E.part.map(p=>`${p.rango}. ${esc(p.nombre)}`).join(' · ')}. Nadie toma un segundo festivo mientras otro no tenga el primero.</p></details></div>`;
  return x;}
async function mio(mes,recargar){const el=$('thfest');if(!el)return;let E;
  try{E=await rpc('th_fest_estado',{p_mes:mes+'-01'});}catch(e){return;}
  if(!E||!E.id||!$('thfest'))return;el.innerHTML=htmlMio(E);
  el.onclick=async ev=>{const b=ev.target.closest('[data-fe]');if(!b)return;
    if(b.dataset.fe==='elegir'){const f=b.dataset.f;
      if(!await confirmar('Elegir festivo',`¿Vas a trabajar el ${dtxt(f)} de ${horTxt(E.horario)}? Si después quieres cambiarlo, pídeselo al coordinador.`,'Sí, lo elijo'))return;
      b.disabled=true;try{await rpc('th_fest_elegir',{p_id:E.id,p_fecha:f});aviso(`Listo: trabajas el ${dtxt(f)}.`);recargar&&recargar();}catch(e){b.disabled=false;aviso(msg(e),true);mio(mes,recargar);}}
    else if(b.dataset.fe==='no'){
      if(!await confirmar('No elegir festivo','El turno pasa a la siguiente persona y este mes no vuelves a elegir. ¿Seguro?','Sí, no quiero'))return;
      b.disabled=true;try{await rpc('th_fest_no_quiero',{p_id:E.id});aviso('Listo. El turno pasó a la siguiente persona.');recargar&&recargar();}catch(e){b.disabled=false;aviso(msg(e),true);}}};}

/* ===== Coordinador ===== */
const S={mes:'',E:null,P:null,base:'',sel:{},rec:null,tomando:false};
function dlg(){let d=$('dFest');if(!d){d=document.createElement('dialog');d.id='dFest';d.className='vdlg';document.body.appendChild(d);
  d.addEventListener('click',clic);d.addEventListener('change',cambio);d.addEventListener('close',()=>{if(S.cambio&&S.rec){S.cambio=false;S.rec();}});}return d;}
function diasDelMes(m){const out=[],F=window.THCAL&&window.THCAL.festivo;let f=m+'-01';
  while(f.slice(0,7)===m){const d=new Date(f+'T12:00:00Z'),fe=F?F(f):null;if(d.getUTCDay()===0||fe)out.push({fecha:f,nombre:fe||'Domingo'});d.setUTCDate(d.getUTCDate()+1);f=d.toISOString().slice(0,10);}return out;}
/* Comisiones calcula y guarda el resumen del mes en una página oculta */
function tomarComisiones(m){return new Promise(res=>{const f=document.createElement('iframe');f.title='Comisiones';f.setAttribute('aria-hidden','true');
  f.style.cssText='position:fixed;width:2px;height:2px;left:-9999px;top:0;border:0;opacity:0';f.src='../ventas/comisiones/?snap='+m;
  let t;const fin=v=>{window.removeEventListener('message',on);clearTimeout(t);f.remove();res(v);};
  const on=ev=>{if(ev.origin!==location.origin||!ev.data||ev.data.festSnap!==m)return;fin(ev.data);};
  window.addEventListener('message',on);t=setTimeout(()=>fin(null),90000);document.body.appendChild(f);});}
/* mes base de comisiones: el mes anterior al actual (el último cerrado); p. ej. en diciembre, para los festivos de enero, noviembre */
const baseDef=mes=>{const b=addMes(hoy().slice(0,7),-1);return b<mes?b:addMes(mes,-1);};
async function coord(mes,recargar){S.mes=mes;S.rec=recargar;S.cambio=false;const d=dlg();d.innerHTML='<p class="n">Cargando…</p>';if(!d.open)d.showModal();
  try{S.E=await rpc('th_fest_estado',{p_mes:mes+'-01'});}catch(e){d.innerHTML=`<p class="n">${esc(msg(e))}</p><div class="bar" style="justify-content:flex-end"><button type="button" data-fc="cerrar">Cerrar</button></div>`;return;}
  if(S.E&&S.E.id&&S.E.mes.slice(0,7)!==mes)S.E=null;   // la abierta de otro mes no se mezcla
  if(S.E&&S.E.id)pintarEstado();else{S.base=baseDef(mes);await preparar(true);}}
async function preparar(auto){const d=dlg();
  try{S.P=await rpc('th_fest_preparar',{p_mes:S.mes+'-01',p_base:S.base+'-01'});}catch(e){d.innerHTML=`<p class="n">${esc(msg(e))}</p>`;return;}
  const oc={};(S.P.ocupados||[]).forEach(o=>{oc[o.fecha]=o.nombre;});S.oc=oc;
  const dias=diasDelMes(S.mes);S.dias=dias;dias.forEach(x=>{if(!(x.fecha in S.sel))S.sel[x.fecha]=!oc[x.fecha]&&x.fecha>hoy();});
  pintarPrep();
  if(auto&&!(S.P.resumen&&S.P.resumen.en))tomar();}
async function tomar(){if(S.tomando)return;S.tomando=true;pintarPrep();
  const r=await tomarComisiones(S.base);S.tomando=false;
  if(!r||!r.ok)aviso('No se pudo tomar el resumen de Comisiones. Ábrelo en Ventas → Comisiones con el mes completo y vuelve a intentar.',true);
  else if(!r.n)aviso(`${nMes(S.base)} no tiene facturas cargadas en Comisiones. Elige otro mes o importa las facturas.`,true);
  await preparar(false);}
function pintarPrep(){const d=dlg(),P=S.P,m=nMes(S.mes),sinCom=!P.part.some(p=>p.comision!=null),meses=[...new Set([1,2,3,4].map(n=>addMes(S.mes,-n)).concat(S.base))].sort().reverse();
  const nSel=S.dias.filter(x=>S.sel[x.fecha]&&!S.oc[x.fecha]).length;
  d.innerHTML=`<h3>Festivos de ${esc(m)}</h3>
    <div class="reg">1 persona por día · 8:00 a. m. a 5:00 p. m. · 1 hora de almuerzo · 24 horas para elegir. Eligen por turnos de quien más comisionó a quien menos; nadie toma un segundo festivo mientras otro no tenga el primero. Si a alguien se le vencen las 24 horas, el turno pasa al siguiente y elige al final de la vuelta.</div>
    <h4>Días para elegir</h4><div class="fchk">${S.dias.map(x=>{const o=S.oc[x.fecha],pas=x.fecha<=hoy();
      return `<label class="${o||pas?'oc':''}"><input type="checkbox" data-fd="${x.fecha}" ${S.sel[x.fecha]&&!o?'checked':''} ${o?'disabled':''}>${esc(dtxt(x.fecha))}<small>${o?'ya trabaja '+esc(o.split(' ')[0]):x.nombre!=='Domingo'?esc(x.nombre):''}</small></label>`;}).join('')||'<p class="n">Este mes no tiene domingos ni festivos.</p>'}</div>
    <h4>Orden por comisión</h4>
    <div class="bar" style="gap:8px;align-items:center"><label style="display:flex;gap:6px;align-items:center;margin:0">Comisiones de <select data-fc="base">${meses.map(x=>`<option value="${x}" ${x===S.base?'selected':''}>${esc(nMes(x))}</option>`).join('')}</select></label>
      <button type="button" data-fc="tomar" ${S.tomando?'disabled':''}>${S.tomando?'Calculando en Comisiones…':'Actualizar desde Comisiones'}</button>
      <span class="n">${P.resumen&&P.resumen.en?'Tomado el '+esc(new Date(P.resumen.en).toLocaleString('es-CO',{dateStyle:'medium',timeStyle:'short'})):'Sin tomar todavía'}</span></div>
    ${sinCom&&!S.tomando?`<p class="warn">No hay comisiones de ${esc(nMes(S.base))} para estos asesores. Si ese mes aún no tiene facturas cargadas, elige otro mes.</p>`:''}
    <table class="fetb"><thead><tr><th>Turno</th><th>Asesor</th><th class="num">Comisión de ${esc(nMes(S.base).split(' ')[0])}</th></tr></thead><tbody>
      ${P.part.map((p,i)=>`<tr><td>${i+1}</td><td>${esc(p.nombre)}</td><td class="num">${p.comision==null?'<small>sin dato</small>':money(p.comision)}</td></tr>`).join('')||'<tr><td colspan="3">No hay asesores con horario en este mes. Genera primero el horario.</td></tr>'}</tbody></table>
    <p class="n">${nSel} día${nSel===1?'':'s'} para ${P.part.length} asesor${P.part.length===1?'':'es'}.</p>
    <div class="bar" style="justify-content:flex-end"><button type="button" data-fc="cerrar">Cerrar</button><button type="button" class="primary" data-fc="iniciar" ${!nSel||!P.part.length||S.tomando?'disabled':''}>Iniciar elección</button></div>`;}
function pintarEstado(){const d=dlg(),E=S.E,t=E.turno,ab=E.estado==='abierta';
  const ops=sel=>`<option value="">Libre</option>`+E.part.map(p=>`<option value="${p.emp}" ${p.emp===sel?'selected':''}>${esc(p.nombre)}</option>`).join('');
  const libres=E.dias.filter(x=>!x.emp).length;
  d.innerHTML=`<h3>Festivos de ${esc(nMes(E.mes))} <span class="chip ${ab?'':'c'}">${ab?'En elección':'Terminada'}</span></h3>
    ${ab&&t?`<p>Ahora elige <b>${esc(t.nombre)}</b> · plazo: ${esc(t.hasta_txt)}</p>`:''}
    ${!ab&&libres?`<p class="warn">Quedan ${libres} día${libres>1?'s':''} sin asignar. Asígnalo${libres>1?'s':''} aquí abajo o inicia una nueva elección con los días libres.</p>`:''}
    <h4>Días</h4><table class="fetb"><thead><tr><th>Día</th><th>Quién trabaja</th><th></th></tr></thead><tbody>
      ${E.dias.map(x=>`<tr><td>${esc(x.txt)}${x.nombre&&x.nombre!=='Domingo'?` <small>${esc(x.nombre)}</small>`:''}</td><td><select data-fc="dia" data-f="${x.fecha}" aria-label="Quién trabaja el ${esc(x.txt)}">${ops(x.emp)}</select></td><td><small>${x.como==='eligio'?'Lo eligió':x.como==='coordinador'?'Asignado por coordinación':''}</small></td></tr>`).join('')}</tbody></table>
    <h4>Orden${E.base?' · comisiones de '+esc(nMes(E.base)):''}</h4><table class="fetb"><thead><tr><th>Turno</th><th>Asesor</th><th class="num">Comisión</th><th class="num">Festivos</th><th>Estado</th></tr></thead><tbody>
      ${E.part.map(p=>`<tr><td>${p.rango}</td><td>${esc(p.nombre)}${t&&t.emp===p.emp?' <span class="chip">Eligiendo</span>':''}</td><td class="num">${p.comision==null?'<small>sin dato</small>':money(p.comision)}</td><td class="num">${p.n}</td><td><small>${esc(estadoP(p))}</small></td></tr>`).join('')}</tbody></table>
    <div class="bar" style="justify-content:flex-end">${ab?'<button type="button" class="peligro" data-fc="anular">Anular elección</button>':libres?'<button type="button" data-fc="nueva">Nueva elección con los días libres</button>':''}<button type="button" data-fc="cerrar">Cerrar</button></div>`;}
async function clic(ev){const b=ev.target.closest('[data-fc]');if(!b||b.tagName==='SELECT')return;const c=b.dataset.fc,d=dlg();
  if(c==='cerrar')d.close();
  else if(c==='tomar')tomar();
  else if(c==='nueva'){S.E=null;S.sel={};S.base=baseDef(S.mes);await preparar(false);}
  else if(c==='iniciar'){const dias=S.dias.filter(x=>S.sel[x.fecha]&&!S.oc[x.fecha]),p=S.P.part[0];
    if(!await confirmar('Iniciar elección',`Se abre la elección de ${dias.length} día${dias.length===1?'':'s'} de ${nMes(S.mes)}. Empieza ${p?p.nombre:'el primero'}, que recibe el aviso y tiene 24 horas para elegir.`,'Iniciar'))return;
    if(!d.open)d.showModal();b.disabled=true;
    try{await rpc('th_fest_iniciar',{p_mes:S.mes+'-01',p_dias:dias.map(x=>({fecha:x.fecha,nombre:x.nombre})),p_base:S.base+'-01'});S.cambio=true;aviso('Elección iniciada. Le llegó el aviso a '+(p?p.nombre:'la primera persona')+'.');await coord(S.mes,S.rec);}
    catch(e){b.disabled=false;aviso(msg(e),true);}}
  else if(c==='anular'){if(!await confirmar('Anular elección','Se cierra la elección y se quitan los avisos pendientes. Los días ya elegidos se quedan en el horario.','Anular'))return;
    if(!d.open)d.showModal();try{await rpc('th_fest_anular',{p_id:S.E.id});S.cambio=true;aviso('Elección anulada.');await coord(S.mes,S.rec);}catch(e){aviso(msg(e),true);}}}
async function cambio(ev){const el=ev.target;
  if(el.dataset.fd){S.sel[el.dataset.fd]=el.checked;pintarPrep();return;}
  if(el.dataset.fc==='base'){S.base=el.value;await preparar(true);return;}
  if(el.dataset.fc==='dia'){el.disabled=true;
    try{S.E=await rpc('th_fest_cambiar',{p_id:S.E.id,p_fecha:el.dataset.f,p_emp:el.value||null});S.cambio=true;aviso(el.value?'Día asignado.':'Día liberado.');}catch(e){aviso(msg(e),true);}
    pintarEstado();}}
return {mio,coord};
})();
