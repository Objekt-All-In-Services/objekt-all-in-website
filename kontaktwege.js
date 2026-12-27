// Nur feste Aktionspfade, keine Formulardaten, Kennungen oder Referrer.
(()=>{
 if(navigator.globalPrivacyControl || navigator.doNotTrack==='1')return;
 function count(kind){
   fetch('/kontaktwege/'+kind+'.txt',{method:'HEAD',credentials:'omit',referrerPolicy:'no-referrer',cache:'no-store',keepalive:true}).catch(()=>{});
 }
 document.addEventListener('click',event=>{
   if(!event.isTrusted||event.defaultPrevented)return;
   const link=event.target.closest('a[href]');
   if(link?.protocol==='tel:')count('telefon');
   if(link?.protocol==='mailto:')count('mail');
   const copy=event.target.closest('button.copy-request');
   if(copy?.form?.checkValidity())count('webmail');
 });
 document.addEventListener('submit',event=>{
   if(!event.isTrusted||!event.defaultPrevented)return;
   const kind={'customer-form':'privat','partner-form':'firma','contact-form':'kontakt'}[event.target.id];
   if(kind)count(kind);
 });
})();
