'use strict';
// Premium tools are available only during a verified trial (payments are not connected).
const premiumTools=[
 ['plus-planner','calendar','Planificador inteligente','Encontrá espacio para tus pendientes','Orden automático'],
 ['plus-report','chart','Informe de productividad','Entendé tu progreso semana a semana','Análisis avanzado'],
 ['plus-templates','note','Rutinas y plantillas','Convertí un objetivo en un plan de acción','4 colecciones'],
 ['plus-themes','palette','Temas de autor','Una nueva identidad para tu agenda','3 paletas exclusivas']
];
const premiumPalettes=[['ocean','Océano profundo','#356f79','#bce2e4','#e5f4f2'],['rose','Rosa empolvado','#a25c72','#edc5d0','#faeee9'],['dusk','Crepúsculo','#695e9c','#d2c7ee','#eeedf9']];
let plannerDate=null,plannerStart='09:00',plannerEnd='18:00',plannerDuration=30,plannerDraft=null;
let reportOffset=0,templateKey='week',templateDate=null;
const templateSets={
 week:{name:'Semana en equilibrio',desc:'Empezá la semana con claridad.',icon:'calendar',items:[['Revisar la agenda de esta semana',0,'Personal'],['Definir las tres prioridades',0,'Personal'],['Organizar pendientes',1,'Personal'],['Revisar avances y próximos pasos',3,'Personal'],['Preparar la próxima semana',6,'Personal']]},
 study:{name:'Preparar un examen',desc:'Organizá el estudio en pequeñas sesiones.',icon:'book',items:[['Organizar los temas del examen',0,'Estudios'],['Revisar y resumir los temas principales',1,'Estudios'],['Practicar con preguntas',2,'Estudios'],['Repasar los temas más difíciles',4,'Estudios'],['Hacer un simulacro de examen',5,'Estudios']]},
 project:{name:'Proyecto personal',desc:'Pasá de la idea a los primeros resultados.',icon:'goal',items:[['Definir el objetivo del proyecto',0,'Personal'],['Dividir el proyecto en pasos',1,'Personal'],['Investigar y preparar recursos',2,'Personal'],['Completar el primer paso',3,'Personal'],['Revisar y ajustar el plan',6,'Personal']]},
 work:{name:'Semana de trabajo',desc:'Reservá espacio para lo importante.',icon:'case',items:[['Identificar los entregables de la semana',0,'Trabajo'],['Revisar pendientes y correos',0,'Trabajo'],['Preparar el trabajo prioritario',1,'Trabajo'],['Revisión de mitad de semana',2,'Trabajo'],['Cerrar pendientes y planificar',4,'Trabajo']]}
};
function premiumHeader(title,subtitle){return '<button class="text-link extra-back" data-action="extra" data-value="plus-hub">'+icon('left')+' Thrive Plus</button>'+hero('',title,subtitle)}
function premiumPreview(){return '<div class="premium-preview"><span class="plus-symbol">'+icon('sparkle')+'</span><div><strong>Thrive Plus</strong><small>'+esc(trialCaption())+'</small></div><button class="mini" data-action="extra" data-value="plus">Planes</button></div>'}
function premiumHub(){return '<button class="text-link extra-back" data-action="extra" data-value="menu">'+icon('left')+' Herramientas</button>'+hero('','Tu espacio Plus','Más tiempo para lo que importa.')+
 '<div class="card premium-hub-hero"><span class="plus-symbol">'+icon('sparkle')+'</span><div><h2>Multiplicá tus posibilidades</h2><p>'+(hasPlus()?'Tu prueba está activa. Explorá tus herramientas.':'Desbloqueá estas herramientas con la prueba gratuita.')+'</p></div><button class="primary" data-action="extra" data-value="plus">Ver planes</button></div>'+
 '<div class="premium-tool-grid">'+premiumTools.map(([key,ic,name,desc,tag])=>'<button class="card premium-tool" data-action="extra" data-value="'+key+'"><span class="tool-icon">'+icon(ic)+'</span><span class="premium-tool-tag">'+tag+'</span><h2>'+name+'</h2><p>'+desc+'</p><span class="premium-open">'+(hasPlus()?'Abrir':icon('lock')+' Plus')+' '+icon('right')+'</span></button>').join('')+'</div><p class="premium-note">'+esc(trialCaption())+'</p>'}
function premiumTeaser(){return '<section class="section"><div class="section-head"><h2>Descubrí la experiencia Plus</h2></div><div class="premium-mini-grid">'+premiumTools.map(([key,ic,name])=>'<button class="card premium-mini" data-action="extra" data-value="'+key+'"><span class="tool-icon">'+icon(ic)+'</span><strong>'+name+'</strong>'+icon('right')+'</button>').join('')+'</div><button class="primary premium-explore" data-action="extra" data-value="plus-hub">'+icon('sparkle')+' Explorar herramientas Plus</button><p class="plan-disclaimer">Prueba gratuita, sin tarjeta ni cobros.</p></section>'}
const toMinutes=t=>/^\d{2}:\d{2}$/.test(t||'')?Math.min(1440,Number(t.slice(0,2))*60+Number(t.slice(3))):null;
const timeText=m=>String(Math.floor(m/60)).padStart(2,'0')+':'+String(m%60).padStart(2,'0');
function plannedEnd(t){const start=toMinutes(t.time);return start!==null&&Number.isFinite(t.plannedDuration)&&start+t.plannedDuration<1440?timeText(start+t.plannedDuration):''}
function createPlan(tasks,events,day,start,end,duration){
 const lo=toMinutes(start),hi=toMinutes(end);
 if(lo===null||hi===null||lo>=hi||!Number.isInteger(duration)||duration<15||duration>120)return {error:'Elegí un horario válido y una duración entre 15 y 120 minutos.'};
 const pending=tasks.filter(t=>t.date===day&&!t.time&&!t.done).sort((a,b)=>Number(b.priority==='alta')-Number(a.priority==='alta'));
 const busy=[...events.filter(e=>e.date===day&&e.time).map(e=>{let s=toMinutes(e.time);return [s,toMinutes(e.end)>s?toMinutes(e.end):s+30]}),...tasks.filter(t=>t.date===day&&t.time).map(t=>{let s=toMinutes(t.time);return [s,s+(Number.isFinite(t.plannedDuration)?Math.max(15,t.plannedDuration):30)]})].filter(([s,e])=>s!==null&&e>s).sort((a,b)=>a[0]-b[0]);
 const blocks=[];let cursor=lo;
 for(const t of pending){
   for(const [s,e] of busy){if(cursor+duration<=s)break;if(cursor<e&&cursor+duration>s)cursor=e}
   if(cursor+duration>hi)break;
   blocks.push({id:t.id,title:t.title,priority:t.priority,start:timeText(cursor),end:timeText(cursor+duration)});cursor+=duration;
 }
 return {blocks,unscheduled:pending.length-blocks.length,total:pending.length};
}
function premiumPlanner(){
 const day=plannerDate||today(),pending=data.tasks.filter(t=>t.date===day&&!t.time&&!t.done);
 return premiumHeader('Planificador inteligente','Convertí tus pendientes en bloques de tiempo.')+premiumPreview()+
 '<div class="card premium-panel"><h2>Armá tu día</h2><p class="subtle">Busca huecos entre los eventos con horario y prioriza las tareas pendientes. Reserva 30 minutos para tareas ya agendadas sin duración definida.</p><label class="field">Fecha<input type="date" id="plus-plan-date" value="'+esc(day)+'" required></label><div class="field-row"><label class="field">Desde<input type="time" id="plus-plan-start" value="'+plannerStart+'"></label><label class="field">Hasta<input type="time" id="plus-plan-end" value="'+plannerEnd+'"></label></div><label class="field">Tiempo por tarea<select id="plus-plan-duration">'+[15,25,30,45,60,90,120].map(n=>'<option value="'+n+'" '+(n===plannerDuration?'selected':'')+'>'+n+' minutos</option>').join('')+'</select></label><div class="premium-context">'+icon('tasks')+' '+pending.length+' '+plural(pending.length,'tarea sin horario','tareas sin horario')+'</div><button class="primary" data-action="planner-generate">'+icon('sparkle')+' Organizar mi día</button></div>'+
 (plannerDraft?'<section class="section"><div class="section-head"><h2>Propuesta de agenda</h2></div><div class="card premium-panel">'+(plannerDraft.error?'<p class="subtle">'+esc(plannerDraft.error)+'</p>':plannerDraft.blocks.length?'<div class="plan-timeline">'+plannerDraft.blocks.map(b=>'<div class="plan-block"><div><strong>'+b.start+'</strong><small>'+b.end+'</small></div><i></i><div><strong>'+esc(b.title)+'</strong><small>'+(b.priority==='alta'?'Prioridad alta':'Tarea')+'</small></div></div>').join('')+'</div>'+(plannerDraft.unscheduled?'<p class="subtle">'+plannerDraft.unscheduled+' '+plural(plannerDraft.unscheduled,'tarea queda','tareas quedan')+' sin horario por falta de espacio.</p>':'')+'<button class="primary" data-action="planner-apply">Aplicar horarios a mis tareas</button><p class="plan-disclaimer">Tus eventos y horarios existentes no cambian.</p>':'<p class="subtle">'+(plannerDraft.total?'No hay suficiente espacio en este rango. Probá otro horario o duración.':'No hay tareas pendientes sin horario en esta fecha. Agregá una desde Tareas.')+'</p>')+'</div></section>':'')
}
function weekMetrics(start,end,source){
 const dates=Array.from({length:7},(_,i)=>shift(start,i)).filter(d=>d<=end), tasks=source.tasks.filter(t=>t.date>=start&&t.date<=end), completed=tasks.filter(t=>t.done).length;
 const recorded=dates.filter(d=>source.habits.some(h=>Object.hasOwn(h.log||{},d)));
 const habit=recorded.length&&source.habits.length?Math.round(recorded.reduce((a,d)=>a+source.habits.filter(h=>Number(h.log?.[d]||0)>=h.goal).length/source.habits.length,0)/recorded.length*100):null;
 const daily=dates.map(d=>({date:d,minutes:source.focusSessions.filter(s=>s.date===d).reduce((a,s)=>a+(Number(s.minutes)||0),0)}));
 return {total:tasks.length,completed,rate:tasks.length?Math.round(completed/tasks.length*100):null,habit,recorded:recorded.length,minutes:daily.reduce((a,d)=>a+d.minutes,0),daily};
}
function reportData(){
 const start=shift(monday(today()),reportOffset*7),end=reportOffset===0?today():shift(start,6),priorStart=shift(start,-7),priorEnd=shift(end,-7);
 return {start,end,priorStart,priorEnd,now:weekMetrics(start,end,data),prev:weekMetrics(priorStart,priorEnd,data)};
}
function metricChange(current,previous,unit){if(current===null||previous===null)return 'Sin comparación';const diff=current-previous;return (diff>0?'+':'')+diff+' '+unit+' vs. período anterior'}
function premiumReport(){const {start,end,now,prev}=reportData(),max=Math.max(1,...now.daily.map(d=>d.minutes)),metrics=[['tasks','Tareas completadas',now.rate===null?'—':now.rate+'%',now.completed+' de '+now.total+' tareas · '+metricChange(now.rate,prev.rate,'p. p.')],['leaf','Hábitos logrados',now.habit===null?'—':now.habit+'%',now.recorded+' '+plural(now.recorded,'día con registros','días con registros')+' · '+metricChange(now.habit,prev.habit,'p. p.')],['timer','Concentración',now.minutes+' min',metricChange(now.minutes,prev.minutes,'min')]];
 return premiumHeader('Informe de productividad','Mirá tu evolución, no solo tus pendientes.')+premiumPreview()+
 '<div class="card date-strip month-strip"><button class="icon-btn" data-action="report-shift" data-value="-1" aria-label="Semana anterior">'+icon('left')+'</button><span><strong>'+esc(fmt(start,{day:'numeric',month:'short'}))+' – '+esc(fmt(end,{day:'numeric',month:'short'}))+'</strong></span><button class="mini" data-action="report-current">Actual</button><button class="icon-btn" data-action="report-shift" data-value="1" aria-label="Semana siguiente" '+(reportOffset>=0?'disabled':'')+'>'+icon('right')+'</button></div>'+
 '<div class="premium-metrics">'+metrics.map(([ic,label,value,detail])=>'<div class="card premium-metric"><span>'+icon(ic)+' '+label+'</span><strong>'+value+'</strong><small>'+detail+'</small></div>').join('')+'</div>'+
 '<section class="section"><div class="section-head"><h2>Minutos de concentración por día</h2></div><div class="card premium-panel"><div class="premium-bars">'+now.daily.map(d=>'<div class="premium-bar"><span>'+d.minutes+'</span><div><i style="height:'+Math.min(100,d.minutes/max*100)+'%"></i></div><small>'+esc(fmt(d.date,{weekday:'short'}))+'</small></div>').join('')+'</div><p class="subtle">Basado en las sesiones Pomodoro registradas.</p></div></section>'+
 '<div class="card premium-panel"><h2>Tu informe en un archivo</h2><p class="subtle">Descargá estas métricas y la comparación con el período anterior en formato CSV.</p><button class="primary" data-action="report-export">Descargar CSV</button></div><p class="premium-note">Las tareas se agrupan por su fecha de agenda y estado actual. Los hábitos se calculan sobre los días con registros. La semana en curso se compara con los mismos días de la semana anterior.</p>';
}
function downloadReport(){
 const {start,end,priorStart,priorEnd,now,prev}=reportData(),rows=[['Indicador',start+' a '+end,priorStart+' a '+priorEnd],['Tareas agendadas',now.total,prev.total],['Tareas completadas',now.completed,prev.completed],['Cumplimiento de tareas (%)',now.rate??'',prev.rate??''],['Hábitos logrados (%)',now.habit??'',prev.habit??''],['Días con registro de hábitos',now.recorded,prev.recorded],['Minutos de concentración',now.minutes,prev.minutes]];
 const url=URL.createObjectURL(new Blob(['\uFEFF'+rows.map(r=>r.join(';')).join('\r\n')],{type:'text/csv;charset=utf-8'})),a=document.createElement('a');a.href=url;a.download='thrive-informe-'+start+'.csv';a.click();setTimeout(()=>URL.revokeObjectURL(url),1000);notify('Informe preparado');
}
function premiumTemplates(){const t=templateSets[templateKey],date=templateDate||today();return premiumHeader('Rutinas y plantillas','Empezá con un plan preparado para vos.')+premiumPreview()+
 '<div class="premium-template-grid">'+Object.entries(templateSets).map(([k,s])=>'<button class="card premium-template '+(k===templateKey?'selected-template':'')+'" aria-pressed="'+(k===templateKey)+'" data-action="template-select" data-value="'+k+'"><span class="tool-icon">'+icon(s.icon)+'</span><strong>'+s.name+'</strong><small>'+s.desc+'</small></button>').join('')+'</div>'+
 '<section class="section"><div class="section-head"><h2>'+t.name+'</h2></div><div class="card premium-panel"><label class="field">Fecha de inicio<input type="date" id="template-start" value="'+esc(date)+'" required></label><div class="template-list">'+t.items.map(([title,offset])=>'<div>'+icon('tasks')+'<span>'+title+'</span><small>'+esc(shortDate(shift(date,offset)))+'</small></div>').join('')+'</div><button class="primary" data-action="template-apply">'+icon('plus')+' Agregar '+t.items.length+' tareas a mi agenda</button><p class="plan-disclaimer">No duplica tareas con el mismo nombre y fecha.</p></div></section>'}
function premiumThemes(){return premiumHeader('Temas de autor','Tu agenda, tu estilo.')+premiumPreview()+
 '<div class="premium-themes">'+premiumPalettes.map(([k,label,accent,soft,bg])=>'<article class="card premium-theme"><div class="theme-preview" style="--theme-accent:'+accent+';--theme-soft:'+soft+';--theme-background:'+bg+'"><div class="theme-sample-head"><span>Thrive</span><span>'+icon('settings')+'</span></div><div class="theme-sample-content"><strong>Hoy</strong><div class="theme-sample-card"><i></i><span></span></div><div class="theme-sample-card"><i></i><span></span></div></div><div class="theme-sample-nav"><i>'+icon('home')+'</i>'+icon('tasks')+icon('leaf')+icon('calendar')+'</div></div><div class="theme-details"><strong>'+label+'</strong><button class="mini" aria-pressed="'+(data.prefs.palette===k)+'" data-action="premium-palette" data-value="'+k+'">'+(data.prefs.palette===k?'✓ Aplicado':'Aplicar')+'</button></div></article>').join('')+'</div><button class="text-link theme-default" data-action="extra" data-value="appearance">Volver a las paletas gratuitas</button>'}
function premiumAction(action,value){
 if(/^(planner-|report-|template-|premium-palette)/.test(action)&&!requirePlus('Esta herramienta'))return true;
 switch(action){
 case 'planner-generate':plannerDraft=createPlan(data.tasks,data.events,plannerDate||today(),plannerStart,plannerEnd,plannerDuration);render();return true;
 case 'planner-apply':{if(!plannerDraft?.blocks?.length)return true;const fresh=createPlan(data.tasks,data.events,plannerDate||today(),plannerStart,plannerEnd,plannerDuration);if(JSON.stringify(fresh)!==JSON.stringify(plannerDraft)){plannerDraft=fresh;render();notify('La agenda cambió. Revisá la propuesta actualizada.');return true}for(const b of fresh.blocks){const task=data.tasks.find(t=>t.id===b.id);if(task){task.time=b.start;task.plannedDuration=plannerDuration}}save();plannerDraft=null;render();notify('Horarios agregados a tu agenda');return true}
 case 'report-shift':reportOffset=Math.min(0,reportOffset+Number(value));render();return true;
 case 'report-current':reportOffset=0;render();return true;
 case 'report-export':downloadReport();return true;
 case 'template-select':if(templateSets[value]){templateKey=value;render()}return true;
 case 'template-apply':{const day=templateDate||today();let n=0;for(const [title,offset,category] of templateSets[templateKey].items){const date=shift(day,offset);if(data.tasks.some(t=>t.title.trim().toLowerCase()===title.toLowerCase()&&t.date===date))continue;data.tasks.push({id:uid(),title,date,time:'',category,priority:'normal',done:false,reminder:'',repeat:'none'});n++}if(n)save();render();notify(n?n+' '+plural(n,'tarea agregada','tareas agregadas'):'Estas tareas ya están en tu agenda');return true}
 case 'premium-palette':if(premiumPalettes.some(p=>p[0]===value)){data.prefs.palette=value;save();applyAppearance();render();notify('Tema aplicado')}return true;
 default:return false
 }
}
function premiumChange(e){let id=e.target.id,v=e.target.value;
 if(id==='plus-plan-date'){if(v)plannerDate=v;else{e.target.value=plannerDate||today();return true}}
 else if(id==='plus-plan-start'){if(v)plannerStart=v;else{e.target.value=plannerStart;return true}}
 else if(id==='plus-plan-end'){if(v)plannerEnd=v;else{e.target.value=plannerEnd;return true}}
 else if(id==='plus-plan-duration')plannerDuration=Number(v);
 else if(id==='template-start'){if(v)templateDate=v;else{e.target.value=templateDate||today();return true}render();return true}
 else return false;
 plannerDraft=null;render();return true;
}
