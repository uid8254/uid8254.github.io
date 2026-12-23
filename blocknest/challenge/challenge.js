(() => {
  const original = ["11100111","11100111","01100010","10011000","00110010","00100100","11111001","00110000"].map(row=>[...row].map(Number));
  const options = {A:[4,0],B:[0,3],C:[6,5]};
  const shape = [[0,0],[0,1],[1,0],[1,1]];
  const ru = document.documentElement.lang === 'ru';
  const strings = ru ? {wait:'Выбери один из трёх вариантов.',best:'Отлично! Две полные линии сразу. Это лучший ход из трёх.',one:'Одна линия! Но один из вариантов очищает сразу две.',none:'Ни одной линии. Попробуй другой вариант.',share:'Найдёшь лучший ход в Block Nest?',copy:'Ссылка скопирована.',fail:'Не удалось скопировать. Скопируй ссылку из адресной строки.'} : {wait:'Choose one of the three positions.',best:'Excellent! Two complete lines at once. This is the best of the three moves.',one:'One line! Another position clears two at once.',none:'No lines this time. Try another position.',share:'Can you find the best move in Block Nest?',copy:'Link copied.',fail:'Could not copy. Copy the link from your address bar.'};
  const board = document.querySelector('#board'), output=document.querySelector('#result'), buttons=[...document.querySelectorAll('[data-choice]')];
  let selected=null, preview=null;
  function evaluate(position) {
    const b=original.map(row=>row.slice()), blocks=shape.map(([dr,dc])=>[position[0]+dr,position[1]+dc]);
    if(blocks.some(([r,c])=>r<0||c<0||r>=8||c>=8||b[r][c])) throw Error('Invalid placement');
    blocks.forEach(([r,c])=>b[r][c]=1);
    const rows=b.flatMap((row,i)=>row.every(Boolean)?[i]:[]);
    const cols=Array.from({length:8},(_,i)=>i).filter(c=>b.every(row=>row[c]));
    return {blocks,rows,cols,count:rows.length+cols.length};
  }
  const results=Object.fromEntries(Object.entries(options).map(([letter,pos])=>[letter,evaluate(pos)]));
  const asKey=(r,c)=>r+','+c;
  function render(){
    const current=selected?results[selected]:null, ghost=preview&&!selected?results[preview]:null;
    const placed=new Set(current?.blocks.map(([r,c])=>asKey(r,c))||[]);
    const hovering=new Set(ghost?.blocks.map(([r,c])=>asKey(r,c))||[]);
    board.replaceChildren();
    for(let r=0;r<8;r++)for(let c=0;c<8;c++){
      const el=document.createElement('span');el.className='cell';el.setAttribute('aria-hidden','true');
      if(original[r][c])el.classList.add('filled');
      if(!current){
        for(const [letter,res] of Object.entries(results)){
          if(res.blocks.some(([br,bc])=>br===r&&bc===c))el.classList.add('candidate');
          if(options[letter][0]===r&&options[letter][1]===c){const label=document.createElement('b');label.className='letter';label.textContent=letter;el.append(label);}
        }
      }
      if(hovering.has(asKey(r,c)))el.classList.add('preview');
      if(placed.has(asKey(r,c)))el.classList.add('placed');
      if(current&&(current.rows.includes(r)||current.cols.includes(c)))el.classList.add('cleared');
      board.append(el);
    }
    buttons.forEach(b=>b.setAttribute('aria-pressed',String(selected===b.dataset.choice)));
  }
  buttons.forEach(b=>{
    const choice=b.dataset.choice;
    b.addEventListener('mouseenter',()=>{preview=choice;render();});
    b.addEventListener('mouseleave',()=>{preview=null;render();});
    b.addEventListener('focus',()=>{preview=choice;render();});
    b.addEventListener('blur',()=>{preview=null;render();});
    b.addEventListener('click',()=>{selected=choice;preview=null;render();const n=results[choice].count;output.textContent=n===2?strings.best:n===1?strings.one:strings.none;});
  });
  document.querySelector('#reset').addEventListener('click',()=>{selected=null;preview=null;render();output.textContent=strings.wait;});
  document.querySelector('#share').addEventListener('click',async()=>{const url=location.origin+location.pathname;
    try{if(navigator.share){await navigator.share({title:'Block Nest',text:strings.share,url});}else{await navigator.clipboard.writeText(url);document.querySelector('#share-status').textContent=strings.copy;}}
    catch(e){if(e.name!=='AbortError')document.querySelector('#share-status').textContent=strings.fail;}
  });
  render();
})();