/* Talento humano · Incapacidades reportadas por las personas desde la app (Mis vacaciones → Incapacidades).
   Gestión Humana revisa el certificado y aprueba o rechaza. Al aprobar, la incapacidad queda como novedad de nómina
   (Novedades y Resumen de quincena). También se pueden aprobar desde la campana. */
(function(){
  const EST={pendiente:['pen','Por revisar'],aprobada:['ok','Registrada'],rechazada:['mal','No aprobada'],cancelada:['','Cancelada por la persona']};
  const S={l:null,f:'pendiente',cargando:false};
  const diasTxt=n=>n+(Number(n)===1?' día':' días');
  function contar(){const n=(S.l||[]).filter(x=>x.estado==='pendiente').length,c=document.getElementById('incN');if(c){c.hidden=!n;c.textContent=n;}}
  async function cargar(){S.cargando=true;try{S.l=await q(sb.from('th_incap_reportes').select('*').order('creado_en',{ascending:false}).limit(500));}finally{S.cargando=false;}contar();}
  async function abrir(){if(!S.l){$('vista').innerHTML='<p class="n">Cargando…</p>';try{await cargar();}catch(e){$('vista').innerHTML='<div class="vacio">No se pudieron cargar las incapacidades.</div>';return;}}pintar();}
  function pintar(){if(T.tab!=='incapacidades')return;const L=S.l||[],pend=L.filter(x=>x.estado==='pendiente'),resto=L.filter(x=>x.estado!=='pendiente'&&(!S.f||S.f==='pendiente'||x.estado===S.f));
    const per=r=>empDe(r.empleado_id);
    $('vista').innerHTML=`<div class="thbar"><h2 class="saludo" style="margin:0">Incapacidades</h2><span class="sp"></span><button data-ia="recargar">Actualizar</button></div>
      <p class="n">Las reporta cada persona desde la app, en <b>Mis vacaciones → Incapacidades</b>, con la foto o el PDF del certificado. Revisa el certificado antes de aprobar: al aprobar, la incapacidad queda como novedad de nómina con su certificado.</p>
      <div class="panel"><h3>Por revisar <span class="cnt">${pend.length}</span></h3>
      ${pend.length?`<div class="vcards">${pend.map(r=>{const e=per(r);return `<div class="vcard"><h4>${esc(e?nombre(e):'Persona')}</h4>
        <div class="vmeta"><b>${esc(r.tipo)}</b> · del <b>${fCorta(r.desde)}</b> al <b>${fCorta(r.hasta)}</b> · ${diasTxt(r.dias)}<br>${e&&(e.eps||e.arl)?`EPS ${esc(e.eps||'—')} · ARL ${esc(e.arl||'—')}<br>`:''}Reportada el ${fCorta(String(r.creado_en).slice(0,10))}</div>
        ${r.nota?`<p class="n" style="margin:4px 0">Nota: ${esc(r.nota)}</p>`:''}
        <div class="acc"><button data-ia="ver" data-id="${r.id}">Ver certificado</button><button class="primary" data-ia="aprobar" data-id="${r.id}">Aprobar</button><button class="mal" data-ia="rechazar" data-id="${r.id}">Rechazar</button></div></div>`;}).join('')}</div>`
        :'<div class="vacio">No hay incapacidades por revisar.</div>'}</div>
      <div class="panel"><div class="bar"><h3 style="margin:0">Historial</h3><span class="sp"></span><select id="incF" aria-label="Estado"><option value="pendiente">Todas</option><option value="aprobada"${S.f==='aprobada'?' selected':''}>Registradas</option><option value="rechazada"${S.f==='rechazada'?' selected':''}>No aprobadas</option><option value="cancelada"${S.f==='cancelada'?' selected':''}>Canceladas</option></select></div>
      ${resto.length?`<div class="scroll" style="margin-top:10px"><table class="tbl"><thead><tr><th>Persona</th><th>Fechas</th><th class="num">Días</th><th>Tipo</th><th>Estado</th><th>Certificado</th></tr></thead><tbody>
        ${resto.map(r=>{const e=per(r),es=EST[r.estado]||['',r.estado];return `<tr><td><b>${esc(e?nombre(e):'—')}</b><small>Reportada el ${fCorta(String(r.creado_en).slice(0,10))}</small></td><td>${fCorta(r.desde)} – ${fCorta(r.hasta)}</td><td class="num">${r.dias}</td><td>${esc(r.tipo)}</td>
          <td><span class="chip ${es[0]}">${es[1]}</span>${r.respondida_nombre&&r.estado!=='cancelada'?`<small>${esc(r.respondida_nombre)}${r.respondida_en?' · '+fCorta(String(r.respondida_en).slice(0,10)):''}${r.comentario?': '+esc(r.comentario):''}</small>`:''}</td>
          <td><button data-ia="ver" data-id="${r.id}">Ver</button></td></tr>`;}).join('')}</tbody></table></div>`:'<div class="vacio" style="margin-top:10px">Todavía no hay incapacidades en el historial.</div>'}</div>`;
    $('incF').onchange=()=>{S.f=$('incF').value;pintar();};}
  function dlgRechazar(r){let d=$('dIncR');if(!d){d=document.createElement('dialog');d.id='dIncR';d.className='vdlg';document.body.appendChild(d);}const e=empDe(r.empleado_id);
    d.innerHTML=`<form><h3>No aprobar la incapacidad de ${esc(e?nombre(e):'la persona')}</h3><p class="n">Del ${fCorta(r.desde)} al ${fCorta(r.hasta)}. Le llega tu motivo para que la corrija o vuelva a reportarla.</p>
      <label>Motivo<textarea id="incM" rows="3" maxlength="1000" placeholder="Ej. el certificado no se lee, las fechas no coinciden…"></textarea></label><p class="err" id="incE" role="alert"></p>
      <div class="bar" style="justify-content:flex-end"><button type="button" id="incNo">Cancelar</button><button type="submit" class="primary">No aprobar</button></div></form>`;
    $('incNo').onclick=()=>d.close();
    d.querySelector('form').onsubmit=async ev=>{ev.preventDefault();const m=$('incM').value.trim();if(!m){$('incE').textContent='Escribe el motivo.';return;}
      const r2=await sb.rpc('th_incap_responder',{p_id:r.id,p_aprobar:false,p_comentario:m});if(r2.error){$('incE').textContent=traducir(r2.error);return;}
      d.close();aviso('Listo: le avisamos a '+(e?nombre(e):'la persona')+'.');await cargar();pintar();};
    d.showModal();setTimeout(()=>$('incM').focus(),50);}
  document.addEventListener('click',async ev=>{const b=ev.target.closest('[data-ia]');if(!b||T.tab!=='incapacidades')return;const a=b.dataset.ia,r=(S.l||[]).find(x=>x.id===Number(b.dataset.id));
    if(a==='recargar'){b.disabled=true;try{await cargar();}finally{b.disabled=false;}pintar();return;}
    if(!r)return;
    if(a==='ver')return abrirArchivo(r.archivo);
    if(a==='rechazar')return dlgRechazar(r);
    if(a==='aprobar'){const e=empDe(r.empleado_id);
      if(!await confirmar('Aprobar incapacidad',`${e?nombre(e):'La persona'}: ${r.tipo}, del ${fCorta(r.desde)} al ${fCorta(r.hasta)} (${diasTxt(r.dias)}). Queda como novedad de nómina con su certificado. ¿Ya revisaste el certificado?`,'Aprobar'))return;
      b.disabled=true;const x=await sb.rpc('th_incap_responder',{p_id:r.id,p_aprobar:true});if(x.error){b.disabled=false;aviso(traducir(x.error),true);return;}
      aviso('Incapacidad registrada en Novedades.');if(window.NOMINA&&window.NOMINA.recargar)try{window.NOMINA.recargar();}catch(e){}await cargar();pintar();}});
  window.THINC={abrir,cargar,contar};
  // el contador del menú se carga al entrar
  const ini=()=>{if(typeof T!=='undefined'&&T.emp&&T.emp.length)cargar().catch(()=>{});else setTimeout(ini,500);};setTimeout(ini,800);
})();
