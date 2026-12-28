(()=>{'use strict';
const $=(s,root=document)=>root.querySelector(s);const $$=(s,root=document)=>Array.from(root.querySelectorAll(s));
const nav=$('#nav-links'),toggle=$('#nav-toggle');if(toggle&&nav){toggle.addEventListener('click',()=>{const show=nav.classList.toggle('open');toggle.setAttribute('aria-expanded',String(show))});$$('a',nav).forEach(a=>a.addEventListener('click',()=>{nav.classList.remove('open');toggle.setAttribute('aria-expanded','false')}))}
const floor=$('#floor'),height=$('#ceiling'),fill=$('#filling'),result=$('#volume-result'),fillface=$('#cube-fill'),fillface2=$('#cube-fill-2');
const factors={wenig:.12,normal:.28,voll:.52,sehrvoll:.72};
function recalc(){if(!floor||!height||!fill||!result)return;const m=Math.max(0,Math.min(2000,Number(floor.value)||0)),h=Math.max(1,Math.min(5,Number(height.value)||2.5)),f=factors[fill.value]||.28;const value=m*h*f;result.textContent=(Math.round(value*10)/10).toLocaleString('de-DE',{maximumFractionDigits:1})+' m³';const pct=Math.round(f*100);if(fillface)fillface.style.height=pct+'%';if(fillface2)fillface2.style.height=pct+'%';const out=$('#volume-detail');if(out)out.textContent='Unverbindliche Schätzung anhand von Fläche, Raumhöhe und Füllgrad. Die tatsächliche Menge hängt von Möbeln, Demontage und Stapelbarkeit ab.';}
[floor,height,fill].filter(Boolean).forEach(el=>el.addEventListener('input',recalc));recalc();
function collect(form){const d=new FormData(form);const lines=[];for(const [k,v] of d.entries()){if(k!=='website'&&typeof v==='string'&&v.trim())lines.push(k+': '+v.trim())}return lines.join('\n');}
function mailSubmit(formId,subject){const f=$(formId);if(!f)return;
 const copy=document.createElement('button');
 copy.type='button';copy.className='copy-request';copy.textContent='Anfragetext für Webmail kopieren';
 const area=document.createElement('div');area.className='copy-area';area.hidden=true;
 area.innerHTML='<p role="status"></p><textarea aria-label="Anfragetext" rows="6" readonly></textarea><p>Bitte an <strong>info@objekt-services.com</strong> senden. Fotos bei Bedarf separat anhängen.</p>';
 const note=f.querySelector('.mail-note');
 note.before(copy,area);
 function sync(){area.hidden=true;note.hidden=true;copy.hidden=!!f.querySelector('.wizard-controls button[type=submit][hidden]')}
 f.addEventListener('input',sync);f.addEventListener('stepchange',sync);sync();
 copy.addEventListener('click',async()=>{
   if(!f.reportValidity())return;
   const box=area.querySelector('textarea');box.value=collect(f);area.hidden=false;
   const status=area.querySelector('p');
   try{await navigator.clipboard.writeText(box.value);status.textContent='Text kopiert. Fügen Sie ihn in eine neue E-Mail ein.'}
   catch{box.focus();box.select();status.textContent='Bitte den markierten Text kopieren und in Ihre E-Mail einfügen.'}
 });
 f.addEventListener('submit',async e=>{e.preventDefault();if(!f.reportValidity())return;const txt=collect(f);const u='mailto:info@objekt-services.com?subject='+encodeURIComponent(subject+' – '+f.elements.namedItem('Leistung').value)+'&body='+encodeURIComponent(txt);const files=Array.from(f.elements.namedItem('Fotos')?.files || []);
 if(!files.length&&window.sendeAnfrage)return window.sendeAnfrage(f,f.querySelector('.mail-note'));
 if(files.length){
   const note=f.querySelector('.mail-note');
   note.hidden=false;
   if(navigator.canShare?.({files})){
     note.textContent='Wählen Sie Ihre E-Mail-App und senden Sie die Anfrage an info@objekt-services.com.';
     try{
       await navigator.share({files,title:subject,text:txt+'\n\nEmpfänger: info@objekt-services.com'});
       return;
     }catch(error){if(error.name==='AbortError'){note.textContent='Teilen abgebrochen. Ihre Auswahl ist noch vorhanden.';return}}
   }
   const hint='Bitte hängen Sie die ausgewählten Fotos im E-Mail-Programm an: '+files.map(file=>file.name).join(', ');
   note.textContent=hint;
   window.location.href=u+encodeURIComponent('\n\n'+hint);
   return;
 }
 window.location.href=u;const note=$('.mail-note',f)||$('#mail-note');if(note){note.hidden=false;note.textContent='Bitte senden Sie die Nachricht in Ihrer Mail-App ab. Falls sie sich nicht öffnet, kopieren Sie den Anfragetext für Webmail.';}})}
function createCustomerWizard(){
 const f=$('#customer-form');if(!f)return;const grid=$('.calc-form',f);if(!grid)return;
 const fields=Array.from(grid.children);if(fields.length<5)return;
 const photos=document.createElement('label');
 photos.className='field wide';
 photos.innerHTML='Fotos hinzufügen (optional)<input type="file" name="Fotos" accept="image/*" multiple><small>Mit Fotos versenden Sie über Ihre Mail-App. Bitte prüfen Sie dort die Anhänge.</small>';
 const serviceField=f.elements.namedItem('Leistung');
 const details=f.querySelector('textarea[name="Projekt"]') || f.querySelector('textarea');
 if(!details || !serviceField)return;
 const placeholder=details.placeholder;
 function updateHint(){
   details.placeholder=serviceField.value==='Ferienwohnungsreinigung'
    ? 'Ort, Wohnfläche, Zimmer und Bäder, erster Gästewechsel, Check-out und Check-in, gewünschte Häufigkeit'
    : placeholder;
 }
 serviceField.addEventListener('change',updateHint);
 const layouts=[[fields[3]],[fields[4],photos],[fields[0],fields[1],fields[2]]];
 const root=document.createElement('div');const head=document.createElement('div');head.className='wizard-head';head.innerHTML='<div class="wizard-label" id="wizard-label">Schritt 1 von 3 · Leistung wählen</div><div class="wizard-track"><div class="wizard-progress" id="wizard-progress"></div></div>';root.appendChild(head);
 const panels=layouts.map(group=>{const el=document.createElement('div');el.className='calc-form wizard-step';group.forEach(field=>el.appendChild(field));root.appendChild(el);return el;});
 const controls=document.createElement('div');controls.className='wizard-controls';
 const back=document.createElement('button');back.type='button';back.className='btn ghost';back.textContent='Zurück';
 const next=document.createElement('button');next.type='button';next.className='btn dark';next.textContent='Weiter →';
 const submit=$('button[type="submit"]',f);controls.append(back,next);if(submit){submit.removeAttribute('style');controls.appendChild(submit)}
 root.appendChild(controls);grid.replaceWith(root);
 let step=0;const labels=['Leistung wählen','Auftrag beschreiben','Kontaktdaten'];
 function show(n){updateHint();labels[1]=serviceField.value+' · Auftrag beschreiben';step=Math.max(0,Math.min(2,n));panels.forEach((p,i)=>p.hidden=i!==step);$('#wizard-label').textContent='Schritt '+(step+1)+' von 3 · '+labels[step];$('#wizard-progress').style.width=((step+1)/3*100)+'%';back.hidden=step===0;next.hidden=step===2;if(submit)submit.hidden=step!==2;f.dispatchEvent(new Event('stepchange'))}
 function advance(){for(const fld of $$('input,select,textarea',panels[step])){if(!fld.reportValidity())return}show(step+1)}
 back.addEventListener('click',()=>show(step-1));next.addEventListener('click',advance);
 f.addEventListener('submit',event=>{if(step<2){event.preventDefault();event.stopImmediatePropagation();advance()}},true);
 document.addEventListener('click',event=>{
   const link=event.target.closest('a[href="#kontakt"]');
   if(!link || event.ctrlKey || event.metaKey || event.shiftKey || event.altKey)return;
   const service=link.dataset.leistung;
   if(!service){show(0);return}
   const select=f.elements.namedItem('Leistung');
   select.value=service;
   if(!select.value){show(0);return}
   show(1);
   $('#wizard-label').textContent='Schritt 2 von 3 · '+service+' · Auftrag beschreiben';
 });
 const preset=new URLSearchParams(location.search).get('leistung');
 const select=f.elements.namedItem('Leistung');
 if(preset&&Array.from(select.options).some(o=>o.value===preset)){select.value=preset;show(1)}else show(0);
}
createCustomerWizard();
mailSubmit('#customer-form','Neue Kundenanfrage über die Webseite');mailSubmit('#partner-form','Kooperationsanfrage / Auftrag abgeben');
for(const form of $$('#customer-form,#partner-form')){form.hidden=false;form.previousElementSibling.hidden=true}
$$('[data-year]').forEach(e=>e.textContent=new Date().getFullYear());
})();