/* Case file Back navigation: steps back one screen inside the case file.
   Welcome screen goes back to Course Home. */
(function(){
  var ORDER=['welcome','training','discussion','casestudy','kc','bridge','complete'];
  function prevTarget(){
    if(typeof CS==='undefined') return {home:true};
    var s=CS.section||'welcome';
    if(s==='casestudy' && (CS.caseStep||0)>0) return {step:CS.caseStep-1};
    var i=ORDER.indexOf(s);
    if(i<=0) return {home:true};
    return {section:ORDER[i-1]};
  }
  window.caseBack=function(){
    var t=prevTarget();
    if(t.home){ window.location.href='index.html'; return; }
    if(t.step!==undefined){
      CS.caseStep=t.step; if(typeof CASE_STEP!=='undefined') CASE_STEP=t.step;
      saveState(); document.getElementById('main-content').innerHTML=renderCaseStudy();
    } else {
      if(t.section==='casestudy'){ var n=(typeof CASE_STEPS!=='undefined')?CASE_STEPS.length-1:0; CS.caseStep=n; }
      CS.section=t.section; saveState(); render();
    }
    window.scrollTo({top:0,behavior:'smooth'});
  };
  function label(){
    var t=prevTarget();
    if(t.home) return 'Back to Course Home';
    if(t.step!==undefined) return 'Back to previous step';
    var names={welcome:'Welcome',training:'Training',discussion:'Discussion',casestudy:'Case Study',kc:'Knowledge Check',bridge:'Bridge Forward'};
    return 'Back to '+(names[t.section]||'previous section');
  }
  function decorate(){
    var hb=document.querySelector('header .back-btn');
    if(hb) hb.title=label();
    var main=document.getElementById('main-content'); if(!main) return;
    var rows=main.querySelectorAll('.nav-row');
    rows.forEach(function(r){
      var first=r.firstElementChild;
      if(first && first.tagName==='SPAN' && !first.textContent.trim() && !first.querySelector('.cf-inline-back')){
        first.innerHTML='<button class="btn-secondary cf-inline-back" onclick="caseBack()" title="'+label()+'">&larr; Back</button>';
      }
    });
  }
  var st=document.createElement('style');
  st.textContent='.cf-inline-back{background:transparent;border:1px solid var(--border);color:var(--white-dim);font-family:"DM Mono",monospace;font-size:0.6875rem;padding:10px 16px;cursor:pointer;letter-spacing:.06em}.cf-inline-back:hover{border-color:var(--gold-dim);color:var(--white)}body.light-mode .cf-inline-back{background:#E8E4D9;border:2px solid #5A4010;color:#111;font-weight:700}@media print{.cf-inline-back{display:none!important}}';
  document.head.appendChild(st);
  function start(){
    decorate();
    var main=document.getElementById('main-content');
    if(main) new MutationObserver(decorate).observe(main,{childList:true,subtree:true});
  }
  if(document.readyState==='loading') document.addEventListener('DOMContentLoaded',start); else start();
})();
