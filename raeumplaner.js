(() => {
  const root = document.querySelector('#raeumplaner');
  if (!root) return;
  const find = selector => root.querySelector(selector);
  const types = [
    ['Sofa',200,90,85], ['Kleiderschrank',150,60,200], ['Esstisch',140,80,75],
    ['Stuhl',45,50,85], ['Bett',200,100,65], ['Waschmaschine',60,60,85]
  ];
  const kind = find('select'), inputs = [...root.querySelectorAll('input')];
  const canvas = find('canvas'), ctx = canvas.getContext('2d');
  const items = [];
  const number = n => n.toLocaleString('de-DE',{maximumFractionDigits:3});
  let reverse = false;
  types.forEach(([name], i) => kind.add(new Option(name,i)));
  function draw() {
    const [w,d,h] = inputs.map(el => el.valueAsNumber);
    ctx.clearRect(0,0,720,400);
    if (!inputs.slice(0,3).every(el => el.validity.valid)) return;
    const scale = Math.min(500/(w+d),280/(h+0.42*(w+d)));
    const project = ([x,y,z]) => [360+scale*((reverse?w-x:x)-y-(w-d)/2),215+scale*(0.42*(x*(reverse?-1:1)+(reverse?w:0)+y-(w+d)/2)-z+h/2)];
    function face(points,color) {
      ctx.beginPath();
      points.map(project).forEach(([x,y],i)=>i?ctx.lineTo(x,y):ctx.moveTo(x,y));
      ctx.closePath(); ctx.fillStyle=color; ctx.fill();
      ctx.strokeStyle='rgba(25,39,45,.32)'; ctx.lineWidth=1.1; ctx.stroke();
    }
    const parts=[];
    function block(x,y,z,a,b,c,colors) { parts.push({x:x*w,y:y*d,z:z*h,a:a*w,b:b*d,c:c*h,colors}); }
    const wood=['#c3976c','#ad8059','#e5be92'], upholstery=['#397470','#52938a','#82b7a5'], linen=['#c8b899','#dac8a5','#f1e5ce'], steel=['#a3b3b8','#d3dfe0','#edf1ef'], dark=['#304451','#415866','#627683'];
    const legs = height => {for(const x of [.07,.85]) for(const y of [.07,.85]) block(x,y,0,.08,.08,height,wood);};
    switch(+kind.value) {
      case 0: legs(.2); block(.02,.06,.15,.96,.9,.33,upholstery); block(.05,0,.43,.9,.17,.57,upholstery);
        for(const x of [.1,.505]) block(x,.18,.46,.395,.73,.17,linen);
        for(const x of [0,.90]) block(x,.12,.42,.10,.86,.35,upholstery); break;
      case 1: block(0,0,0,1,.94,1,wood); for(const x of [.01,.505]) block(x,.94,.02,.48,.04,.96,linen);
        for(const x of [.44,.53]) block(x,.98,.44,.018,.02,.11,dark); break;
      case 2: legs(.91); block(0,0,.91,1,1,.09,wood); break;
      case 3: legs(.46); block(0,0,.46,1,1,.09,wood); block(.06,0,.54,.88,.12,.46,upholstery); break;
      case 4: legs(.22); block(0,0,.19,1,1,.25,wood); block(.01,.02,.44,.98,.96,.29,linen); block(0,0,.44,.05,1,.56,wood);
        block(.09,.13,.73,.17,.72,.14,steel); block(.38,.01,.73,.61,.98,.06,upholstery); break;
      case 5: block(0,0,0,1,1,1,steel); break;
    }
    face([[-.08*w,-.08*d,0],[1.08*w,-.08*d,0],[1.08*w,1.08*d,0],[-.08*w,1.08*d,0]],'#dadbd1');
    parts.sort((p,q)=>(reverse?q.x-p.x:p.x-q.x)+(p.y-q.y)+2*(p.z-q.z));
    for(const {x,y,z,a,b,c,colors} of parts) {
      const X=x+a,Y=y+b,Z=z+c,side=reverse?x:X;
      face([[side,y,z],[side,Y,z],[side,Y,Z],[side,y,Z]],colors[0]);
      face([[x,Y,z],[X,Y,z],[X,Y,Z],[x,Y,Z]],colors[1]);
      face([[x,y,Z],[X,y,Z],[X,Y,Z],[x,Y,Z]],colors[2]);
    }
    if (+kind.value===5) {
      for(const [radius,color] of [[.32,'#71878c'],[.25,'#344b58']]) {
        face(Array.from({length:48},(_,i)=>{const t=i*Math.PI/24;return [w*(.5+radius*Math.cos(t)),d,h*.48+w*radius*Math.sin(t)];}),color);
      }
      face([[.1*w,d,.8*h],[.48*w,d,.8*h],[.48*w,d,.91*h],[.1*w,d,.91*h]],'#72858b');
    }
  }
  function choose() {types[kind.value].slice(1).forEach((n,i)=>inputs[i].value=n);draw();}
  kind.onchange=choose; inputs.forEach(el=>el.oninput=draw);
  find('[data-turn]').onclick=()=>{reverse=!reverse;draw();};
  const summary = item => item.qty+' × '+item.name+' ('+item.dims.join(' × ')+' cm)';
  const total = () => items.reduce((n,i)=>n+i.volume,0);
  function refresh() {
    const list=find('ul');list.replaceChildren();
    items.forEach((item,index)=>{
      const row=document.createElement('li'), button=document.createElement('button');
      button.type='button';button.textContent='Entfernen';button.setAttribute('aria-label',summary(item)+' entfernen');
      button.onclick=()=>{items.splice(index,1);refresh();};
      row.append(summary(item)+' ',button);list.append(row);
    });
    find('output').textContent=number(total())+' m³';find('[data-copy]').disabled=!items.length;
  }
  find('[data-add]').onclick=()=>{
    if(!inputs.every(el=>el.reportValidity()))return;
    const [w,d,h,qty]=inputs.map(el=>el.valueAsNumber);
    items.push({name:types[kind.value][0],qty,dims:[w,d,h],volume:w*d*h*qty/1e6});refresh();
  };
  let previous='';
  find('[data-copy]').onclick=()=>{
    const form=document.querySelector('#customer-form'), field=form.elements.Projekt;
    const note='Räumgut: '+items.map(summary).join(', ')+'. Geschätztes Stellvolumen: '+number(total())+' m³.';
    field.value=(previous?field.value.replace(previous,''):field.value).trim();
    field.value+=(field.value?'\n':'')+note;previous=note;
    form.elements.Leistung.value='Entrümpelung';form.elements.Leistung.dispatchEvent(new Event('change',{bubbles:true}));
    location.hash='kontakt';
  };
  choose();refresh();root.hidden=false;
})();
