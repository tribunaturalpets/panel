/* Talento humano · Ausencias (incapacidades, permisos y licencias) que piden o reportan las personas en Mis ausencias.
   Incapacidad: la revisa Gestión Humana. Permiso y licencia: primero el jefe directo y luego Gestión Humana.
   Al aprobar el último paso, queda la novedad de nómina (Novedades y Resumen de quincena) con su soporte. También se aprueban desde la campana. */
(function(){
  const EST={pendiente:['pen','En revisión'],aprobada:['ok','Aprobada'],rechazada:['mal','No aprobada'],cancelada:['','Cancelada por la persona']};
  const NOM={incapacidad:'Incapacidad',permiso:'Permiso',licencia:'Licencia'};
  const S={l:null,f:'',c:''};
  const diasTxt=n=>(Math.round(Number(n)*100)/100).toLocaleString('es-CO')+(Number(n)===1?' día':' días');
  const fechas=a=>(a.desde===a.hasta?fCorta(a.desde):fCorta(a.desde)+' – '+fCorta(a.hasta))+(a.hora_desde?` · de ${String(a.hora_desde).slice(0,5)} a ${String(a.hora_hasta).slice(0,5)}`:'');
  const cuanto=a=>a.hora_desde?'Unas horas':a.dias==null?'':diasTxt(a.dias);
  const pasoAct=a=>(a.pasos||[])[a.paso]||{};
  const mia=a=>a.estado==='pendiente'&&(pasoAct(a).usuarios||[]).includes(T.yo.id);
  function contar(){const n=(S.l||[]).filter(mia).length,c=document.getElementById('ausN');if(c){c.hidden=!n;c.textContent=n;}}
  async function cargar(){S.l=await q(sb.from('th_ausencias').select('*').order('creado_en',{ascending:false}).limit(1000));contar();}
  async function abrir(){if(!S.l){$('vista').innerHTML='<p class="n">Cargando…</p>';try{await cargar();}catch(e){$('vista').innerHTML='<div class="vacio">No se pudieron cargar las ausencias.</div>';return;}}pintar();}
  function rutaTxt(a){return (a.pasos||[]).map((p,i)=>`<span class="chip ${p.estado==='aprobado'?'ok':p.estado==='rechazado'?'mal':(a.estado==='pendiente'&&i===a.paso)?'pen':''}">${i+1}. ${esc(p.por_nombre||p.nombre)}</span>`).join(' → ');}
  function pintar(){if(T.tab!=='ausencias')return;const L=S.l||[],mias=L.filter(mia),espera=L.filter(a=>a.estado==='pendiente'&&!mia(a)),
      resto=L.filter(a=>a.estado!=='pendiente'&&(!S.f||a.estado===S.f)&&(!S.c||a.clase===S.c));
    const per=a=>empDe(a.empleado_id);
    const card=(a,acc)=>{const e=per(a);return `<div class="vcard"><h4>${esc(e?nombre(e):'Persona')}</h4>
        <div class="vmeta"><b>${NOM[a.clase]} · ${esc(a.tipo)}</b><br>${fechas(a)} · ${cuanto(a)}<br>${a.clase==='incapacidad'&&e&&(e.eps||e.arl)?`EPS ${esc(e.eps||'—')} · ARL ${esc(e.arl||'—')}<br>`:''}Pedida el ${fCorta(String(a.creado_en).slice(0,10))}</div>
        ${(a.pasos||[]).length>1?`<div class="vmeta">${rutaTxt(a)}</div>`:''}${a.nota?`<p class="n" style="margin:4px 0">Nota: ${esc(a.nota)}</p>`:''}
        <div class="acc">${a.archivo?`<button data-ia="ver" data-id="${a.id}">Ver ${a.clase==='incapacidad'?'certificado':'soporte'}</button>`:'<span class="n" style="margin:0">Sin soporte</span>'}${acc?`<button class="primary" data-ia="aprobar" data-id="${a.id}">Aprobar</button><button class="mal" data-ia="rechazar" data-id="${a.id}">Rechazar</button>`:''}</div></div>`;};
    $('vista').innerHTML=`<div class="thbar"><h2 class="saludo" style="margin:0">Ausencias</h2><span class="sp"></span><button data-ia="recargar">Actualizar</button></div>
      <p class="n">Incapacidades, permisos y licencias que las personas piden en <b>Mis ausencias</b>. Las incapacidades las revisa Gestión Humana; los permisos y licencias los aprueba primero el jefe directo. Al aprobar el último paso quedan como novedad de nómina con su soporte.</p>
      <div class="panel"><h3>Te toca revisar <span class="cnt">${mias.length}</span></h3>${mias.length?`<div class="vcards">${mias.map(a=>card(a,true)).join('')}</div>`:'<div class="vacio">No tienes ausencias por revisar.</div>'}</div>
      ${espera.length?`<div class="panel"><h3>En revisión de otra persona <span class="cnt">${espera.length}</span></h3><p class="n">Esperan al jefe directo: después te llegan a ti.</p><div class="vcards">${espera.map(a=>card(a,false)).join('')}</div></div>`:''}
      <div class="panel"><div class="bar"><h3 style="margin:0">Historial</h3><span class="sp"></span>
        <select id="ausC" aria-label="Clase"><option value="">Todas las clases</option>${Object.entries(NOM).map(([k,v])=>`<option value="${k}"${S.c===k?' selected':''}>${v}</option>`).join('')}</select>
        <select id="ausF" aria-label="Estado"><option value="">Todos los estados</option><option value="aprobada"${S.f==='aprobada'?' selected':''}>Aprobadas</option><option value="rechazada"${S.f==='rechazada'?' selected':''}>No aprobadas</option><option value="cancelada"${S.f==='cancelada'?' selected':''}>Canceladas</option></select></div>
      ${resto.length?`<div class="scroll" style="margin-top:10px"><table class="tbl"><thead><tr><th>Persona</th><th>Qué</th><th>Fechas</th><th class="num">Tiempo</th><th>Estado</th><th>Soporte</th></tr></thead><tbody>
        ${resto.map(a=>{const e=per(a),es=EST[a.estado]||['',a.estado];return `<tr><td><b>${esc(e?nombre(e):'—')}</b><small>Pedida el ${fCorta(String(a.creado_en).slice(0,10))}</small></td><td>${NOM[a.clase]}<small>${esc(a.tipo)}</small></td><td>${fechas(a)}</td><td class="num">${cuanto(a)}</td>
          <td><span class="chip ${es[0]}">${es[1]}</span>${a.respondida_nombre&&a.estado!=='cancelada'?`<small>${esc(a.respondida_nombre)}${a.respondida_en?' · '+fCorta(String(a.respondida_en).slice(0,10)):''}${a.comentario?': '+esc(a.comentario):''}</small>`:''}</td>
          <td>${a.archivo?`<button data-ia="ver" data-id="${a.id}">Ver</button>`:'—'}</td></tr>`;}).join('')}</tbody></table></div>`:'<div class="vacio" style="margin-top:10px">No hay ausencias en el historial con esos filtros.</div>'}</div>`;
    $('ausF').onchange=()=>{S.f=$('ausF').value;pintar();};$('ausC').onchange=()=>{S.c=$('ausC').value;pintar();};}
  function dlgRechazar(a){let d=$('dAusR');if(!d){d=document.createElement('dialog');d.id='dAusR';d.className='vdlg';document.body.appendChild(d);}const e=empDe(a.empleado_id);
    d.innerHTML=`<form><h3>No aprobar: ${NOM[a.clase].toLowerCase()} de ${esc(e?nombre(e):'la persona')}</h3><p class="n">${esc(a.tipo)} · ${fechas(a)}. Le llega tu motivo para que la corrija o vuelva a pedirla.</p>
      <label>Motivo<textarea id="ausM" rows="3" maxlength="1000" placeholder="Ej. el certificado no se lee, las fechas no coinciden…"></textarea></label><p class="err" id="ausE" role="alert"></p>
      <div class="bar" style="justify-content:flex-end"><button type="button" id="ausNo">Cancelar</button><button type="submit" class="primary">No aprobar</button></div></form>`;
    $('ausNo').onclick=()=>d.close();
    d.querySelector('form').onsubmit=async ev=>{ev.preventDefault();const m=$('ausM').value.trim();if(!m){$('ausE').textContent='Escribe el motivo.';return;}
      const r2=await sb.rpc('th_aus_responder',{p_id:a.id,p_aprobar:false,p_comentario:m});if(r2.error){$('ausE').textContent=traducir(r2.error);return;}
      d.close();aviso('Listo: le avisamos a '+(e?nombre(e):'la persona')+'.');await cargar();pintar();};
    d.showModal();setTimeout(()=>$('ausM').focus(),50);}
  document.addEventListener('click',async ev=>{const b=ev.target.closest('[data-ia]');if(!b||T.tab!=='ausencias')return;const k=b.dataset.ia,a=(S.l||[]).find(x=>x.id===Number(b.dataset.id));
    if(k==='recargar'){b.disabled=true;try{await cargar();}finally{b.disabled=false;}pintar();return;}
    if(!a)return;
    if(k==='ver')return abrirArchivo(a.archivo);
    if(k==='rechazar')return dlgRechazar(a);
    if(k==='aprobar'){const e=empDe(a.empleado_id);
      if(!await confirmar('Aprobar',`${e?nombre(e):'La persona'}: ${NOM[a.clase].toLowerCase()} (${a.tipo}), ${fechas(a)} · ${cuanto(a)}. Queda como novedad de nómina${a.archivo?' con su soporte':''}.${a.clase==='incapacidad'?' ¿Ya revisaste el certificado?':''}`,'Aprobar'))return;
      b.disabled=true;const x=await sb.rpc('th_aus_responder',{p_id:a.id,p_aprobar:true});if(x.error){b.disabled=false;aviso(traducir(x.error),true);return;}
      aviso('Aprobada: quedó en Novedades.');if(window.NOMINA&&window.NOMINA.recargar)try{window.NOMINA.recargar();}catch(e){}await cargar();pintar();}});
  window.THAUS={abrir,cargar,contar};
  const ini=()=>{if(typeof T!=='undefined'&&T.admin&&T.emp&&T.emp.length)cargar().catch(()=>{});else if(typeof T==='undefined'||T.admin!==false)setTimeout(ini,500);};setTimeout(ini,800);
})();
