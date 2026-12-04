(()=>{
const levels=[['','Unset','#a0afaf'],['Urgent','P0 · Urgent','#ff7777'],['High','P1 · High','#ffc16e'],['Normal','P2 · Normal','#92baff'],['Low','P3 · Low','#9fc3ad']];
function flag(label,id){
 const wrap=document.createElement('span'),select=document.createElement('select');wrap.className='flagPicker';
 wrap.innerHTML='<svg aria-hidden="true" viewBox="0 0 18 18" width="17" height="17"><path d="M3 16V2m0 1c4-3 7 3 12 0l-2 4 2 2c-5 3-8-3-12 0" fill="currentColor" stroke="currentColor" stroke-linejoin="round"/></svg>';
 select.setAttribute('aria-label',label);if(id)select.id=id;
 for(const [value,text,color] of levels){const opt=new Option(text,value);opt.style.color=color;select.add(opt)}
 function tint(){wrap.style.color=levels[select.selectedIndex][2];wrap.dataset.empty=String(!select.value)}
 select.addEventListener('change',tint);select.addEventListener('focus',tint);wrap.append(select);tint();return wrap
}
window.aegisPriority={levels,flag}
})()
