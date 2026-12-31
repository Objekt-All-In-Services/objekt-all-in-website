(() => {
  'use strict';
  // The public launch follows Berlin time, including on devices abroad.
  const start = Date.parse('2027-01-01T00:00:00+01:00');
  const date = new Intl.DateTimeFormat('de-DE',{timeZone:'Europe/Berlin',year:'numeric',month:'numeric'});
  function init() {
    const parts = date.formatToParts(new Date(Date.now()));
    const month = Number(parts.find(p=>p.type==='month').value);
    document.querySelectorAll('[data-year]').forEach(el=>el.textContent=parts.find(p=>p.type==='year').value);
    if(Date.now()<start){
      setTimeout(init,Math.min(start-Date.now()+100,86400000));
      return;
    }
    const wa = 'https://wa.me/4915562646210';
    function whatsapp(text){
      const a=document.createElement('a');
      a.href=wa;
      a.className='oas-wa';
      a.rel='noopener noreferrer';
      a.target='_blank';
      a.textContent=text;
      a.setAttribute('aria-label','WhatsApp öffnen und Fotos oder eine Anfrage senden');
      return a;
    }
    const bar=document.querySelector('.mobile-action-bar');
    if(bar && !bar.querySelector('.oas-wa'))bar.querySelector('a')?.after(whatsapp('WhatsApp'));
    const methods=document.querySelector('.contact-methods, .form-box > p');
    if(methods){
      const box=document.createElement('div');
      box.className='oas-photos';
      box.append(whatsapp('Fotos per WhatsApp senden ↗'));
      const note=document.createElement('small');
      note.textContent='WhatsApp öffnet sich erst beim Tippen. Fügen Sie dort Fotos, Ort und Wunschtermin hinzu. Bitte keine Personen oder Dokumente abbilden.';
      box.append(note);
      methods.after(box);
    }
    for(const form of document.querySelectorAll('#partner-form,#customer-form,#contact-form')){
      const tel=form.querySelector('input[type="tel"]');
      if(!tel)continue;
      const label=document.createElement('label');
      label.className=(form.id==='contact-form'?'form-field':'field wide')+' oas-callback';
      label.innerHTML='Rückrufwunsch (optional)<select name="Rückruf"><option value="">Kein Rückruf gewünscht</option><option>Mo–Fr, 8–10 Uhr</option><option>Mo–Fr, 10–12 Uhr</option><option>Mo–Fr, 12–15 Uhr</option><option>Mo–Fr, 15–18 Uhr</option><option>Sa, 8–14 Uhr</option></select><small>Wir versuchen, Sie in diesem Zeitraum zu erreichen.</small>';
      tel.closest('label').after(label);
      const slot=label.querySelector('select');
      const sync=()=>{
        tel.required=Boolean(slot.value);
        tel.setCustomValidity(slot.value && tel.value.replace(/\D/g,'').length<5?'Bitte für den Rückruf Ihre Telefonnummer angeben.':'');
        const title=tel.closest('label').firstChild;
        if(title.nodeType===3)title.textContent=slot.value?'Telefon für Rückruf *':'Telefon (freiwillig)';
      };
      slot.addEventListener('change',sync);
      tel.addEventListener('input',sync);
      sync();
    }
    const area=document.getElementById('oas-season');
    if(!area)return;
    const seasons=[
      ['Winter','Winterdienst und Entrümpelung','Wir räumen Schnee auf Ihren Wegen oder entrümpeln vor der Schlüsselübergabe.','Winterdienst','Entrümpelung'],
      ['Frühling','Frühjahrsputz für Haus und Garten','Wir reinigen Treppenhäuser und bringen Rasen, Beete und Außenflächen in Form.','Gartenpflege','Reinigung'],
      ['Sommer','Wer pflegt die Anlage im Urlaub?','Wir mähen den Rasen und übernehmen regelmäßige Kontrollgänge an Ihrer Immobilie.','Gartenpflege','Hausmeisterservice'],
      ['Herbst','Laub entfernen und Wege vorbereiten','Wir räumen Laub von Höfen und Zufahrten. Den Winterdienst können Sie gleich mit uns planen.','Gartenpflege','Winterdienst'],
      ['Winter','Winterdienst für Ihre Immobilie','Welche Flächen sollen wir räumen und streuen? Nennen Sie uns Ort, Fläche und gewünschte Zeiten.','Winterdienst','Hausmeisterservice']
    ];
    const [season,title,description,...services]=seasons[month<=2?0:month<=5?1:month<=8?2:month<=10?3:4];
    area.querySelector('small').textContent=season+' in der Region';
    area.querySelector('h2').textContent=title;
    area.querySelector('p').textContent=description;
    for(const service of services){
      const a=document.createElement('a');
      a.href='#kontakt';
      a.dataset.leistung=service;
      a.textContent=service+' anfragen →';
      area.querySelector('.oas-links').append(a);
    }
    area.hidden=false;
    document.querySelectorAll('[data-oas-launch]').forEach(el=>el.hidden=false);
  }
  init();
})();