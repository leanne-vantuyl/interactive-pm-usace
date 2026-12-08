/* PM's Toolbelt fill-in worksheets: RACI matrix, meeting agenda, parking lot,
   decision log, risk register, lessons learned.
   Nothing is saved or sent. Participants print to PDF or download a CSV (opens in Excel). */
(function(){
  function esc(t){return String(t==null?'':t).replace(/[&<>"]/g,function(c){return {'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c];});}
  var THREAT=['Avoid','Transfer','Mitigate','Accept'], OPP=['Exploit','Share','Enhance','Accept'];
  function ratingOf(score){ if(!score) return ''; return score>=17?'High':score>=9?'Medium':'Low'; }

  var SHEETS={
    raci:{
      title:'RACI Matrix',
      note:'One A per row. At least one R. C = consulted before; I = informed after.',
      cols:[
        {key:'item',label:'Decision or Deliverable',type:'text',w:'26%',ph:'e.g., Approve revised schedule baseline'},
        {key:'r1',label:'PM',type:'raci',head:true},
        {key:'r2',label:'Cost Engineer',type:'raci',head:true},
        {key:'r3',label:'Scheduler',type:'raci',head:true},
        {key:'r4',label:'Contracting Officer',type:'raci',head:true},
        {key:'r5',label:'Real Estate',type:'raci',head:true},
        {key:'r6',label:'Environmental',type:'raci',head:true},
        {key:'r7',label:'RMO',type:'raci',head:true},
        {key:'chk',label:'Check',type:'calc',calc:function(r,sheet){
          var a=0,rr=0;sheet.cols.forEach(function(c){if(c.type==='raci'){var v=r[c.key];if(v==='A'||v==='A/R')a++;if(v==='R'||v==='A/R')rr++;}});
          if(!r.item&&!a&&!rr) return '';
          if(a!==1) return a===0?'Needs an A':'Too many A\u2019s';
          if(rr<1) return 'Needs an R';
          return 'OK';}}
      ],
      rows:3
    },
    agenda:{
      title:'Meeting Agenda Planner',
      note:'Time-sensitive items go first. If it has no decision or discussion attached, consider an email instead.',
      cols:[
        {key:'item',label:'Agenda Item',type:'text',w:'30%',ph:'e.g., Chiller submittal decision'},
        {key:'owner',label:'Owner',type:'text',w:'13%'},
        {key:'kind',label:'Type',type:'select',opts:['','Decision','Discussion','Information']},
        {key:'ts',label:'Time-Sensitive?',type:'select',opts:['','Yes','No']},
        {key:'deadline',label:'Decision Needed By',type:'text',w:'12%'},
        {key:'min',label:'Minutes',type:'number',min:0,max:240},
        {key:'flag',label:'Meeting or Email?',type:'calc',calc:function(r){
          if(!r.item) return '';
          if(r.kind==='Information'&&r.ts!=='Yes') return 'Could be an email';
          if(r.ts==='Yes') return 'Protect: put first';
          return 'Meeting';}}
      ],
      rows:4,
      footer:function(rows){var t=0;rows.forEach(function(r){t+=parseInt(r.min,10)||0;});return t?('Total planned time: '+t+' min'):'';},
      sortable:{label:'Sort: Time-Sensitive First',fn:function(a,b){var o={'Yes':0,'':1,'No':2};return (o[a.ts]-o[b.ts]);}}
    },
    parking:{
      title:'Parking Lot',
      note:'A parking lot only works if parked items come back. Give every item an owner and a revisit date.',
      cols:[
        {key:'topic',label:'Topic',type:'text',w:'34%'},
        {key:'by',label:'Raised By',type:'text'},
        {key:'owner',label:'Owner',type:'text'},
        {key:'when',label:'Revisit When',type:'select',opts:['','After this meeting','Next week’s agenda','Separate meeting','Email follow-up']},
        {key:'status',label:'Status',type:'select',opts:['','Open','Scheduled','Closed']}
      ],
      rows:3
    },
    decisions:{
      title:'Decision Log',
      note:'Record the decision, who made it, and why, so no one has to re-litigate it later.',
      cols:[
        {key:'date',label:'Date',type:'text',w:'11%',ph:'DD MMM YY'},
        {key:'decision',label:'Decision',type:'text',w:'32%'},
        {key:'by',label:'Decided By',type:'text'},
        {key:'basis',label:'Basis / Notes',type:'text',w:'30%'}
      ],
      rows:3
    },
    risk:{
      title:'Risk Register',
      note:'Probability and Impact are each 1 to 5. Score = P × I: High 17 to 25, Medium 9 to 16, Low 8 or below. In Civil Works, the official record is the Enterprise Risk Register.',
      cols:[
        {key:'desc',label:'Risk (cause and effect)',type:'text',w:'22%',ph:'If the vendor delivers late, then...'},
        {key:'type',label:'Type',type:'select',w:'110px',opts:['','Threat','Opportunity']},
        {key:'owner',label:'Owner',type:'text',w:'11%'},
        {key:'trigger',label:'Monitoring Trigger',type:'text',w:'15%'},
        {key:'p',label:'P 1\u20135',type:'number',w:'64px',min:1,max:5},
        {key:'i',label:'I 1\u20135',type:'number',w:'64px',min:1,max:5},
        {key:'score',label:'Score',type:'calc',calc:function(r){var p=+r.p,i=+r.i;return (p>=1&&p<=5&&i>=1&&i<=5)?String(p*i):'';}},
        {key:'rating',label:'Rating',type:'calc',calc:function(r){var p=+r.p,i=+r.i;return (p>=1&&p<=5&&i>=1&&i<=5)?ratingOf(p*i):'';}},
        {key:'resp',label:'Response',type:'select',w:'110px',optsFn:function(r){return ['' ].concat(r.type==='Opportunity'?OPP:r.type==='Threat'?THREAT:THREAT.concat(['Exploit','Share','Enhance']));}},
        {key:'plan',label:'Response Plan',type:'text',w:'15%'}
      ],
      rows:3,
      sortable:{label:'Sort: Highest Score First',fn:function(a,b){return ((+b.p*+b.i)||0)-((+a.p*+a.i)||0);}}
    },
    lessons:{
      title:'Lessons Learned',
      note:'Write about the process, not the person. The audience is the next PDT.',
      cols:[
        {key:'phase',label:'Phase',type:'select',opts:['','Initiation','Planning','Execution','Closeout']},
        {key:'cat',label:'Category',type:'select',opts:['','Went well (repeat)','Did not go well (improve)','Do differently']},
        {key:'what',label:'What Happened (process-focused)',type:'text',w:'30%'},
        {key:'rec',label:'Recommendation for the Next PDT',type:'text',w:'30%'}
      ],
      rows:3,
      sortable:{label:'Sort: AAR Order',fn:function(a,b){var o={'Went well (repeat)':0,'Did not go well (improve)':1,'Do differently':2,'':3};return o[a.cat]-o[b.cat];}}
    }
  };

  var STATE={};
  function blankRow(sheet){var r={};sheet.cols.forEach(function(c){r[c.key]='';});return r;}
  function init(id){var sh=SHEETS[id];STATE[id]={heads:{},rows:[]};for(var n=0;n<sh.rows;n++)STATE[id].rows.push(blankRow(sh));sh.cols.forEach(function(c){if(c.head)STATE[id].heads[c.key]=c.label;});}
  function headLabel(id,c){return c.head?(STATE[id].heads[c.key]||''):c.label;}

  function cell(id,ri,c,r){
    var sh=SHEETS[id],v=r[c.key];
    var a=' data-s="'+id+'" data-r="'+ri+'" data-k="'+c.key+'"';
    if(c.type==='text') return '<textarea rows="1"'+a+' placeholder="'+esc(ri===0?(c.ph||''):'')+'" aria-label="'+esc(headLabel(id,c))+'">'+esc(v)+'</textarea>';
    if(c.type==='number') return '<input type="number" inputmode="numeric" min="'+c.min+'" max="'+c.max+'"'+a+' value="'+esc(v)+'" aria-label="'+esc(headLabel(id,c))+'">';
    if(c.type==='raci'){var o=['','R','A','C','I','A/R'];return '<select'+a+' class="ws-raci" aria-label="'+esc(headLabel(id,c))+'">'+o.map(function(x){return '<option'+(x===v?' selected':'')+'>'+x+'</option>';}).join('')+'</select>';}
    if(c.type==='select'){var opts=c.optsFn?c.optsFn(r):c.opts;if(v&&opts.indexOf(v)<0)opts=opts.concat([v]);return '<select'+a+' aria-label="'+esc(headLabel(id,c))+'">'+opts.map(function(x){return '<option'+(x===v?' selected':'')+'>'+esc(x)+'</option>';}).join('')+'</select>';}
    if(c.type==='calc'){var out=c.calc(r,sh);var cls=/^(OK|Low|Meeting)$/.test(out)?'ok':/^(High|Needs|Too)/.test(out)?'bad':/^(Medium|Could|Protect)/.test(out)?'mid':'';return '<span class="ws-calc '+cls+'" data-calc="'+id+'-'+ri+'-'+c.key+'">'+esc(out)+'</span>';}
    return '';
  }

  function render(id){
    var host=document.querySelector('.tb-sheet[data-sheet="'+id+'"]');if(!host)return;
    var sh=SHEETS[id],st=STATE[id];
    var h='<div class="ws-wrap"><table class="ws-table"><thead><tr>';
    sh.cols.forEach(function(c){
      h+='<th'+(c.w?' style="width:'+c.w+'"':'')+'>'+(c.head?'<input class="ws-head" data-s="'+id+'" data-h="'+c.key+'" value="'+esc(st.heads[c.key])+'" aria-label="Role name">':esc(c.label))+'</th>';
    });
    h+='<th class="ws-x-col" aria-label="Remove row"></th></tr></thead><tbody>';
    st.rows.forEach(function(r,ri){
      h+='<tr>';sh.cols.forEach(function(c){h+='<td>'+cell(id,ri,c,r)+'</td>';});
      h+='<td class="ws-x-col"><button type="button" class="ws-x" title="Remove row" onclick="tbSheet.del(\''+id+'\','+ri+')">&times;</button></td></tr>';
    });
    h+='</tbody></table></div>';
    var foot=sh.footer?sh.footer(st.rows):'';
    h+='<div class="ws-foot" data-foot="'+id+'">'+esc(foot)+'</div>';
    h+='<div class="tb-actions"><button type="button" class="tb-btn tb-btn-ghost" onclick="tbSheet.add(\''+id+'\')">+ Add Row</button>';
    if(sh.sortable)h+='<button type="button" class="tb-btn tb-btn-ghost" onclick="tbSheet.sort(\''+id+'\')">'+esc(sh.sortable.label)+'</button>';
    h+='<button type="button" class="tb-btn" onclick="tbSheet.print(\''+id+'\')">Print / PDF</button><button type="button" class="tb-btn tb-btn-ghost" onclick="tbSheet.csv(\''+id+'\')">Download CSV</button><button type="button" class="tb-btn tb-btn-ghost" onclick="tbSheet.clear(\''+id+'\')">Clear</button></div>';
    host.innerHTML=h;
    host.querySelectorAll('textarea').forEach(grow);
  }
  function grow(t){t.style.height='auto';t.style.height=(t.scrollHeight+2)+'px';}

  function refreshCalcs(id,ri){
    var sh=SHEETS[id],r=STATE[id].rows[ri];
    sh.cols.forEach(function(c){
      if(c.type==='calc'){var el=document.querySelector('[data-calc="'+id+'-'+ri+'-'+c.key+'"]');if(el){var td=el.parentNode;td.innerHTML=cell(id,ri,c,r);}}
      if(c.optsFn){var sel=document.querySelector('select[data-s="'+id+'"][data-r="'+ri+'"][data-k="'+c.key+'"]');if(sel){var opts=c.optsFn(r);if(r[c.key]&&opts.indexOf(r[c.key])<0){r[c.key]='';}sel.parentNode.innerHTML=cell(id,ri,c,r);}}
    });
    var f=document.querySelector('[data-foot="'+id+'"]');if(f&&sh.footer)f.textContent=sh.footer(STATE[id].rows);
  }

  document.addEventListener('input',function(e){
    var t=e.target;
    if(t.dataset&&t.dataset.h){STATE[t.dataset.s].heads[t.dataset.h]=t.value;return;}
    if(!t.dataset||!t.dataset.s||t.dataset.r===undefined)return;
    var id=t.dataset.s,ri=+t.dataset.r;STATE[id].rows[ri][t.dataset.k]=t.value;
    if(t.tagName==='TEXTAREA')grow(t);
    if(t.tagName!=='SELECT')refreshCalcs(id,ri);
  });
  document.addEventListener('change',function(e){
    var t=e.target;if(!t.dataset||!t.dataset.s||t.dataset.r===undefined)return;
    var id=t.dataset.s,ri=+t.dataset.r;STATE[id].rows[ri][t.dataset.k]=t.value;
    if(t.type==='number'){var c=SHEETS[id].cols.filter(function(x){return x.key===t.dataset.k;})[0];var n=parseInt(t.value,10);if(t.value!==''&&(isNaN(n)||n<c.min||n>c.max)){n=isNaN(n)?'':Math.max(c.min,Math.min(c.max,n));t.value=n;STATE[id].rows[ri][t.dataset.k]=String(n);}}
    refreshCalcs(id,ri);
  });

  function rowsWithData(id){var sh=SHEETS[id];return STATE[id].rows.filter(function(r){return sh.cols.some(function(c){return c.type!=='calc'&&r[c.key];});});}
  function val(id,c,r){return c.type==='calc'?c.calc(r,SHEETS[id]):r[c.key];}

  window.tbSheet={
    add:function(id){STATE[id].rows.push(blankRow(SHEETS[id]));render(id);},
    del:function(id,ri){STATE[id].rows.splice(ri,1);if(!STATE[id].rows.length)STATE[id].rows.push(blankRow(SHEETS[id]));render(id);},
    sort:function(id){STATE[id].rows.sort(SHEETS[id].sortable.fn);render(id);},
    clear:function(id){if(rowsWithData(id).length&&!confirmClear())return;init(id);render(id);},
    csv:function(id){
      var sh=SHEETS[id],rows=rowsWithData(id);
      var q=function(x){x=String(x==null?'':x);return /[",\n]/.test(x)?'"'+x.replace(/"/g,'""')+'"':x;};
      var lines=[sh.cols.map(function(c){return q(headLabel(id,c));}).join(',')];
      rows.forEach(function(r){lines.push(sh.cols.map(function(c){return q(val(id,c,r));}).join(','));});
      var blob=new Blob(['﻿'+lines.join('\r\n')],{type:'text/csv'});
      var a=document.createElement('a');a.href=URL.createObjectURL(blob);a.download=sh.title.replace(/[^A-Za-z0-9]+/g,'_')+'.csv';document.body.appendChild(a);a.click();setTimeout(function(){URL.revokeObjectURL(a.href);a.remove();},500);
    },
    print:function(id){
      var sh=SHEETS[id],rows=rowsWithData(id);
      var blank=Math.max(0,8-rows.length);
      var h='<h2 style="font-family:Georgia,serif;margin:0 0 2px">'+esc(sh.title)+'</h2><p style="font-size:10px;margin:0 0 4px">Interactive PM in USACE &middot; PM&#39;s Toolbelt</p><p style="font-size:10.5px;margin:0 0 10px">'+esc(sh.note)+'</p>';
      h+='<table style="width:100%;border-collapse:collapse;font-size:10.5px"><thead><tr>';
      sh.cols.forEach(function(c){h+='<th style="border:1px solid #666;padding:4px;text-align:left;background:#eee">'+esc(headLabel(id,c))+'</th>';});
      h+='</tr></thead><tbody>';
      rows.forEach(function(r){h+='<tr>';sh.cols.forEach(function(c){h+='<td style="border:1px solid #666;padding:4px;vertical-align:top">'+esc(val(id,c,r)).replace(/\n/g,'<br>')+'</td>';});h+='</tr>';});
      for(var n=0;n<blank;n++){h+='<tr>';sh.cols.forEach(function(){h+='<td style="border:1px solid #666;height:22px"></td>';});h+='</tr>';}
      h+='</tbody></table>';
      tbPrintHTML(h,sh.title.replace(/[^A-Za-z0-9]+/g,'_'),sh.cols.length>6);
    }
  };
  function confirmClear(){return window.confirm?window.confirm('Clear this worksheet?'):true;}

  window.tbPrintHTML=function(html,name,landscape){
    var pr=document.getElementById('tb-print');
    if(!pr){pr=document.createElement('div');pr.id='tb-print';document.body.appendChild(pr);}
    pr.innerHTML=html;
    var st=document.getElementById('tb-print-page');if(!st){st=document.createElement('style');st.id='tb-print-page';document.head.appendChild(st);}
    st.textContent='@page{size:'+(landscape?'landscape':'portrait')+';margin:0.5in}';
    var oldTitle=document.title;document.title=name||oldTitle;
    document.body.classList.add('tb-printing');
    var off=function(){document.body.classList.remove('tb-printing');document.title=oldTitle;window.removeEventListener('afterprint',off);};
    window.addEventListener('afterprint',off);window.print();setTimeout(off,1500);
  };
  window.tbPrintCard=function(cardId){
    var c=document.getElementById(cardId);if(!c)return;
    var body=c.querySelector('.proc-card-body').cloneNode(true);
    body.querySelectorAll('.tb-actions,.proc-cf-links,button').forEach(function(x){x.remove();});
    var title=c.querySelector('.proc-card-title').textContent;
    tbPrintHTML('<h2 style="font-family:Georgia,serif;margin:0 0 2px">'+esc(title)+'</h2><p style="font-size:10px;margin:0 0 12px">Interactive PM in USACE &middot; PM&#39;s Toolbelt</p><div class="tb-print-card">'+body.innerHTML+'</div>',title.replace(/[^A-Za-z0-9]+/g,'_'),false);
  };

  function start(){Object.keys(SHEETS).forEach(function(id){if(document.querySelector('.tb-sheet[data-sheet="'+id+'"]')){init(id);render(id);}});}
  if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',start);else start();
})();
