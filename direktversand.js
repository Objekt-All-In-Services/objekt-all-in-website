(() => {
 const forms=document.querySelectorAll('#partner-form,#customer-form,#contact-form');
 for(const form of forms){
  const trap=document.createElement('input');
  trap.type='text';trap.name='website';trap.tabIndex=-1;trap.autocomplete='off';
  trap.style.cssText='display:none!important';form.append(trap);
  for(const field of form.elements){
   const max=({Name:120,Firma:160,Ansprechpartner:120,'E-Mail':180,Telefon:50,Projekt:5000,Auftragsdetails:5000})[field.name];
   if(max)field.maxLength=max;
  }
  form.addEventListener('input',()=>{
   form.querySelector('.oas-receipt')?.classList.remove('oas-receipt');
   const button=form.querySelector('button[type=submit]');
   if(form.dataset.sent){delete form.dataset.sent;button.disabled=false}
   if(form.id==='customer-form')button.textContent=form.elements.namedItem('Fotos')?.files.length?'Mit Fotos per Mail-App senden ↗':'Anfrage senden →';
  });
 }
 window.sendeAnfrage=async(form,note)=>{
  if(form.dataset.busy||form.dataset.sent)return;
  const data=new FormData(form);
  const field=(...keys)=>keys.map(k=>data.get(k)).find(Boolean)?.trim()||'';
  const payload={kind:form.id,name:field('name','Name','Ansprechpartner'),company:field('Firma'),email:field('email','E-Mail'),phone:field('phone','Telefon'),service:[field('Leistung'),field('Rückruf') && 'Rückruf gewünscht '+field('Rückruf')].filter(Boolean).join(' · '),message:field('message','Projekt','Auftragsdetails'),website:field('website')};
  const button=form.querySelector('button[type=submit]');
  note.hidden=false;note.textContent='Ihre Anfrage wird gesendet …';
  const controls=Array.from(form.elements).filter(c=>!c.disabled);
  form.dataset.busy='1';controls.forEach(c=>c.disabled=true);
  const controller=new AbortController(),timer=setTimeout(()=>controller.abort(),25000);
  try{
   const r=await fetch('/api/anfrage',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify(payload),signal:controller.signal});
   if(r.status===400){note.textContent='Bitte prüfen Sie Ihre Angaben und die vollständige E-Mail-Adresse.';return}
   if(r.status===429){note.textContent='Zu viele Anfragen. Bitte warten Sie eine Minute oder rufen Sie uns an.';return}
   if(!r.ok||!(await r.json()).ok)throw new Error();
   note.textContent='Vielen Dank! Ihre Anfrage wurde versendet. Wir melden uns bei Ihnen.';
   form.dataset.sent='1';
   if(Date.now()>=Date.parse('2027-01-01T00:00:00+01:00')){
     const stamp=new Date().toLocaleString('de-DE',{timeZone:'Europe/Berlin'});
     const confirmation='Vielen Dank! Ihre Anfrage wurde am '+stamp+' Uhr (deutsche Zeit) an Objekt All-In Services übermittelt.'+
       (field('Rückruf')?' Ihr Rückrufwunsch ist vermerkt. Wir stimmen den Termin mit Ihnen ab.':' Wir melden uns bei Ihnen.');
     note.classList.add('oas-receipt');
     note.textContent=confirmation;
     const save=document.createElement('button');
     save.type='button';
     save.textContent='Bestätigung speichern';
     save.addEventListener('click',()=>{
       const receipt=[confirmation,payload.service,'info@objekt-services.com','0155 62646210'].filter(Boolean).join('\n');
       const link=document.createElement('a');
       link.download='Anfrage-Objekt-All-In-Services.txt';
       link.href=URL.createObjectURL(new Blob([receipt],{type:'text/plain;charset=utf-8'}));
       link.click();
       setTimeout(()=>URL.revokeObjectURL(link.href),30000);
     });
     note.append(save);
   }
  }catch{
   note.textContent='Versand nicht bestätigt. Bitte rufen Sie uns unter 0155 62646210 an oder kopieren Sie den Text für eine E-Mail an info@objekt-services.com.';
  }finally{
   clearTimeout(timer);delete form.dataset.busy;controls.forEach(c=>c.disabled=false);button.disabled=!!form.dataset.sent;
   note.hidden=false;note.scrollIntoView({block:'nearest'});
  }
 };
})();