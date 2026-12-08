/* Learning Group slide images for the Course Tracker.
   Draws 16:9 (1920x1080) PNG slides with Canvas: one overview of all groups and one per group,
   showing each member's top 5 CliftonStrengths, the domain they lead with, and why the group is
   balanced. Copy to clipboard (paste into PowerPoint) or download PNG / ZIP. No external libraries. */
(function(){
  var W=1920,H=1080;
  var ORDER=['EX','IN','RB','ST'];
  var COL={EX:'#8E4A4A',IN:'#B08A2E',RB:'#5E8A40',ST:'#3F729E'};
  var TINT={EX:'#F6EAEA',IN:'#F8F1DC',RB:'#EAF2E3',ST:'#E6EFF7'};
  var NAME={EX:'Executing',IN:'Influencing',RB:'Relationship Building',ST:'Strategic Thinking'};
  var VERB={EX:'getting things done',IN:'taking charge and speaking up',RB:'holding the team together',ST:'thinking it through'};
  var INK='#1A1714',MUTED='#6B6358',LINE='#DDD8CE',BG='#FBFAF6',GOLD='#8B6914',NAVY='#1B2A3A';
  var SERIF='Georgia, "Times New Roman", serif', SANS='"Segoe UI", "Helvetica Neue", Arial, sans-serif';

  function D(){return (window.gsData&&window.gsData())||{};}
  function dom(t){return (D().map||{})[t]||null;}
  function counts(themes){var c={EX:0,IN:0,RB:0,ST:0};themes.forEach(function(t){var d=dom(t);if(d)c[d]++;});return c;}
  function leadDomain(m){
    if(!m.themes||!m.themes.length) return null;
    var c=counts(m.themes),best=null,bv=0;
    ORDER.forEach(function(d){if(c[d]>bv){bv=c[d];best=d;}});
    var tied=ORDER.filter(function(d){return c[d]===bv;});
    if(tied.length>1){for(var i=0;i<m.themes.length;i++){var d=dom(m.themes[i]);if(tied.indexOf(d)>-1)return d;}}
    return best;
  }
  window.gsLeadDomain=leadDomain;

  function newCanvas(){var c=document.createElement('canvas');c.width=W;c.height=H;var x=c.getContext('2d');x.fillStyle=BG;x.fillRect(0,0,W,H);x.textBaseline='alphabetic';return [c,x];}
  function font(x,size,weight,fam){x.font=(weight||'400')+' '+size+'px '+(fam||SANS);}
  function rr(x,X,Y,w,h,r){x.beginPath();x.moveTo(X+r,Y);x.arcTo(X+w,Y,X+w,Y+h,r);x.arcTo(X+w,Y+h,X,Y+h,r);x.arcTo(X,Y+h,X,Y,r);x.arcTo(X,Y,X+w,Y,r);x.closePath();}
  function fit(x,text,maxW,size,weight,fam,min){var s=size;font(x,s,weight,fam);while(x.measureText(text).width>maxW&&s>(min||10)){s-=1;font(x,s,weight,fam);}
    if(x.measureText(text).width>maxW){var t=text;while(t.length>1&&x.measureText(t+'…').width>maxW)t=t.slice(0,-1);return {text:t+'…',size:s};}
    return {text:text,size:s};}
  function wrap(x,text,maxW){var words=String(text).split(/\s+/),lines=[],cur='';words.forEach(function(w){var t=cur?cur+' '+w:w;if(x.measureText(t).width>maxW&&cur){lines.push(cur);cur=w;}else cur=t;});if(cur)lines.push(cur);return lines;}

  function header(x,title,sub){
    x.fillStyle=NAVY;x.fillRect(0,0,W,8);
    font(x,26,'600',SANS);x.fillStyle=GOLD;x.fillText(('PROSPECT 355'+(D().cohort?'  \u00b7  '+D().cohort:'')).toUpperCase(),80,78);
    font(x,64,'400',SERIF);x.fillStyle=INK;x.fillText(title,80,150);
    if(sub){font(x,28,'400',SANS);x.fillStyle=MUTED;x.fillText(sub,80,198);}
  }
  function legend(x,y){
    var X=80;font(x,22,'600',SANS);
    ORDER.forEach(function(d){x.fillStyle=COL[d];rr(x,X,y-17,22,22,5);x.fill();x.fillStyle=INK;x.fillText(NAME[d],X+32,y);X+=32+x.measureText(NAME[d]).width+44;});
    font(x,18,'400',SANS);x.fillStyle=MUTED;var n='CliftonStrengths® and the 34 theme names are trademarks of Gallup, Inc.';x.fillText(n,W-80-x.measureText(n).width,y);
  }
  function domainBadges(x,themes,X,Y,size){
    var c=counts(themes);ORDER.forEach(function(d,i){x.globalAlpha=c[d]?1:0.18;x.fillStyle=COL[d];x.beginPath();x.arc(X+i*(size+8)+size/2,Y,size/2,0,Math.PI*2);x.fill();});x.globalAlpha=1;
  }

  /* ---------- Overview slide ---------- */
  function overview(groups){
    var cx=newCanvas(),c=cx[0],x=cx[1];
    var total=groups.reduce(function(a,g){return a+g.length;},0);
    header(x,'Learning Groups',total+' participants in '+groups.length+' groups, each built to mix all four CliftonStrengths domains');
    var n=groups.length,cols=n<=3?n:n<=4?2:n<=6?3:4,rows=Math.ceil(n/cols);
    if(n===4){cols=4;rows=1;}
    var top=240,bottom=H-90,gap=24,left=80,right=W-80;
    var cw=(right-left-gap*(cols-1))/cols,ch=(bottom-top-gap*(rows-1))/rows;
    var maxLen=Math.max.apply(null,groups.map(function(g){return g.length;}));
    groups.forEach(function(g,gi){
      var col=gi%cols,row=Math.floor(gi/cols),X=left+col*(cw+gap),Y=top+row*(ch+gap);
      x.fillStyle='#FFFFFF';rr(x,X,Y,cw,ch,14);x.fill();x.strokeStyle=LINE;x.lineWidth=2;x.stroke();
      var hh=Math.min(64,Math.max(46,ch*0.16));
      x.fillStyle=NAVY;rr(x,X,Y,cw,hh,14);x.fill();x.fillRect(X,Y+hh-14,cw,14);
      font(x,Math.round(hh*0.46),'700',SANS);x.fillStyle='#FFFFFF';x.fillText('Group '+(gi+1),X+20,Y+hh*0.66);
      var all=[].concat.apply([],g.map(function(m){return m.themes;}));
      domainBadges(x,all,X+cw-20-(4*22+3*8),Y+hh/2,22);
      var avail=ch-hh-58,lh=Math.min(54,avail/Math.max(maxLen,1)),fs=Math.max(16,Math.min(30,lh*0.56));
      g.forEach(function(m,mi){
        var ly=Y+hh+14+lh*mi+lh*0.68,ld=leadDomain(m);
        x.fillStyle=ld?COL[ld]:'#BBB';x.beginPath();x.arc(X+30,ly-fs*0.34,fs*0.36,0,Math.PI*2);x.fill();
        var f=fit(x,m.name,cw-60-(ld?0:0),fs,'600',SANS,12);font(x,f.size,'600',SANS);x.fillStyle=INK;x.fillText(f.text,X+52,ly);
      });
      var cov=ORDER.filter(function(d){return counts(all)[d]>0;}).length;
      font(x,20,'600',SANS);x.fillStyle=cov===4?COL.RB:GOLD;x.fillText(cov+' of 4 domains',X+20,Y+ch-20);
    });
    font(x,20,'400',SANS);x.fillStyle=MUTED;x.fillText('Dot color = the domain each person leads with.',80,H-58+0);
    legend(x,H-24);
    return c;
  }

  /* ---------- Per-group slide ---------- */
  function groupSlide(g,gi,nGroups){
    var cx=newCanvas(),c=cx[0],x=cx[1];
    var all=[].concat.apply([],g.map(function(m){return m.themes;})),cnt=counts(all);
    var cov=ORDER.filter(function(d){return cnt[d]>0;});
    header(x,'Group '+(gi+1)+(nGroups?' of '+nGroups:''),g.length+' members  ·  '+cov.length+' of 4 CliftonStrengths domains represented');
    /* left: members */
    var LX=80,LW=1060,top=240,bottom=H-90,rowH=Math.min(150,(bottom-top)/Math.max(g.length,1));
    g.forEach(function(m,mi){
      var Y=top+mi*rowH,ld=leadDomain(m);
      x.fillStyle='#FFFFFF';rr(x,LX,Y,LW,rowH-14,12);x.fill();x.strokeStyle=LINE;x.lineWidth=2;x.stroke();
      x.fillStyle=ld?COL[ld]:'#BBB';rr(x,LX,Y,12,rowH-14,6);x.fill();
      var ns=Math.min(34,rowH*0.25);var f=fit(x,m.name,560,ns,'700',SANS,16);font(x,f.size,'700',SANS);x.fillStyle=INK;x.fillText(f.text,LX+32,Y+ns+14);
      if(ld){font(x,Math.min(22,rowH*0.16),'600',SANS);x.fillStyle=COL[ld];var lt='Leads with '+NAME[ld];x.fillText(lt,LX+LW-24-x.measureText(lt).width,Y+ns+12);}
      var px=LX+32,py=Y+ns+30,ph=Math.min(40,rowH*0.3),ps=Math.min(22,rowH*0.16);font(x,ps,'600',SANS);
      if(!m.themes.length){x.fillStyle=MUTED;x.fillText('No themes on file',px,py+ph*0.68);}
      m.themes.forEach(function(t,ti){
        var d=dom(t),label=(ti+1)+'. '+t,w=x.measureText(label).width+28;
        if(px+w>LX+LW-20){return;}
        x.fillStyle=d?TINT[d]:'#F1F1F1';rr(x,px,py,w,ph,ph/2);x.fill();x.strokeStyle=d?COL[d]:'#CCC';x.lineWidth=2;x.stroke();
        x.fillStyle=d?COL[d]:INK;x.fillText(label,px+14,py+ph*0.68);px+=w+10;
      });
    });
    /* right: why this group */
    var RX=1200,RW=W-80-RX,RY=240,RH=bottom-RY;
    x.fillStyle='#FFFFFF';rr(x,RX,RY,RW,RH,14);x.fill();x.strokeStyle=LINE;x.lineWidth=2;x.stroke();
    font(x,22,'700',SANS);x.fillStyle=GOLD;x.fillText('WHY THIS GROUP',RX+32,RY+50);
    font(x,24,'400',SANS);x.fillStyle=INK;
    var intro=cov.length===4?'Every domain has a voice at this table, so the group can plan, connect, persuade, and deliver.':'This group covers '+cov.length+' of 4 domains. Watch for the missing perspective below.';
    var lines=wrap(x,intro,RW-64),yy=RY+90;lines.forEach(function(l){x.fillText(l,RX+32,yy);yy+=32;});
    yy+=10;var max=Math.max(1,Math.max.apply(null,ORDER.map(function(d){return cnt[d];})));
    var blockH=(RY+RH-28-yy)/4;
    ORDER.forEach(function(d){
      var by=yy;
      font(x,24,'700',SANS);x.fillStyle=COL[d];x.fillText(NAME[d],RX+32,by+26);
      font(x,20,'600',SANS);x.fillStyle=MUTED;var ct=cnt[d]+' theme'+(cnt[d]===1?'':'s');x.fillText(ct,RX+RW-32-x.measureText(ct).width,by+26);
      var bw=RW-64;x.fillStyle='#EFECE4';rr(x,RX+32,by+36,bw,12,6);x.fill();
      if(cnt[d]){x.fillStyle=COL[d];rr(x,RX+32,by+36,Math.max(12,bw*cnt[d]/max),12,6);x.fill();}
      var who=g.filter(function(m){return m.themes.some(function(t){return dom(t)===d;});}).map(function(m){
        var ts=m.themes.filter(function(t){return dom(t)===d;});return m.name.split(' ')[0]+' ('+ts.join(', ')+')';});
      font(x,18,'400',SANS);x.fillStyle=cnt[d]?INK:'#A0402F';
      var txt=cnt[d]?who.join('  ·  '):'Not represented. Ask: who will make sure '+VERB[d]+' happens?';
      var wl=wrap(x,txt,RW-64),maxL=Math.max(1,Math.floor((blockH-84)/22));
      wl.slice(0,maxL).forEach(function(l,li){var s=(li===maxL-1&&wl.length>maxL)?l.replace(/\s*\S*$/,' …'):l;x.fillText(s,RX+32,by+70+li*22);});
      yy+=blockH;
    });
    legend(x,H-24);
    return c;
  }

  function blobOf(c){return new Promise(function(res){c.toBlob(function(b){res(b);},'image/png');});}
  function dl(blob,name){var a=document.createElement('a');a.href=URL.createObjectURL(blob);a.download=name;document.body.appendChild(a);a.click();setTimeout(function(){URL.revokeObjectURL(a.href);a.remove();},800);}
  function cohortTag(){return String(D().cohort||'Cohort').replace(/[^A-Za-z0-9]+/g,'_');}
  function groups(){var g=D().groups;if(!g||!g.length){alert('Load a cohort with registrations first.');return null;}return g;}
  function flash(btn,msg){if(!btn)return;var o=btn.textContent;btn.textContent=msg;setTimeout(function(){btn.textContent=o;},1800);}

  function copyCanvas(c,btn,fallbackName){
    if(navigator.clipboard&&window.ClipboardItem){
      navigator.clipboard.write([new ClipboardItem({'image/png':blobOf(c)})]).then(function(){flash(btn,'Copied. Paste into PowerPoint');},function(){blobOf(c).then(function(b){dl(b,fallbackName);flash(btn,'Downloaded instead');});});
    } else {blobOf(c).then(function(b){dl(b,fallbackName);flash(btn,'Downloaded');});}
  }

  /* minimal ZIP (stored, no compression) */
  var CRC=(function(){var t=[];for(var n=0;n<256;n++){var c=n;for(var k=0;k<8;k++)c=c&1?0xEDB88320^(c>>>1):c>>>1;t[n]=c>>>0;}return t;})();
  function crc32(u){var c=0xFFFFFFFF;for(var i=0;i<u.length;i++)c=CRC[(c^u[i])&255]^(c>>>8);return (c^0xFFFFFFFF)>>>0;}
  function makeZip(files){
    var enc=new TextEncoder(),parts=[],central=[],off=0;
    files.forEach(function(f){
      var name=enc.encode(f.name),d=f.data,crc=crc32(d);
      var lh=new DataView(new ArrayBuffer(30));lh.setUint32(0,0x04034b50,true);lh.setUint16(4,20,true);lh.setUint16(8,0,true);lh.setUint32(14,crc,true);lh.setUint32(18,d.length,true);lh.setUint32(22,d.length,true);lh.setUint16(26,name.length,true);
      parts.push(new Uint8Array(lh.buffer),name,d);
      var ch=new DataView(new ArrayBuffer(46));ch.setUint32(0,0x02014b50,true);ch.setUint16(4,20,true);ch.setUint16(6,20,true);ch.setUint32(16,crc,true);ch.setUint32(20,d.length,true);ch.setUint32(24,d.length,true);ch.setUint16(28,name.length,true);ch.setUint32(42,off,true);
      central.push(new Uint8Array(ch.buffer),name);
      off+=30+name.length+d.length;
    });
    var csize=central.reduce(function(a,p){return a+p.length;},0);
    var end=new DataView(new ArrayBuffer(22));end.setUint32(0,0x06054b50,true);end.setUint16(8,files.length,true);end.setUint16(10,files.length,true);end.setUint32(12,csize,true);end.setUint32(16,off,true);
    return new Blob(parts.concat(central,[new Uint8Array(end.buffer)]),{type:'application/zip'});
  }

  window.gsCopyOverview=function(btn){var g=groups();if(g)copyCanvas(overview(g),btn,'Groups_Overview_'+cohortTag()+'.png');};
  window.gsCopyGroup=function(i,btn){var g=groups();if(g)copyCanvas(groupSlide(g[i],i,g.length),btn,'Group_'+(i+1)+'_'+cohortTag()+'.png');};
  window.gsDownloadGroup=function(i){var g=groups();if(g)blobOf(groupSlide(g[i],i,g.length)).then(function(b){dl(b,'Group_'+(i+1)+'_'+cohortTag()+'.png');});};
  window.gsDownloadAll=function(btn){
    var g=groups();if(!g)return;flash(btn,'Building slides…');
    var canv=[{name:'00_Groups_Overview.png',c:overview(g)}].concat(g.map(function(grp,i){return {name:(i<9?'0':'')+(i+1)+'_Group_'+(i+1)+'.png',c:groupSlide(grp,i,g.length)};}));
    Promise.all(canv.map(function(o){return blobOf(o.c).then(function(b){return b.arrayBuffer();}).then(function(ab){return {name:o.name,data:new Uint8Array(ab)};});}))
      .then(function(files){dl(makeZip(files),'Learning_Group_Slides_'+cohortTag()+'.zip');flash(btn,'Downloaded');});
  };
  window.gsPreview=function(which){var g=groups();if(!g)return null;return which==='overview'?overview(g):groupSlide(g[which],which,g.length);};
})();
