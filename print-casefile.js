/* Print / Save as PDF for case files.
   Shared by all 13 case files. Builds a print-only view from the learner's saved
   progress (CS, stored in localStorage) and opens the browser print dialog, where
   the learner can choose "Save as PDF". Nothing is sent anywhere. */
(function(){
  function esc(t){return String(t==null?'':t).replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;').replace(/\n/g,'<br>');}
  function cfInfo(){
    var parts=document.title.split('|').map(function(s){return s.trim();});
    return {num:parts[0]||'Case File',title:parts[1]||''};
  }

  /* ---------- styles ---------- */
  var css=''
  +'#print-root{display:none;}'
  +'.pcf-btn{background:transparent;border:1px solid var(--border);color:var(--white-dim);font-family:"DM Mono",monospace;font-size:0.5625rem;padding:6px 11px;cursor:pointer;}'
  +'body.light-mode .pcf-btn{color:#5A4010;border-color:#5A4010;}'
  +'.pcf-modal-bg{position:fixed;inset:0;background:rgba(0,0,0,.55);z-index:1000;display:flex;align-items:center;justify-content:center;padding:20px;}'
  +'.pcf-modal{background:#fff;color:#111;max-width:460px;width:100%;padding:24px 24px 18px;border:2px solid #5A4010;font-family:Inter,Arial,sans-serif;}'
  +'.pcf-modal h3{font-family:"DM Serif Display",Georgia,serif;font-size:1.25rem;margin-bottom:6px;}'
  +'.pcf-modal p{font-size:.8125rem;line-height:1.6;color:#333;margin-bottom:14px;}'
  +'.pcf-choice{display:block;width:100%;text-align:left;border:1px solid #5A4010;background:#fff;padding:12px 14px;margin-bottom:10px;cursor:pointer;font-family:inherit;}'
  +'.pcf-choice:hover{background:#F4F0E4;}'
  +'.pcf-choice b{display:block;font-size:.875rem;margin-bottom:3px;color:#111;}'
  +'.pcf-choice span{font-size:.75rem;color:#444;line-height:1.5;}'
  +'.pcf-cancel{background:none;border:none;color:#5A4010;text-decoration:underline;cursor:pointer;font-size:.75rem;margin-top:4px;}'
  +'.pcf-tip{font-size:.6875rem!important;color:#555!important;margin:8px 0 0!important;}'
  +'@media print{'
  +' body.pcf-printing>*:not(#print-root){display:none!important;}'
  +' body.pcf-printing #print-root{display:block!important;}'
  +' body.pcf-printing{background:#fff!important;}'
  +' body.pcf-printing::before{display:none!important;}'
  +' @page{margin:0.6in;}'
  +'}'
  +'#print-root{--army-dark:#fff;--army-mid:#F2EFE6;--white:#111;--white-dim:#222;--gold:#5A4010;--gold-light:#3A2A08;--gold-dim:#5A4010;--border:rgba(90,64,16,.4);--border-strong:rgba(90,64,16,.7);--accent:#1A4A10;color:#111;background:#fff;font-family:Inter,Arial,sans-serif;font-size:11pt;line-height:1.5;}'
  +'#print-root *{color-adjust:exact;-webkit-print-color-adjust:exact;print-color-adjust:exact;}'
  +'#print-root .screen,#print-root .screen *{animation:none!important;transition:none!important;}#print-root .screen{display:block!important;opacity:1!important;transform:none!important;}'
  +'#print-root .choice-option{display:block!important;pointer-events:none;opacity:1!important;}'
  +'#print-root .choice-option.pcf-chosen{border:2px solid #5A4010!important;background:#F4F0E4!important;font-weight:600;}'
  +'#print-root .choice-option.pcf-faded{opacity:.6!important;}'
  +'#print-root .nav-row,#print-root .btn-row,#print-root .section-nav,#print-root button,#print-root .lede-skip{display:none!important;}'
  +'#print-root .title-main,#print-root .screen-title{font-size:16pt!important;margin:6px 0 8px;}'
  +'#print-root .pcf-cover{border-bottom:2px solid #5A4010;padding-bottom:10px;margin-bottom:16px;}'
  +'#print-root .pcf-cover .k{font-family:"DM Mono",monospace;font-size:8pt;letter-spacing:.14em;text-transform:uppercase;color:#5A4010;}'
  +'#print-root .pcf-cover h1{font-family:"DM Serif Display",Georgia,serif;font-size:22pt;margin:4px 0;}'
  +'#print-root .pcf-cover .m{font-size:9.5pt;color:#333;}'
  +'#print-root .pcf-sec{margin:18px 0 8px;font-family:"DM Mono",monospace;font-size:9pt;letter-spacing:.16em;text-transform:uppercase;color:#5A4010;border-bottom:1px solid #5A4010;padding-bottom:4px;break-after:avoid;page-break-after:avoid;}'
  +'#print-root .pcf-page{break-before:page;page-break-before:always;}'
  +'#print-root .pcf-answer{border:1px solid #999;border-left:4px solid #5A4010;padding:8px 12px;margin:4px 0 14px;min-height:28px;white-space:normal;background:#FBFAF6;}'
  +'#print-root .pcf-empty{color:#888;font-style:italic;}'
  +'#print-root .pcf-q{font-weight:600;margin-top:10px;}'
  +'#print-root .pcf-kc{border:1px solid #ccc;padding:8px 12px;margin-bottom:8px;break-inside:avoid;page-break-inside:avoid;}'
  +'#print-root .pcf-kc .a{color:#1A4A10;font-weight:600;margin-top:4px;}'
  +'#print-root .pcf-kc .w{font-size:9.5pt;color:#333;margin-top:4px;}'
  +'#print-root .pcf-notes{border:1px solid #999;height:120px;margin-top:6px;}'
  +'#print-root .card,#print-root .scenario-box,#print-root .consequence-box,#print-root .insight-box,#print-root .strengths-lens-box,#print-root .reflect-block{break-inside:avoid;page-break-inside:avoid;}'
  +'#print-root .pcf-foot{margin-top:20px;font-size:8pt;color:#666;border-top:1px solid #ccc;padding-top:6px;}';
  var st=document.createElement('style');st.textContent=css;document.head.appendChild(st);

  /* ---------- builders ---------- */
  function strip(html){
    var d=document.createElement('div');d.innerHTML=html;
    d.querySelectorAll('.nav-row,.btn-row,.section-nav,button').forEach(function(e){e.remove();});
    return d;
  }
  function reflectionsHtml(){
    var d=strip(renderDiscussion());
    var r=CS.reflections||{};
    d.querySelectorAll('textarea.reflect-input').forEach(function(t){
      var v=(r[t.id]||'').trim();
      var box=document.createElement('div');box.className='pcf-answer';
      box.innerHTML=v?esc(v):'<span class="pcf-empty">No response saved.</span>';
      t.replaceWith(box);
    });
    d.querySelectorAll('.lede,.eyebrow,.title-main').forEach(function(e){e.remove();});
    return d.innerHTML;
  }
  function caseStudyHtml(){
    var out='', savedStep=CS.caseStep, savedGlobal=(typeof CASE_STEP!=='undefined')?CASE_STEP:0;
    for(var i=0;i<CASE_STEPS.length;i++){
      CS.caseStep=i;
      var d=strip(renderCaseStudy());
      d.querySelectorAll('.eyebrow').forEach(function(e,ix){if(i>0)e.remove();});
      var chosen=CS.decisions&&CS.decisions[i];
      if(CASE_STEPS[i].type==='decision'){
        d.querySelectorAll('.choice-option').forEach(function(o){
          var letter=(o.querySelector('.choice-letter')||{}).textContent||'';
          if(chosen&&letter.trim()===chosen+'.'){o.classList.add('pcf-chosen');o.insertAdjacentHTML('beforeend',' <em>(your choice)</em>');}
          else o.classList.add('pcf-faded');
          o.removeAttribute('style');
        });
        if(!chosen) d.insertAdjacentHTML('beforeend','<p class="pcf-empty">Decision not yet made.</p>');
      }
      out+=d.innerHTML;
    }
    CS.caseStep=savedStep;
    try{CASE_STEP=savedGlobal;}catch(e){}
    return out;
  }
  function decisionsSummaryHtml(){
    var out='';
    CASE_STEPS.forEach(function(step,i){
      if(step.type!=='decision')return;
      var chosen=CS.decisions&&CS.decisions[i];
      var tmp=document.createElement('div');tmp.innerHTML=step.prompt;
      out+='<div class="pcf-q">'+esc(step.label)+'</div><div style="margin:2px 0 6px;">'+tmp.innerHTML+'</div>';
      if(!chosen){out+='<div class="pcf-answer"><span class="pcf-empty">Decision not yet made.</span></div>';return;}
      var opt=step.options.filter(function(o){return o.letter===chosen;})[0]||{};
      var c=step.consequences[chosen]||{};
      var lens='';
      try{var td=getRotatedTheme(CF_ROT_BASE+i);if(td&&CF_STRENGTHS_LENS[i]&&CF_STRENGTHS_LENS[i][td.domain])lens='<div style="margin-top:6px;"><b>Through your '+esc(td.theme)+' lens:</b> '+CF_STRENGTHS_LENS[i][td.domain]+'</div>';}catch(e){}
      out+='<div class="pcf-answer"><b>You chose '+chosen+':</b> '+(opt.text||'')
        +'<div style="margin-top:6px;"><b>What happened:</b> '+(c.text||'')+'</div>'
        +lens
        +'<div style="margin-top:6px;"><b>Insight:</b> '+(c.insight||'')+'</div></div>';
    });
    return out;
  }
  function kcHtml(){
    var out='<p style="margin-bottom:8px;">Your score: <b>'+(CS.sectionsComplete&&CS.sectionsComplete.kc?(CS.kcScore+' of '+KC_QUESTIONS.length):'Not yet taken')+'</b></p>';
    KC_QUESTIONS.forEach(function(q,qi){
      out+='<div class="pcf-kc"><div><b>Q'+(qi+1)+'.</b> '+q.text+' <span style="font-size:8pt;color:#5A4010;">['+esc(q.tag)+']</span></div>'
        +'<div class="a">&#10003; '+String.fromCharCode(65+q.correct)+'. '+q.options[q.correct]+'</div>'
        +'<div class="w"><b>Why:</b> '+q.explain+'</div></div>';
    });
    return out;
  }
  function bridgeHtml(){return strip(renderBridgeForward()).innerHTML;}
  function commitmentHtml(){
    var v=(CS.commitment||'').trim();
    return '<div class="pcf-q">What is one thing you will do differently this week, based on this case?</div>'
      +'<div class="pcf-answer">'+(v?esc(v):'<span class="pcf-empty">No commitment saved.</span>')+'</div>';
  }
  function interviewHtml(){
    return '<div class="pcf-sec">Interview Prep Notes</div>'
      +'<p style="font-size:9.5pt;">Turn one reflection above into a STAR story: <b>Situation</b>, <b>Task</b>, <b>Action</b>, <b>Result</b>. Note which interview questions it answers (for example, &ldquo;Tell me about a time you took over a team&rdquo;).</p>'
      +'<div class="pcf-notes"></div>';
  }

  function build(mode){
    var info=cfInfo();
    var name=CS.name||((typeof getProfile==='function'&&getProfile()||{}).name)||'';
    var date=new Date().toLocaleDateString(undefined,{year:'numeric',month:'long',day:'numeric'});
    var h='<div class="pcf-cover"><div class="k">Interactive PM in USACE &middot; '+esc(info.num)+(mode==='full'?' &middot; Full Case File':' &middot; My Responses')+'</div>'
      +'<h1>'+esc(info.title)+'</h1><div class="m">'+(name?esc(name)+' &middot; ':'')+'Printed '+date+'</div></div>';
    if(mode==='full'){
      h+='<div class="pcf-sec">Lesson</div>'+strip(renderTraining()).innerHTML;
      h+='<div class="pcf-page"></div><div class="pcf-sec">Discussion &amp; Reflection</div>'+reflectionsHtml();
      h+='<div class="pcf-page"></div><div class="pcf-sec">Case Study</div>'+caseStudyHtml();
      h+='<div class="pcf-page"></div><div class="pcf-sec">Knowledge Check</div>'+kcHtml();
      h+='<div class="pcf-sec">Bridge Forward</div>'+bridgeHtml();
      h+='<div class="pcf-sec">My Commitment</div>'+commitmentHtml();
      h+=interviewHtml();
    } else {
      h+='<div class="pcf-sec">My Reflections</div>'+reflectionsHtml();
      h+='<div class="pcf-sec">My Decisions</div>'+decisionsSummaryHtml();
      h+='<div class="pcf-sec">Knowledge Check</div><p>Score: <b>'+(CS.sectionsComplete&&CS.sectionsComplete.kc?(CS.kcScore+' of '+KC_QUESTIONS.length):'Not yet taken')+'</b></p>';
      h+='<div class="pcf-sec">My Commitment</div>'+commitmentHtml();
      h+=interviewHtml();
    }
    h+='<div class="pcf-foot">Responses are saved only on the device and browser where they were entered. EM 5-1-11 &middot; PROSPECT 355.</div>';
    return h;
  }

  function closeModal(){var m=document.getElementById('pcf-modal');if(m)m.remove();}
  window.printCaseFile=function(mode){
    closeModal();
    var root=document.getElementById('print-root');
    if(!root){root=document.createElement('div');root.id='print-root';document.body.appendChild(root);}
    try{root.innerHTML=build(mode);}catch(e){root.innerHTML='<p>Sorry, this case file could not be prepared for printing. ('+esc(e.message)+')</p>';}
    document.body.classList.add('pcf-printing');
    var oldTitle=document.title;
    var info=cfInfo();
    document.title=(info.num.replace(/\s+/g,'')+'_'+info.title.replace(/[^A-Za-z0-9]+/g,'_')+(mode==='full'?'_Full':'_MyResponses')).replace(/_+$/,'');
    setTimeout(function(){window.print();},50);
    var done=function(){document.body.classList.remove('pcf-printing');document.title=oldTitle;window.removeEventListener('afterprint',done);};
    window.addEventListener('afterprint',done);
  };
  window.openPrintMenu=function(){
    closeModal();
    var bg=document.createElement('div');bg.className='pcf-modal-bg';bg.id='pcf-modal';
    bg.onclick=function(e){if(e.target===bg)closeModal();};
    bg.innerHTML='<div class="pcf-modal" role="dialog" aria-label="Print or save as PDF">'
      +'<h3>Print or Save as PDF</h3>'
      +'<p>Choose what to include. In the print window, set the printer (Destination) to <b>Save as PDF</b> or <b>Microsoft Print to PDF</b> to keep a copy.</p>'
      +'<button class="pcf-choice" onclick="printCaseFile(\'responses\')"><b>My Responses</b><span>Your reflections, decisions and what happened, Strengths Lens, knowledge check score, and commitment. Two to four pages; ideal for interview prep.</span></button>'
      +'<button class="pcf-choice" onclick="printCaseFile(\'full\')"><b>Full Case File</b><span>Everything above plus the lesson, full scenario, debrief, and knowledge check answers with explanations.</span></button>'
      +'<p class="pcf-tip">Want all 13 case files in one document? Use <a href="MyJournal.html" style="color:#5A4010;">My PM Journal</a>.</p>'
      +'<button class="pcf-cancel" onclick="document.getElementById(\'pcf-modal\').remove()">Cancel</button></div>';
    document.body.appendChild(bg);
  };
  document.addEventListener('keydown',function(e){if(e.key==='Escape')closeModal();});

  /* ---------- header button ---------- */
  function addButton(){
    var reset=document.getElementById('reset-btn');
    if(!reset||document.getElementById('pcf-btn'))return;
    var b=document.createElement('button');
    b.className='pcf-btn';b.id='pcf-btn';b.type='button';b.title='Print or save this case file as a PDF';
    b.innerHTML='&#9113; Print / PDF';b.onclick=window.openPrintMenu;
    reset.parentNode.insertBefore(b,reset);
  }
  /* ---------- keep saved reflections visible when a learner returns ---------- */
  function prefill(){
    if(!window.CS||CS.section!=='discussion'||!CS.reflections)return;
    ['r1','r2','r3'].forEach(function(id){var t=document.getElementById(id);if(t&&!t.value&&CS.reflections[id])t.value=CS.reflections[id];});
  }
  function prefillCommit(){
    if(!window.CS||CS.section!=='complete'||!CS.commitment)return;
    var t=document.getElementById('commitment');if(t&&!t.value)t.value=CS.commitment;
  }
  if(typeof window.render==='function'){
    var _render=window.render;
    window.render=function(){_render.apply(this,arguments);prefill();prefillCommit();};
    render=window.render;
  }
  addButton();prefill();prefillCommit();
})();
