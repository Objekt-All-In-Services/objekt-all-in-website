(function () {
  const menuButton = document.querySelector('.menu-toggle');
  const menu = document.querySelector('.nav-links');
  if (menuButton && menu) {
    menuButton.addEventListener('click', () => {
      const isOpen = menu.classList.toggle('open');
      menuButton.setAttribute('aria-expanded', String(isOpen));
    });
    menu.querySelectorAll('a').forEach(a => a.addEventListener('click', () => {
      menu.classList.remove('open');
      menuButton.setAttribute('aria-expanded','false');
    }));
  }
  const year = document.querySelectorAll('[data-year]');
  year.forEach(el => el.textContent = new Date().getFullYear());
  const form = document.querySelector('#contact-form');
  if (form) {
    const copy=document.createElement('button');
    copy.type='button';
    copy.className='btn copy-request';
    copy.textContent='Anfragetext für Webmail kopieren';
    const box=document.createElement('textarea');
    box.readOnly=true;
    box.hidden=true;
    box.rows=7;
    box.style.width='100%';
    box.setAttribute('aria-label','Anfragetext zum Kopieren');
    const hint=document.querySelector('#form-note');
    hint.before(copy,box);
    copy.addEventListener('click',async()=>{
      if(!form.reportValidity())return;
      box.value=Array.from(new FormData(form),([key,val])=>({name:'Name',email:'E-Mail',phone:'Telefon',message:'Anfrage'}[key]+': '+val)).join('\n');
      box.hidden=false;
      try{await navigator.clipboard.writeText(box.value);hint.textContent='Text kopiert. Bitte in eine E-Mail an info@objekt-services.com einfügen und absenden.'}
      catch{box.focus();box.select();hint.textContent='Bitte den markierten Text kopieren und an info@objekt-services.com senden.'}
    });
    form.addEventListener('input',()=>{box.hidden=true;box.value='';hint.textContent='Bitte senden Sie die E-Mail in Ihrem Mailprogramm ab.'});
    form.hidden=false;
    form.addEventListener('submit', event => {
      event.preventDefault();
      if (!form.reportValidity()) return;
      const values = new FormData(form);
      const name = (values.get('name') || '').toString().trim();
      const email = (values.get('email') || '').toString().trim();
      const phone = (values.get('phone') || '').toString().trim();
      const message = (values.get('message') || '').toString().trim();
      const subject = encodeURIComponent('Neue Anfrage über die Webseite von ' + name);
      const body = encodeURIComponent('Name: ' + name + '\nE-Mail: ' + email + '\nTelefon: ' + (phone || 'nicht angegeben') + '\n\nAnfrage:\n' + message);
      window.location.href = 'mailto:info@objekt-services.com?subject=' + subject + '&body=' + body;
      const note = document.querySelector('#form-note');
      if (note) note.textContent = 'Ihr E-Mail-Programm sollte sich jetzt öffnen. Bitte senden Sie die Nachricht dort ab. Falls nichts passiert, kopieren Sie den Anfragetext für Webmail.';
    });
  }
})();