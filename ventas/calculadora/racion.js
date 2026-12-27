/* Cálculo de la ración diaria Tribu — ET-COM-001 (secciones 4 a 10, sin sugerencia de receta).
   Función pura: no toca la página. La usa ventas/calculadora/index.html y se prueba con los casos de la sección 11. */
(function (raiz) {
  var P = {
    perro: { k: 42, e: 0.74 }, gato: { k: 67, e: 0.73 },
    tramos: { 2: 10, 3: 10, 4: 8, 5: 8, 6: 6, 7: 6, 8: 4, 9: 4, 10: 3, 11: 3 },   // % del peso, cachorros y gatitos
    castrado: -5, senior: -5, delgado: 20, actividad: { activo: 10, normal: 0, sedentario: -10 },
    seniorPerro: { k: 14.25, e: -0.22 }, seniorGato: 10,
    minHumedo: 75, multHumedo: 25, scoop: 9, albondiga: 12.5, reemplazoDesh: 0.20, equivDesh: 0.33, snack: 0.20,
    maxPeso: { perro: 90, gato: 15 }, minGatoAdulto: 1,
    gestacion: { perro: { 1: 1, 2: 1, 3: 1, 4: 1, 5: 1, 6: 1.10, 7: 1.20, 8: 1.30, 9: 1.40 },
                 gato: { 1: 1.05, 2: 1.10, 3: 1.15, 4: 1.20, 5: 1.25, 6: 1.30, 7: 1.35, 8: 1.40, 9: 1.40 } },
    semLact: { perro: { 1: 0.60, 2: 0.80, 3: 0.90, 4: 1.00, 5: 0.75, 6: 0.75 },
               gato: { 1: 0.75, 2: 0.75, 3: 1.00, 4: 1.00, 5: 0.90, 6: 0.80, 7: 0.65 } }
  };

  /* Anexo A: ajuste de ración por raza (%). Nombres de la lista del formulario de mascotas; las demás razas, 0 % */
  var AJ_RAZA = {
    perro: { 'Mini Pinscher': 5, 'Pinscher': 5, 'Pekinés': -5, 'Shih Tzu': -5, 'Bichón Frisé': -5, 'Pug (Carlino)': -10, 'Schnauzer Miniatura': -5,
      'Dachshund (Perro salchicha)': -10, 'Cavalier King Charles Spaniel': -5, 'Jack Russell Terrier': 10, 'Bulldog Francés': -10, 'Beagle': -10,
      'Cocker Spaniel Americano': -5, 'Cocker Spaniel Inglés': -5, 'Basset Hound': -10, 'Bulldog Inglés': -10, 'Chow Chow': -5, 'Border Collie': 10,
      'Pastor Australiano': 10, 'Husky Siberiano': 10, 'Labrador Retriever': -10, 'Golden Retriever': -5, 'Pastor Belga Malinois': 10,
      'Weimaraner': 10, 'Braco de Weimar': 10, 'Rottweiler': -5, 'Boyero de Berna': -5, 'San Bernardo': -5 },
    gato: { 'Persa': -5, 'Himalayo': -5, 'Exótico de Pelo Corto': -5, 'British Shorthair': -10, 'Azul Ruso': -5, 'Ragdoll': -5,
      'Scottish Fold': -5, 'Angora Turco': 5, 'Siamés': 5, 'Abisinio': 10, 'Bengalí': 10, 'Sphynx (Esfinge)': 10 }
  };
  var TENDENCIA = { '5': 'raza activa', '10': 'raza de alta energía', '-5': 'raza con tendencia a subir de peso o sedentaria', '-10': 'raza con tendencia a subir de peso' };

  /* Condiciones de salud (sección 5.5): se calcula la ración y se muestra la alerta */
  var SALUD = {
    alergia: ['Alergia o sensibilidad alimentaria', 'Haz el cambio de alimento de forma gradual y observa su piel y su digestión. Ante cualquier reacción, consulta a tu veterinario.'],
    digestivo: ['Problemas digestivos', 'Haz el cambio de alimento de forma gradual, durante 7 a 10 días, y reparte la ración en varias comidas pequeñas. Si los síntomas continúan, consulta a tu veterinario o a nuestro asesor nutricional.'],
    renal: ['Enfermedad renal', 'El alimento húmedo aporta agua, lo que favorece a las mascotas con enfermedad renal. La cantidad de proteína y de fósforo debe ajustarse según la etapa de la enfermedad. Antes de cambiar su alimentación, habla con tu veterinario o con nuestro asesor nutricional.'],
    hepatica: ['Enfermedad hepática', 'La alimentación depende del tipo de enfermedad: en algunos casos se debe limitar el cobre o ajustar la proteína. Ofrece la ración en comidas pequeñas y frecuentes, y valídala con tu veterinario o con nuestro asesor nutricional.'],
    diabetes: ['Diabetes', 'En mascotas con diabetes, la cantidad y el horario de las comidas deben ser constantes y coordinarse con su tratamiento. No cambies su alimentación sin hablar antes con tu veterinario.'],
    pancreatitis: ['Pancreatitis', 'Las mascotas con pancreatitis necesitan una dieta baja en grasa. Valida la ración con tu veterinario o con nuestro asesor nutricional.'],
    cardiaca: ['Enfermedad cardíaca', 'La alimentación de una mascota con enfermedad cardíaca depende de su diagnóstico y tratamiento, en especial del consumo de sodio. Valida esta ración con tu veterinario.'],
    urinario: ['Cálculos o problemas urinarios', 'El alimento húmedo aporta agua, lo que favorece la hidratación y la producción de orina. El manejo depende del tipo de cálculo. Valida esta ración con tu veterinario o con nuestro asesor nutricional.'],
    otra: ['Otra', 'Cada caso es diferente. Te recomendamos validar esta ración con tu veterinario o con nuestro asesor nutricional.']
  };

  /* Redondea al múltiplo de paso más cercano; la mitad exacta sube (sección 10.1) */
  function redondear(x, paso) { paso = paso || 1; return Math.floor(x / paso + 0.5 + 1e-9) * paso; }
  function adulto(esp, peso) { var c = P[esp]; return c.k * Math.pow(peso, c.e); }
  function num(v) { var n = parseFloat(String(v == null ? '' : v).replace(',', '.')); return isFinite(n) ? n : NaN; }

  /* m: { especie, nombre, raza, meses, peso, sexo, castrado, actividad, condicion, pesoIdeal, estado, semana, crias, pesoAntes, salud[] }
     tipo: 'humedo' | 'deshidratado' | 'albondigas' | 'albondigas_snack'
     Devuelve { error } (dato que bloquea), { excluida } (no se calcula) o el resultado. */
  function calcular(m, tipo) {
    var esp = m.especie, nom = m.nombre || 'tu mascota', meses = Math.floor(num(m.meses)), peso = num(m.peso);
    var estado = m.estado || null, cond = m.condicion || 'ideal', avisos = [];
    if (esp !== 'perro' && esp !== 'gato') return { error: 'Elige si es perro o gato.' };
    if (!(meses >= 0)) return { error: 'Escribe la edad.' };
    if (!(peso > 0)) return { error: 'Escribe un peso mayor que 0.' };
    if (cond !== 'ideal') {
      var pi = num(m.pesoIdeal);
      if (!(pi > 0)) return { error: 'Escribe el peso ideal de ' + nom + '.' };
      if (cond === 'delgado' && pi <= peso) return { error: 'Si ' + nom + ' está delgado(a), su peso ideal debe ser mayor que su peso actual.' };
      if (cond === 'sobrepeso' && pi >= peso) return { error: 'Si ' + nom + ' tiene sobrepeso, su peso ideal debe ser menor que su peso actual.' };
    }
    if (estado === 'gestante' && !(num(m.semana) >= 1 && num(m.semana) <= 9)) return { error: 'Escribe la semana de gestación, entre 1 y 9.' };
    if (estado === 'lactante') {
      if (!(num(m.semana) >= 1)) return { error: 'Escribe cuántas semanas lleva lactando.' };
      if (!(num(m.crias) >= 1)) return { error: 'Escribe el número de crías.' };
    }

    // Paso 1. Exclusiones (sección 8.2)
    if (meses < 2) return { excluida: nom + ' aún está en etapa de lactancia o destete. En esta edad su alimentación debe definirla el veterinario.' };
    if (esp === 'gato' && tipo.indexOf('albondigas') === 0) return { excluida: 'Las albóndigas no se recomiendan para gatos. Calcula la ración de ' + nom + ' con Tribu Natural.' };
    if (estado === 'lactante' && !P.semLact[esp][Math.floor(num(m.semana))]) return { excluida: nom + ' está en la etapa de destete. Su ración cambia día a día según cuánto coman sus crías; un asesor nutricional debe ajustarla.' };
    if (peso > P.maxPeso[esp]) return { excluida: 'El peso de ' + nom + ' (' + String(peso).replace('.', ',') + ' kg) está fuera del rango de la calculadora. Revisa el dato o consulta con el asesor nutricional.' };
    if (esp === 'gato' && meses >= 12 && peso < P.minGatoAdulto) avisos.push('Verifica el peso: ' + String(peso).replace('.', ',') + ' kg es muy bajo para un gato adulto.');

    // Paso 3. Etapa de vida
    var anios = Math.floor(meses / 12), etapa, edadSenior = null;
    if (meses < 12) etapa = 'cachorro';
    else {
      edadSenior = esp === 'perro' ? redondear(P.seniorPerro.k * Math.pow(peso, P.seniorPerro.e)) : P.seniorGato;
      etapa = anios >= edadSenior ? 'senior' : 'adulto';
    }

    // Paso 4. Peso de cálculo
    var pc = peso;
    if (estado) { var pa = num(m.pesoAntes); if (pa > 0) pc = pa; }
    else if (cond !== 'ideal') pc = num(m.pesoIdeal);

    // Pasos 5 y 6. Ración base y ajustada (gramos de Tribu Natural)
    var racion, base, ajustes = [], factor = null;
    if (estado) {
      if (estado === 'gestante') factor = P.gestacion[esp][Math.floor(num(m.semana))];
      else {
        var n = Math.floor(num(m.crias)), max;
        if (esp === 'perro') max = Math.min(4, 1.25 + 0.35 * Math.min(n, 4) + 0.20 * Math.max(0, n - 4));
        else max = n <= 2 ? 1.4 : n <= 4 ? 2.1 : 2.4;
        factor = 1 + (max - 1) * P.semLact[esp][Math.floor(num(m.semana))];
      }
      base = adulto(esp, pc);
      racion = base * factor;
      if (meses < 12) {
        racion = Math.max(racion, pc * 1000 * P.tramos[meses] / 100);
        avisos.push(nom + ' todavía está creciendo y además está ' + (estado === 'gestante' ? 'gestante' : 'lactante') + '. Sus necesidades son muy altas y esta ración es solo una referencia. Es importante que un asesor o tu veterinario hagan seguimiento de su peso.');
      } else if (estado === 'gestante') avisos.push('La ración de ' + nom + ' cambia cada semana de la gestación. Vuelve a calcularla cada semana y consulta con nuestro asesor nutricional o con tu veterinario.');
      else avisos.push('La ración de ' + nom + ' depende del número de crías y cambia cada semana. Muchas hembras lactantes necesitan alimento a libre consumo. Consulta con nuestro asesor nutricional o con tu veterinario.');
    } else {
      base = etapa === 'cachorro' ? pc * 1000 * P.tramos[meses] / 100 : adulto(esp, pc);
      var aj = 0, ar = (AJ_RAZA[esp] || {})[m.raza] || 0, ac = P.actividad[m.actividad || 'normal'] || 0;
      if (m.castrado) { aj += P.castrado; ajustes.push(['Castrado(a)', P.castrado]); }
      if (ac) { aj += ac; ajustes.push([m.actividad === 'activo' ? 'Activo' : 'Sedentario', ac]); }
      if (etapa === 'senior') { aj += P.senior; ajustes.push(['Senior', P.senior]); }
      if (ar) { aj += ar; ajustes.push(['Raza: ' + (TENDENCIA[String(ar)] || ''), ar]); }
      if (cond === 'delgado') { aj += P.delgado; ajustes.push(['Delgado(a)', P.delgado]); }
      racion = base * (1 + aj / 100);
      if (etapa === 'cachorro' && meses >= 10) avisos.push('Al cumplir 12 meses, ' + nom + ' pasa a la ración de adulto. Vuelve a calcularla y haz el cambio de forma gradual, en unos días.');
    }
    (m.salud || []).forEach(function (k) { if (SALUD[k]) avisos.push(SALUD[k][1]); });

    // Paso 7. Ración según el tipo de alimentación
    var r = { etapa: etapa, edadSenior: edadSenior, pesoCalculo: pc, base: base, factor: factor, ajustes: ajustes, racion: racion, avisos: avisos, tipo: tipo };
    if (tipo === 'humedo') { r.gramos = Math.max(P.minHumedo, redondear(racion, P.multHumedo)); r.minimo = redondear(racion, P.multHumedo) < P.minHumedo; }
    else if (tipo === 'deshidratado') { var g = redondear(racion * P.reemplazoDesh * P.equivDesh); r.scoops = Math.max(1, redondear(g / P.scoop, 0.5)); r.gramos = r.scoops * P.scoop; r.reducir = true; }
    else if (tipo === 'albondigas') r.albondigas = Math.max(1, redondear(racion / P.albondiga));
    else { r.albondigas = Math.max(1, redondear(racion / P.albondiga * P.snack)); r.reducir = true; }
    return r;
  }

  /* Texto de la porción: «225 g de Tribu Natural» */
  function porcionTxt(r) {
    var f = function (x) { return String(x).replace('.', ','); };
    if (r.tipo === 'humedo') return f(r.gramos) + ' g de Tribu Natural';
    if (r.tipo === 'deshidratado') return f(r.scoops) + (r.scoops === 1 ? ' scoop' : ' scoops') + ' de Tribu Deshidratado (' + f(r.gramos) + ' g)';
    return r.albondigas + (r.albondigas === 1 ? ' albóndiga' : ' albóndigas') + (r.tipo === 'albondigas_snack' ? ' como snack' : '');
  }

  var API = { calcular: calcular, porcionTxt: porcionTxt, redondear: redondear, AJ_RAZA: AJ_RAZA, SALUD: SALUD, P: P };
  if (typeof module !== 'undefined' && module.exports) module.exports = API; else raiz.Racion = API;
})(this);
