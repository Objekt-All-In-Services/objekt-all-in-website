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
      box.value=Array.from(new FormData(form)).filter(([key])=>key!=='website').map(([key,val])=>({name:'Name',email:'E-Mail',phone:'Telefon','Rückruf':'Rückruf',message:'Anfrage'}[key]+': '+val)).join('\n');
      box.hidden=false;
      try{await navigator.clipboard.writeText(box.value);hint.textContent='Text kopiert. Bitte in eine E-Mail an info@objekt-services.com einfügen und absenden.'}
      catch{box.focus();box.select();hint.textContent='Bitte den markierten Text kopieren und an info@objekt-services.com senden.'}
    });
    form.addEventListener('input',()=>{box.hidden=true;box.value='';hint.textContent='* Pflichtfelder.'});
    form.hidden=false;
    form.addEventListener('submit', event => {
      event.preventDefault();
      if (!form.reportValidity()) return;
      if(window.sendeAnfrage)window.sendeAnfrage(form,hint);
      else hint.textContent='Direktversand nicht geladen. Bitte kopieren Sie den Text für Webmail.';
    });
  }
})();