/* JARVIS PRIME Professional Toolbench 5.23.0
 * Browser-local engineering and productivity tools. Network integrations are
 * explicitly marked as requiring their corresponding connector or native agent.
 */
(() => {
  'use strict';
  const NS = 'http://www.w3.org/2000/svg';
  const css = `
    .fog-pro-grid{display:grid;grid-template-columns:repeat(auto-fit,minmax(min(100%,270px),1fr));gap:12px;margin:12px 0}
    .fog-pro-card{padding:13px;border:1px solid rgba(220,164,95,.2);background:rgba(255,255,255,.025);border-radius:7px;min-width:0}
    .fog-pro-card h4{margin:0 0 10px;color:#dfb779;font:10px ui-monospace,monospace;letter-spacing:.13em}
    .fog-pro-card p,.fog-pro-muted{color:#b4a58c;font:11px/1.5 Segoe UI,Arial,sans-serif}
    .fog-pro-input,.fog-pro-area,.fog-pro-select{box-sizing:border-box;width:100%;margin:5px 0 10px;padding:10px;border:1px solid rgba(255,177,59,.24);background:#090a0d;color:#f1e7d6;border-radius:4px;font:12px Segoe UI,Arial,sans-serif}
    .fog-pro-area{min-height:100px;resize:vertical;line-height:1.5}.fog-pro-row{display:flex;gap:8px;flex-wrap:wrap;align-items:center}.fog-pro-row>*{flex:1 1 130px}
    .fog-pro-result{padding:10px;margin-top:8px;border:1px solid rgba(255,177,59,.13);background:#080a0d;color:#e3d2b7;border-radius:5px;font:11px/1.5 ui-monospace,monospace;white-space:pre-wrap;overflow-wrap:anywhere;max-height:360px;overflow:auto}
    .fog-pro-chart{width:100%;height:auto;max-height:330px;background:#080a0d;border:1px solid rgba(255,177,59,.13);border-radius:5px}
    .fog-pro-badge{display:inline-block;padding:4px 7px;border:1px solid rgba(120,196,145,.35);color:#91d6aa;border-radius:3px;font:9px ui-monospace,monospace;letter-spacing:.08em}
    .fog-pro-warn{border-color:rgba(224,167,84,.4);color:#e4bd7d}.fog-pro-danger{border-color:rgba(218,105,90,.4);color:#f0a79b}
    .fog-pro-preview{max-width:100%;max-height:360px;display:block;margin:8px auto;border:1px solid rgba(255,177,59,.15);border-radius:4px}
    .fog-pro-table{width:100%;border-collapse:collapse;font:11px Segoe UI,Arial,sans-serif;color:#d9cdb9}.fog-pro-table td,.fog-pro-table th{border-bottom:1px solid rgba(255,177,59,.12);padding:6px;text-align:left}
    .fog-pro-canvas{display:block;width:100%;height:auto;background:#080a0d;border:1px solid rgba(255,177,59,.18);touch-action:manipulation}
    @media(max-width:600px){.fog-pro-grid{grid-template-columns:1fr}.fog-pro-row{flex-direction:column;align-items:stretch}}
  `;
  if (!document.getElementById('fogProfessionalToolsStyles')) {
    const style = document.createElement('style'); style.id = 'fogProfessionalToolsStyles'; style.textContent = css; document.head.append(style);
  }
  const cfg = {
    'fog-predict': ['FOG PREDICT', 'Regressione lineare su serie numeriche e previsione esplorativa.'],
    'fog-forecast-lab': ['FOG FORECAST LAB', 'Stima lineare di trend con intervallo descrittivo, non previsione garantita.'],
    'fog-data-science': ['FOG DATA SCIENCE', 'Statistiche descrittive, regressione e analisi di serie.'],
    'fog-graph-studio': ['FOG GRAPH STUDIO', 'Grafici e statistiche su dati inseriti o importati.'],
    'fog-data-cleaner': ['FOG DATA CLEANER', 'Pulizia CSV: duplicati, righe vuote e normalizzazione.'],
    'fog-spreadsheet-pro': ['FOG SPREADSHEET PRO', 'Analisi e pulizia di CSV/TSV nel browser.'],
    'fog-image-forensics': ['FOG IMAGE FORENSICS', 'Metadati tecnici, hash SHA-256 e confronto immagini.'],
    'fog-image-compare': ['FOG IMAGE COMPARE', 'Confronto locale di hash, dimensioni e differenza pixel tra due immagini.'],
    'fog-video-indexer': ['FOG VIDEO INDEXER', 'Estrazione di fotogrammi da un video locale.'],
    'fog-video-analyzer': ['FOG VIDEO ANALYZER', 'Analisi locale di durata, dimensioni e fotogrammi selezionati.'],
    'fog-video-studio': ['FOG VIDEO STUDIO', 'Selezione intervalli, anteprima e lista fotogrammi; rendering video richiede un motore dedicato.'],
    'fog-point-cloud': ['FOG POINT CLOUD', 'Importa XYZ/CSV/PLY e visualizza proiezioni XY.'],
    'fog-room-mapper': ['FOG ROOM MAPPER', 'Disegno di una pianta 2D proporzionata da misure inserite.'],
    'fog-mesh-repair': ['FOG MESH REPAIR', 'Controllo STL e rimozione di facce duplicate o degeneri.'],
    'fog-3d-print-prep': ['FOG 3D PRINT PREP', 'Analisi STL, bounding box, triangoli e volume approssimato.'],
    'fog-3d-scanner-pro': ['FOG 3D SCANNER PRO', 'Preparazione acquisizione multi-foto; la fotogrammetria mesh richiede un motore esterno.'],
    'fog-pcb-studio': ['FOG PCB STUDIO', 'Editor 2D di piazzamento pad e piste con esportazione SVG/JSON.'],
    'fog-pcb-router': ['FOG PCB ROUTER', 'Disegno manuale di pad e piste; non sostituisce ERC/DRC professionali.'],
    'fog-api-tester': ['FOG API TESTER', 'Prove HTTP dal browser, soggette a CORS e alle autorizzazioni dell\'endpoint.'],
    'fog-security-audit': ['FOG SECURITY AUDIT', 'Analisi statica di file sorgente caricati. Non è una certificazione.'],
    'fog-dependency-audit': ['FOG DEPENDENCY AUDIT', 'Analisi manifest e script di progetto; CVE live non incluse.'],
    'fog-code-review': ['FOG CODE REVIEW', 'Controlli statici su file sorgente e checklist di revisione.'],
    'fog-architect': ['FOG ARCHITECT', 'Diagrammi Mermaid esportabili per architetture e processi.'],
    'fog-container-lab': ['FOG CONTAINER LAB', 'Generatore di Dockerfile e compose sicuri come punto di partenza.'],
    'fog-database-studio': ['FOG DATABASE STUDIO', 'Stato e schema informativo del workspace D1; nessuna query SQL arbitraria.'],
    'fog-calendar-pro': ['FOG CALENDAR PRO', 'Crea eventi locali ed esporta calendari ICS.'],
    'fog-meeting-assistant': ['FOG MEETING ASSISTANT', 'Riepiloga trascrizioni fornite e crea verbali; registrazione solo con consenso.'],
    'fog-document-factory': ['FOG DOCUMENT FACTORY', 'Genera documenti HTML/Markdown e stampa in PDF.'],
    'fog-report-builder': ['FOG REPORT BUILDER', 'Costruisci rapporti tecnici e stampali in PDF.'],
    'fog-presentation-studio': ['FOG PRESENTATION STUDIO', 'Crea presentazioni HTML a diapositive ed esporta.'],
    'fog-audio-master': ['FOG AUDIO MASTER', 'Analisi audio locale, forma d’onda, peak/RMS e normalizzazione WAV esportabile.'],
    'fog-asset-manager': ['FOG ASSET MANAGER', 'Catalogo locale di file e manifest dei materiali.'],
    'fog-plugin-studio': ['FOG PLUGIN STUDIO', 'Crea manifest di plugin descrittivi; il codice esterno non viene eseguito.'],
    'fog-digital-twin': ['FOG DIGITAL TWIN', 'Scheda digitale di un dispositivo con proprietà e valori registrati.'],
    'fog-workspace-sync': ['FOG WORKSPACE SYNC', 'Esportazione, ripristino e verifica dell\'archivio PRIME.'],
    'fog-remote-desktop': ['FOG REMOTE DESKTOP', 'Pianifica il collegamento al tuo agente desktop locale. Richiede un host installato.'],
    'fog-render-farm': ['FOG RENDER FARM', 'Gestione concettuale dei nodi; richiede worker di rendering collegati.'],
    'fog-call-assistant': ['FOG CALL ASSISTANT', 'Gestione chiamate disponibile solo in una futura app nativa autorizzata.'],
    'fog-contact-manager': ['FOG CONTACT MANAGER', 'Rubrica locale e note; evita di inserire dati di persone senza autorizzazione.'],
    'fog-multi-brain': ['FOG AI COUNCIL', 'Confronta risposte di più provider AI configurati.'],
    'fog-self-repair': ['FOG SELF-REPAIR', 'Rileva errori comuni e prepara proposte di correzione senza modificare file da solo.'],
    'fog-decision-engine': ['FOG DECISION ENGINE', 'Confronto strutturato di opzioni, vincoli e rischi.'],
    'fog-task-scheduler': ['FOG TASK SCHEDULER', 'Pianifica promemoria e attività; notifiche solo mentre la pagina è attiva.'],
    'fog-access-log': ['FOG ACCESS LOG', 'Consulta il registro locale delle attività PRIME.'],
    'fog-activity-replay': ['FOG ACTIVITY REPLAY', 'Esporta e ricostruisce la sequenza degli eventi registrati, senza ripetere operazioni esterne.'],
    'fog-holo-display': ['FOG HOLO DISPLAY', 'HUD e visualizzazioni cinematiche interattive.'],
    'fog-professional-mode-2': ['FOG PROFESSIONAL MODE 2.0', 'Attiva la modalità professionista globale.'],
    'fog-device-manager': ['FOG DEVICE MANAGER', 'Apre i controlli device già integrati; richiede dispositivi associati.'],
    'fog-smart-environment': ['FOG SMART ENVIRONMENT', 'Apre i controlli smart environment disponibili.'],
    'fog-remote-desktop': ['FOG REMOTE DESKTOP', 'Collegamento futuro a un host desktop autenticato.'],
    'fog-calendar-intelligence': ['FOG CALENDAR INTELLIGENCE', 'Pianificazione di eventi ed esportazione ICS.'],
    "fog-macro-studio": ["FOG MACRO STUDIO", "Editor di macro vocali consentite e test trigger."],
    "fog-agent-marketplace": ["FOG AGENT MARKETPLACE", "Catalogo di profili agente; esecuzione sempre soggetta ad autorizzazioni."],
    "fog-agent-factory": ["FOG AGENT FACTORY", "Crea e archivia profili agente specializzati."],
    "fog-ai-council-pro": ["FOG AI COUNCIL PRO", "Confronta più provider AI configurati."],
    "fog-cad-sketch": ["FOG CAD SKETCH", "Apre il CAD Lab per primitive e trasformazioni; vincoli sketch avanzati non inclusi."],
    "fog-solid-modeler": ["FOG SOLID MODELER", "Modellazione di solidi base nel CAD Lab."],
    "fog-assembly-studio": ["FOG ASSEMBLY STUDIO", "Pannello di prerequisiti per assiemi e vincoli cinematici."],
    "fog-version-control": ["FOG VERSION CONTROL", "Confronta revisioni di file di testo locali."],
    "fog-test-factory": ["FOG TEST FACTORY", "Esegue controlli di contenuto locali e produce report."],
    "fog-database-visualizer": ["FOG DATABASE VISUALIZER", "Mostra stato D1 e conteggio dati del workspace."],
    "fog-deploy-pipeline": ["FOG DEPLOY PIPELINE", "Checklist per build, deploy e rollback autorizzato."],
    "fog-room-reconstruction": ["FOG ROOM RECONSTRUCTION", "Pianta 2D da misure manuali, non fotogrammetria 3D."],
    "fog-object-tracker": ["FOG OBJECT TRACKER", "Apre Vision; tracking video continuo richiede un modello dedicato."],
    "fog-smart-scanner": ["FOG SMART SCANNER", "Apre Scan Lab."],
    "fog-table-extractor": ["FOG TABLE EXTRACTOR", "Pannello estrazione tabellare e CSV."],
    "fog-handwriting-ocr": ["FOG HANDWRITING OCR", "Prerequisiti OCR e avvertenze per scrittura a mano."],
    "fog-remote-desktop": ["FOG REMOTE DESKTOP", "Richiede un agente desktop nativo autenticato."],
    "fog-call-assistant": ["FOG CALL ASSISTANT", "Richiede applicazione nativa telefonica e permessi espliciti."],
    "fog-render-farm": ["FOG RENDER FARM", "Richiede worker rendering autorizzati."],
    "fog-3d-scanner-pro": ["FOG 3D SCANNER PRO", "Raccolta foto per futura fotogrammetria; mesh automatica non inclusa."],
    "fog-workspace-sync": ["FOG WORKSPACE SYNC", "Backup ed export/import manuale del workspace."],
    "fog-device-manager": ["FOG DEVICE MANAGER", "Controllo device abbinati."],
    "fog-smart-environment": ["FOG SMART ENVIRONMENT", "Richiede dispositivi e pairing autorizzati."],
    "fog-3d-animation": ["FOG 3D ANIMATION", "Visualizzazione animazioni glTF; keyframe editor non incluso."],
    "fog-visual-desktop": ["FOG VISUAL DESKTOP", "Analisi di screenshot forniti manualmente."],
    "fog-professional-mode-2": ["FOG PROFESSIONAL MODE 2.0", "Attiva la modalità professionista globale."],
    "fog-emergency-control": ["FOG EMERGENCY CONTROL", "Arresta le attività PRIME compatibili."],
    "fog-security-center": ["FOG SECURITY CENTER", "Apre Trust Layer."],
    "fog-command-wall": ["FOG COMMAND WALL", "Apre la dashboard Fog OS."],
    "fog-calendar-pro": ["FOG CALENDAR PRO", "Crea ed esporta eventi ICS."],
    "fog-mail-intelligence": ["FOG MAIL INTELLIGENCE", "Apre il pannello Communications."],
    "fog-translation-pro": ["FOG TRANSLATION PRO", "Apre il traduttore vocale."],
    "fog-document-factory": ["FOG DOCUMENT FACTORY", "Genera documenti HTML e PDF tramite stampa."],
    "fog-video-studio": ["FOG VIDEO STUDIO", "Estrae frame e prepara intervalli video."],
    "fog-presentation-studio": ["FOG PRESENTATION STUDIO", "Genera presentazioni HTML."],
    "fog-asset-manager": ["FOG ASSET MANAGER", "Crea manifest asset SHA-256."],
    "fog-plugin-studio": ["FOG PLUGIN STUDIO", "Crea manifest plugin senza eseguire codice esterno."],
    "fog-point-cloud": ["FOG POINT CLOUD", "Importa XYZ e PLY ASCII."],
    "fog-data-cleaner": ["FOG DATA CLEANER", "Pulisce CSV e rimuove duplicati."],
    "fog-database-studio": ["FOG DATABASE STUDIO", "Diagnostica del database D1."],
    "fog-version-control-pro": ["FOG VERSION CONTROL PRO", "Confronta due revisioni locali."],
    'fog-meeting-assistant': ['FOG MEETING ASSISTANT', 'Verbali e riepiloghi da trascrizioni fornite.'],
    'fog-mail-intelligence': ['FOG MAIL INTELLIGENCE', 'Bozze e template email; lettura inbox richiede integrazione Gmail autorizzata.'],
    'fog-call-assistant': ['FOG CALL ASSISTANT', 'Stato e prerequisiti per integrazione telefonica nativa.'],
    'fog-translation-pro': ['FOG TRANSLATION PRO', 'Apre il traduttore vocale già disponibile.'],
    'fog-video-studio': ['FOG VIDEO STUDIO', 'Indicizzazione locale e preparazione di tagli. Rendering richiede motore esterno.'],
    'fog-3d-animation': ['FOG 3D ANIMATION', 'Apre il 3D Viewer; editing timeline animazioni avanzato ancora da integrare.'],
    'fog-render-farm': ['FOG RENDER FARM', 'Pannello prerequisiti per nodi di rendering autorizzati.'],
    'fog-command-wall': ['FOG COMMAND WALL', 'Apre Fog OS / panoramica PRIME.'],
    'fog-visual-desktop': ['FOG VISUAL DESKTOP', 'Analisi di screenshot caricati; acquisizione schermo continuo richiede app locale.'],
    'fog-project-blueprint': ['FOG PROJECT BLUEPRINT', 'Brief tecnico con obiettivi, ambito, vincoli e criteri di accettazione.'],
    'fog-state-machine-lab': ['FOG STATE MACHINE LAB', 'Definisce e valida macchine a stati finiti con esportazione Mermaid e JSON.'],
    'fog-power-budget-lab': ['FOG POWER BUDGET LAB', 'Calcola carichi, duty-cycle, energia disponibile e autonomia teorica.'],
    'fog-data-contract-studio': ['FOG DATA CONTRACT STUDIO', 'Progetta e valida contratti dati JSON Schema.'],
    'fog-ui-prototyper': ['FOG UI PROTOTYPER', 'Genera wireframe multi-schermata navigabili ed esportabili in HTML.'],
    'fog-localization-studio': ['FOG LOCALIZATION STUDIO', 'Misura la copertura dei dizionari JSON e trova chiavi mancanti.'],
    'fog-accessibility-auditor': ['FOG ACCESSIBILITY AUDITOR', 'Audit statico HTML per nomi accessibili, alt, label e gerarchia titoli.'],
    'fog-sensor-calibration-lab': ['FOG SENSOR CALIBRATION LAB', 'Calibrazione lineare dei sensori tramite gain, offset e residui.'],
    'fog-requirements-traceability': ['FOG REQUIREMENTS TRACEABILITY', 'Matrice requisiti, test, evidenze e copertura di verifica.'],
    'fog-compatibility-matrix': ['FOG COMPATIBILITY MATRIX', 'Matrice di test tra piattaforme, browser, dispositivi e funzioni.']
  };
  const titles = id => cfg[id] || [String(id).replace(/^fog-/,'FOG ').replace(/-/g,' ').toUpperCase(), 'Strumento professionale PRIME.'];
  const node = (tag, cls, text) => { const n=document.createElement(tag); if(cls)n.className=cls; if(text!==undefined)n.textContent=String(text); return n; };
  const card = (root,title) => { const c=node('section','fog-pro-card'); c.append(node('h4','',title)); root.append(c); return c; };
  const label = (root,title,input) => { const l=node('label','prime-workspace-field'); l.append(node('span','',title),input); root.append(l); return input; };
  const input = (placeholder,value='',type='text') => { const n=node('input','fog-pro-input'); n.type=type;n.placeholder=placeholder;n.value=value;return n; };
  const area = (placeholder,value='') => { const n=node('textarea','fog-pro-area'); n.placeholder=placeholder;n.value=value; return n; };
  const select = (options) => { const n=node('select','fog-pro-select'); for(const [v,t] of options){const o=node('option','',t);o.value=v;n.append(o);} return n; };
  const btn = (root,text,fn) => { const b=node('button','subbtn',text);b.type='button';b.addEventListener('click',async()=>{if(b.disabled)return;b.disabled=true;try{await fn();}catch(e){status(root,e.message||String(e),true);}finally{b.disabled=false;}});root.append(b);return b; };
  const status = (root,text,error=false) => { let s=root.querySelector('.fog-pro-result[data-status]');if(!s){s=node('div','fog-pro-result');s.dataset.status='1';root.append(s);}s.classList.toggle('fog-pro-danger',!!error);s.textContent=String(text||'').slice(0,12000);return s; };
  const download = (name,content,type='text/plain;charset=utf-8') => {const blob=content instanceof Blob?content:new Blob([content],{type});const url=URL.createObjectURL(blob);const a=node('a');a.href=url;a.download=name;document.body.append(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(url),2000);};
  const esc = s => String(s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
  const save = async (ctx,kind,title,content,meta={}) => { if(!ctx?.save)throw new Error('Workspace D1 non disponibile.'); return ctx.save({kind,title,content,meta}); };
  function csvParse(text){const lines=String(text).replace(/^\uFEFF/,'').split(/\r?\n/).filter(Boolean);if(!lines.length)return[];const d=[',',';','\t'].sort((a,b)=>lines[0].split(b).length-lines[0].split(a).length)[0];return lines.map(line=>{const out=[];let cur='',q=false;for(let i=0;i<line.length;i++){const c=line[i];if(c==='"'&&q&&line[i+1]==='"'){cur+='"';i++;}else if(c==='"')q=!q;else if(c===d&&!q){out.push(cur);cur='';}else cur+=c;}out.push(cur);return out;});}
  function chartSvg(points,title='SERIE DATI'){const svg=document.createElementNS(NS,'svg');svg.setAttribute('viewBox','0 0 760 280');svg.setAttribute('class','fog-pro-chart');const cap=document.createElementNS(NS,'text');cap.setAttribute('x','20');cap.setAttribute('y','18');cap.setAttribute('fill','#cda66e');cap.textContent=title;svg.append(cap);for(let i=0;i<5;i++){const line=document.createElementNS(NS,'line');line.setAttribute('x1','45');line.setAttribute('x2','740');line.setAttribute('y1',String(35+i*50));line.setAttribute('y2',String(35+i*50));line.setAttribute('stroke','#292622');svg.append(line);}if(!points.length)return svg;const ys=points.map(p=>p.y),min=Math.min(...ys),max=Math.max(...ys),span=max-min||1;const coords=points.map((p,i)=>[50+i/(Math.max(1,points.length-1))*680,245-(p.y-min)/span*195]);const pl=document.createElementNS(NS,'polyline');pl.setAttribute('fill','none');pl.setAttribute('stroke','#e7b66f');pl.setAttribute('stroke-width','2.5');pl.setAttribute('points',coords.map(p=>p.join(',')).join(' '));svg.append(pl);return svg;}
  function renderPredict(root,id){
    const c=card(root,'SERIE NUMERICA · REGRESSIONE LINEARE');const data=area('Inserisci numeri separati da virgola o nuova riga. Esempio: 12, 14, 13, 17, 19','12, 14, 13, 17, 19, 22');const horizon=input('Quanti punti prevedere?','3','number');label(c,'VALORI OSSERVATI',data);label(c,'ORIZZONTE PREVISIONE',horizon);const result=node('div','fog-pro-result');c.append(result);let last=[];
    btn(c,'CALCOLA TREND E PREVISIONE',()=>{const vals=data.value.split(/[\s,;]+/).map(Number).filter(Number.isFinite);const h=Math.max(1,Math.min(24,Number(horizon.value)||1));if(vals.length<3||vals.length>5000)throw new Error('Inserisci da 3 a 5000 valori numerici.');const n=vals.length,mx=(n-1)/2,my=vals.reduce((s,v)=>s+v,0)/n;let num=0,den=0;vals.forEach((v,i)=>{num+=(i-mx)*(v-my);den+=(i-mx)**2;});const slope=den?num/den:0,intercept=my-slope*mx;const residual=vals.reduce((s,v,i)=>s+(v-(intercept+slope*i))**2,0),rmse=Math.sqrt(residual/n);last=Array.from({length:h},(_,i)=>({x:n+i+1,y:intercept+slope*(n+i)}));result.textContent=`Campioni: ${n}\nMedia: ${my.toFixed(4)}\nPendenza: ${slope.toFixed(5)} / campione\nRMSE storico: ${rmse.toFixed(4)}\n\nStime lineari (non garanzia):\n${last.map((p,i)=>`+${i+1}: ${p.y.toFixed(4)} ± ${rmse.toFixed(4)}`).join('\n')}`;root.querySelectorAll('.fog-pro-chart[data-predict-chart]').forEach(x=>x.remove());const chart=chartSvg(vals.map((y,x)=>({x,y})).concat(last),'TREND / STIMA');chart.dataset.predictChart='1';root.append(chart);});
    btn(c,'ESPORTA STIME CSV',()=>{if(!last.length)throw new Error('Calcola prima una previsione.');download('fog-predict.csv','passo,stima\n'+last.map(p=>`${p.x},${p.y}`).join('\n'),'text/csv');});
  }
  async function renderMesh(root){
    const c=card(root,'STL INSPECTOR / CLEANER');const file=input('Carica file STL');file.type='file';file.accept='.stl,model/stl';label(c,'FILE STL',file);const result=node('div','fog-pro-result');c.append(result);let cleaned='';
    btn(c,'ANALIZZA E RIMUOVI FACCE DUPLICATE / DEGENERI',async()=>{const f=file.files?.[0];if(!f)throw new Error('Seleziona un file STL.');if(f.size>80*1024*1024)throw new Error('Limite file 80 MB.');const buf=await f.arrayBuffer();const view=new DataView(buf);let tris=[];
      if(buf.byteLength>=84&&84+view.getUint32(80,true)*50===buf.byteLength){const count=view.getUint32(80,true);for(let i=0;i<count;i++){const off=84+i*50;const v=[];for(let j=0;j<9;j++)v.push(view.getFloat32(off+12+j*4,true));tris.push(v);}}
      else{const text=new TextDecoder().decode(buf);const matches=[...text.matchAll(/vertex\s+([-+\d.eE]+)\s+([-+\d.eE]+)\s+([-+\d.eE]+)/gi)];for(let i=0;i+2<matches.length;i+=3)tris.push(matches.slice(i,i+3).flatMap(m=>m.slice(1,4).map(Number)));}
      if(!tris.length)throw new Error('STL non riconosciuto o privo di triangoli.');let min=[Infinity,Infinity,Infinity],max=[-Infinity,-Infinity,-Infinity],removed=0;const keys=new Set(),out=[];let volume6=0;
      for(const t of tris){const vs=[[t[0],t[1],t[2]],[t[3],t[4],t[5]],[t[6],t[7],t[8]]];if(vs.flat().some(v=>!Number.isFinite(v))) {removed++;continue;}for(const v of vs)for(let k=0;k<3;k++){min[k]=Math.min(min[k],v[k]);max[k]=Math.max(max[k],v[k]);}
        const [a,b,d]=vs;const ab=b.map((v,k)=>v-a[k]),ac=d.map((v,k)=>v-a[k]);const cross=[ab[1]*ac[2]-ab[2]*ac[1],ab[2]*ac[0]-ab[0]*ac[2],ab[0]*ac[1]-ab[1]*ac[0]];const area=Math.hypot(...cross)/2;if(area<1e-10){removed++;continue;}const key=vs.map(v=>v.map(n=>n.toFixed(5)).join(',')).sort().join('|');if(keys.has(key)){removed++;continue;}keys.add(key);out.push(vs);volume6+=(a[0]*(b[1]*d[2]-b[2]*d[1])+a[1]*(b[2]*d[0]-b[0]*d[2])+a[2]*(b[0]*d[1]-b[1]*d[0]));}
      cleaned='solid foglabs_cleaned\n'+out.map(v=>{const [a,b,d]=v;const ab=b.map((n,k)=>n-a[k]),ac=d.map((n,k)=>n-a[k]);const n=[ab[1]*ac[2]-ab[2]*ac[1],ab[2]*ac[0]-ab[0]*ac[2],ab[0]*ac[1]-ab[1]*ac[0]],l=Math.hypot(...n)||1;return `facet normal ${n.map(x=>x/l).join(' ')}\n outer loop\n vertex ${a.join(' ')}\n vertex ${b.join(' ')}\n vertex ${d.join(' ')}\n endloop\nendfacet`;}).join('\n')+'\nendsolid foglabs_cleaned';
      result.textContent=`File: ${f.name}\nTriangoli iniziali: ${tris.length}\nTriangoli conservati: ${out.length}\nFacce eliminate (degeneri/duplicate/non valide): ${removed}\nBounding box: ${(max[0]-min[0]).toFixed(3)} × ${(max[1]-min[1]).toFixed(3)} × ${(max[2]-min[2]).toFixed(3)} unità\nVolume orientato approssimato: ${Math.abs(volume6/6).toFixed(3)} unità³\n\nNota: volume valido solo per mesh chiuse e orientate. Questo controllo non garantisce manifold o assenza di fori.`;});
    btn(c,'ESPORTA STL RIPULITO',()=>{if(!cleaned)throw new Error('Esegui prima l\'analisi.');download('foglabs-mesh-cleaned.stl',cleaned,'model/stl');});
  }
  async function renderPointCloud(root){
    const c=card(root,'POINT CLOUD IMPORT');const f=input('Carica XYZ / CSV / PLY');f.type='file';f.accept='.xyz,.txt,.csv,.ply';label(c,'NUVOLA DI PUNTI',f);const canv=node('canvas','fog-pro-canvas');canv.width=900;canv.height=520;c.append(canv);const res=node('div','fog-pro-result');c.append(res);let pts=[];
    btn(c,'CARICA E VISUALIZZA PROIEZIONE XY',async()=>{const file=f.files?.[0];if(!file)throw new Error('Seleziona un file punti.');if(file.size>35e6)throw new Error('Limite 35 MB.');const lines=(await file.text()).split(/\r?\n/);pts=[];for(const line of lines){const t=line.trim();if(!t||/^(ply|format|comment|element|property|end_header)/i.test(t))continue;const a=t.split(/[\s,;]+/).map(Number);if(a.length>=3&&a.slice(0,3).every(Number.isFinite))pts.push(a.slice(0,3));if(pts.length>200000)break;}if(!pts.length)throw new Error('Non trovo coordinate XYZ. Per PLY usa il formato ASCII.');const min=[0,1,2].map(k=>Math.min(...pts.slice(0,50000).map(p=>p[k]))),max=[0,1,2].map(k=>Math.max(...pts.slice(0,50000).map(p=>p[k])));const ctx=canv.getContext('2d');ctx.clearRect(0,0,canv.width,canv.height);ctx.fillStyle='#080a0d';ctx.fillRect(0,0,canv.width,canv.height);ctx.fillStyle='#e2b474';const list=pts.length>50000?pts.filter((_,i)=>i%Math.ceil(pts.length/50000)===0):pts;list.forEach(p=>{const x=20+(p[0]-min[0])/(max[0]-min[0]||1)*(canv.width-40),y=canv.height-20-(p[1]-min[1])/(max[1]-min[1]||1)*(canv.height-40);ctx.fillRect(x,y,2,2);});res.textContent=`Punti: ${pts.length}\nMin XYZ: ${min.map(v=>v.toFixed(4)).join(', ')}\nMax XYZ: ${max.map(v=>v.toFixed(4)).join(', ')}\nProiezione mostrata: XY. Dati Z conservati nell\'esportazione.`;});
    btn(c,'ESPORTA PUNTI CSV',()=>{if(!pts.length)throw new Error('Carica prima una nuvola.');download('foglabs-point-cloud.csv','x,y,z\n'+pts.map(p=>p.join(',')).join('\n'),'text/csv');});
  }
  async function renderImageForensics(root,compare=false){
    const c=card(root,compare?'CONFRONTO A/B':'METADATI E HASH');const fa=input('Immagine A');fa.type='file';fa.accept='image/*';label(c,'IMMAGINE A',fa);const fb=input('Immagine B (opzionale per confronto)');fb.type='file';fb.accept='image/*';label(c,'IMMAGINE B',fb);const result=node('div','fog-pro-result');c.append(result);let fileA=null;
    btn(c,'ANALIZZA IMMAGINI',async()=>{fileA=fa.files?.[0];const fileB=fb.files?.[0];if(!fileA)throw new Error('Seleziona un\'immagine A.');const info=async f=>{const buf=await f.arrayBuffer();const hash=await crypto.subtle.digest('SHA-256',buf);return {name:f.name,size:f.size,type:f.type,modified:new Date(f.lastModified).toLocaleString(),sha:[...new Uint8Array(hash)].map(x=>x.toString(16).padStart(2,'0')).join('')};};const a=await info(fileA);let text=`A: ${a.name}\nTipo: ${a.type||'sconosciuto'} · Dimensione: ${(a.size/1024).toFixed(1)} KB\nModificato: ${a.modified}\nSHA-256: ${a.sha}`;if(fileB){const b=await info(fileB);const [ia,ib]=await Promise.all([createImageBitmap(fileA),createImageBitmap(fileB)]);const width=Math.min(1200,Math.max(1,Math.max(ia.width,ib.width))),height=Math.min(1200,Math.max(1,Math.max(ia.height,ib.height)));const scale=Math.min(1,Math.sqrt(4_000_000/(width*height)));const cw=Math.max(1,Math.round(width*scale)),ch=Math.max(1,Math.round(height*scale));const ca=document.createElement('canvas'),cb=document.createElement('canvas');ca.width=cb.width=cw;ca.height=cb.height=ch;const xa=ca.getContext('2d',{willReadFrequently:true}),xb=cb.getContext('2d',{willReadFrequently:true});xa.drawImage(ia,0,0,cw,ch);xb.drawImage(ib,0,0,cw,ch);const da=xa.getImageData(0,0,cw,ch).data,db=xb.getImageData(0,0,cw,ch).data;let sum=0,different=0;const pixels=cw*ch;for(let i=0;i<da.length;i+=4){let d=0;for(let k=0;k<3;k++)d+=Math.abs(da[i+k]-db[i+k]);sum+=d/3;if(d/3>18)different++;}const mean=sum/pixels,percent=mean/255*100;text+=`\n\nB: ${b.name}\nTipo: ${b.type||'sconosciuto'} · Dimensione: ${(b.size/1024).toFixed(1)} KB\nSHA-256: ${b.sha}\nHash identico: ${a.sha===b.sha?'SÌ':'NO'}\nDimensioni A: ${ia.width}×${ia.height}\nDimensioni B: ${ib.width}×${ib.height}\nDifferenza pixel media: ${percent.toFixed(2)}%\nPixel con differenza >18: ${(different/pixels*100).toFixed(2)}%\nCampionamento: ${cw}×${ch} pixel`;const preview=node('canvas','fog-pro-canvas');preview.width=cw;preview.height=ch;const xp=preview.getContext('2d');const diff=xp.createImageData(cw,ch);for(let i=0;i<da.length;i+=4){const d=Math.min(255,Math.round((Math.abs(da[i]-db[i])+Math.abs(da[i+1]-db[i+1])+Math.abs(da[i+2]-db[i+2]))/3*2));diff.data[i]=d;diff.data[i+1]=Math.round(d*.35);diff.data[i+2]=0;diff.data[i+3]=255;}xp.putImageData(diff,0,0);root.querySelector('.fog-pro-diff-preview')?.remove();preview.classList.add('fog-pro-diff-preview');root.append(preview);ia.close();ib.close();}result.textContent=text;});
    btn(c,'RIPRODUCI IMMAGINE A',()=>{if(!fileA)throw new Error('Analizza prima un\'immagine.');const url=URL.createObjectURL(fileA);const img=node('img','fog-pro-preview');img.src=url;root.querySelectorAll('.fog-pro-preview[data-image-preview]').forEach(x=>x.remove());img.dataset.imagePreview='1';root.append(img);});
  }
  async function renderVideoIndexer(root){
    const c=card(root,'LOCAL VIDEO INDEXER');const f=input('Seleziona video');f.type='file';f.accept='video/*';label(c,'VIDEO LOCALE',f);const step=input('Intervallo fotogrammi (secondi)','5','number');label(c,'INTERVALLO',step);const video=node('video','fog-pro-preview');video.controls=true;video.preload='metadata';c.append(video);const frames=node('div','fog-pro-grid');root.append(frames);let blobUrl='';
    f.addEventListener('change',()=>{const file=f.files?.[0];if(!file)return;if(blobUrl)URL.revokeObjectURL(blobUrl);blobUrl=URL.createObjectURL(file);video.src=blobUrl;frames.replaceChildren();});
    btn(c,'ESTRAI FOTOGRAMMI',async()=>{if(!video.src||!Number.isFinite(video.duration))throw new Error('Carica prima un video.');const interval=Math.max(.5,Math.min(60,Number(step.value)||5));frames.replaceChildren();const canvas=document.createElement('canvas'),ctx=canvas.getContext('2d');canvas.width=Math.min(1280,video.videoWidth);canvas.height=Math.round(canvas.width*video.videoHeight/video.videoWidth);const times=[];for(let t=0;t<video.duration&&times.length<120;t+=interval)times.push(t);for(const t of times){await new Promise((resolve,reject)=>{let timer;const cleanup=()=>{video.removeEventListener('seeked',done);clearTimeout(timer);};const done=()=>{cleanup();resolve();};video.addEventListener('seeked',done,{once:true});timer=setTimeout(()=>{cleanup();reject(new Error('Timeout durante la ricerca del fotogramma a '+t.toFixed(1)+' s.'));},8000);try{video.currentTime=t;if(Math.abs(video.currentTime-t)<0.01&&video.readyState>=2)done();}catch(e){cleanup();reject(e);}});ctx.drawImage(video,0,0,canvas.width,canvas.height);const blob=await new Promise(r=>canvas.toBlob(r,'image/jpeg',.84));const url=URL.createObjectURL(blob);const c2=node('section','fog-pro-card');const img=node('img','fog-pro-preview');img.src=url;const a=node('a','subbtn','SCARICA '+t.toFixed(1)+'s.jpg');a.href=url;a.download='frame-'+t.toFixed(1)+'.jpg';c2.append(node('p','',`Fotogramma ${t.toFixed(1)} s`),img,a);frames.append(c2);}status(root,`${times.length} fotogrammi estratti localmente. Il modulo non ricodifica né esporta un video montato.`);});
  }
  async function renderRoomMapper(root){
    const c=card(root,'ROOM PLAN BUILDER');const w=input('Larghezza in metri','4','number'),h=input('Lunghezza in metri','5','number');label(c,'LARGHEZZA (m)',w);label(c,'LUNGHEZZA (m)',h);const title=input('Nome ambiente','Ambiente');label(c,'NOME AMBIENTE',title);const svg=document.createElementNS(NS,'svg');svg.setAttribute('viewBox','0 0 700 460');svg.setAttribute('class','fog-pro-chart');c.append(svg);let markup='';
    btn(c,'GENERA PIANTA 2D IN SCALA',()=>{const W=Number(w.value),H=Number(h.value);if(!(W>0&&W<100&&H>0&&H<100))throw new Error('Misure richieste tra 0 e 100 metri.');const scale=Math.min(580/W,340/H);const rw=W*scale,rh=H*scale,x=(700-rw)/2,y=(400-rh)/2;markup=`<svg xmlns="${NS}" viewBox="0 0 700 460"><rect x="${x}" y="${y}" width="${rw}" height="${rh}" fill="#15191e" stroke="#e1ad61" stroke-width="6"/><text x="350" y="28" fill="#e1ad61" text-anchor="middle" font-size="16">${esc(title.value)}</text><text x="350" y="${y+rh+28}" fill="#e1ad61" text-anchor="middle" font-size="13">${W} m</text><text x="${x-12}" y="${y+rh/2}" fill="#e1ad61" text-anchor="end" font-size="13">${H} m</text></svg>`;svg.innerHTML=markup.slice(markup.indexOf('>')+1).replace(/<\/svg>$/,'');});
    btn(c,'ESPORTA PIANTA SVG',()=>{if(!markup)throw new Error('Genera prima la pianta.');download('fog-room-plan.svg',markup,'image/svg+xml');});
  }
  async function renderPcb(root){
    const c=card(root,'PCB 2D LAYOUT · PREVIEW');const mode=select([['pad','Aggiungi pad'],['trace','Disegna pista']]);label(c,'STRUMENTO',mode);const canvas=node('canvas','fog-pro-canvas');canvas.width=900;canvas.height=540;c.append(canvas);const ctx=canvas.getContext('2d');let pads=[],traces=[],start=null;
    function draw(){ctx.fillStyle='#0a1112';ctx.fillRect(0,0,900,540);ctx.strokeStyle='#1b3b37';ctx.lineWidth=1;for(let x=20;x<900;x+=20){ctx.beginPath();ctx.moveTo(x,0);ctx.lineTo(x,540);ctx.stroke();}for(let y=20;y<540;y+=20){ctx.beginPath();ctx.moveTo(0,y);ctx.lineTo(900,y);ctx.stroke();}traces.forEach(t=>{ctx.strokeStyle='#d18c4f';ctx.lineWidth=6;ctx.beginPath();ctx.moveTo(...t[0]);ctx.lineTo(...t[1]);ctx.stroke();});pads.forEach((p,i)=>{ctx.fillStyle='#e4b46e';ctx.beginPath();ctx.arc(p[0],p[1],10,0,Math.PI*2);ctx.fill();ctx.fillStyle='#102022';ctx.beginPath();ctx.arc(p[0],p[1],4,0,Math.PI*2);ctx.fill();ctx.fillStyle='#e7d5b8';ctx.fillText(String(i+1),p[0]+13,p[1]-12);});}
    canvas.addEventListener('click',e=>{const r=canvas.getBoundingClientRect(),x=(e.clientX-r.left)/r.width*900,y=(e.clientY-r.top)/r.height*540;if(mode.value==='pad'){pads.push([Math.round(x/10)*10,Math.round(y/10)*10]);}else if(!start)start=[x,y];else{traces.push([start,[x,y]]);start=null;}draw();});draw();
    btn(c,'CONTROLLO BASE PAD / PISTE',()=>{const warnings=[];if(pads.length<2)warnings.push('Meno di due pad posizionati.');if(!traces.length)warnings.push('Nessuna pista tracciata.');status(root,warnings.length?warnings.join('\n'):'Layout base presente. Non è un DRC/ ERC professionale e non verifica isolamento o fabbricabilità.');});
    btn(c,'ESPORTA PCB SVG',()=>{const svg=`<svg xmlns="${NS}" width="90mm" height="54mm" viewBox="0 0 900 540"><rect width="900" height="540" fill="#16332e" stroke="#c58b4f" stroke-width="8"/>${traces.map(t=>`<line x1="${t[0][0]}" y1="${t[0][1]}" x2="${t[1][0]}" y2="${t[1][1]}" stroke="#d18c4f" stroke-width="6"/>`).join('')}${pads.map(p=>`<circle cx="${p[0]}" cy="${p[1]}" r="10" fill="#e4b46e" stroke="#302016" stroke-width="3"/>`).join('')}</svg>`;download('foglabs-pcb-layout.svg',svg,'image/svg+xml');});
    btn(c,'ESPORTA DATI PCB JSON',()=>download('foglabs-pcb-layout.json',JSON.stringify({pads,traces,unit:'canvas-pixel',notice:'Layout concettuale, non Gerber'},null,2),'application/json'));
  }
  async function renderApiTester(root){
    const c=card(root,'HTTP REQUEST WORKBENCH');const url=input('https://api.example.com/status');label(c,'URL HTTPS',url);const method=select([['GET','GET'],['POST','POST'],['PUT','PUT'],['DELETE','DELETE']]);label(c,'METODO',method);const headers=area('Header JSON (facoltativo)','{"Accept":"application/json"}');label(c,'HEADER JSON',headers);const body=area('Body JSON facoltativo','');label(c,'BODY',body);const out=node('div','fog-pro-result');c.append(out);
    btn(c,'INVIA RICHIESTA',async()=>{let u;try{u=new URL(url.value);}catch{throw new Error('URL non valido.');}if(!['https:'].includes(u.protocol)&&u.origin!==location.origin)throw new Error('Sono consentiti soltanto HTTPS o lo stesso sito.');if(u.username||u.password)throw new Error('Le credenziali non devono essere incorporate nell’URL.');const host=u.hostname.toLowerCase();if(/^(localhost|.*\.localhost|.*\.local|127\.|10\.|192\.168\.|172\.(1[6-9]|2\d|3[01])\.)/i.test(host)||['::1','[::1]'].includes(host)||/^\[(?:fc|fd|fe80)/i.test(host))throw new Error('Per sicurezza il tester browser non chiama indirizzi di rete privata.');let h={};try{h=JSON.parse(headers.value||'{}');}catch{throw new Error('Header JSON non valido.');}if(!h||typeof h!=='object'||Array.isArray(h))throw new Error('Gli header devono essere un oggetto JSON.');const opt={method:method.value,headers:h,signal:AbortSignal.timeout(20000)};if(!['GET','DELETE'].includes(method.value)&&body.value.trim()){JSON.parse(body.value);opt.body=body.value;opt.headers={...h,'Content-Type':h['Content-Type']||'application/json'};}const start=performance.now();try{const r=await fetch(u,{...opt,mode:'cors'});const text=await r.text();out.textContent=`HTTP ${r.status} ${r.statusText}\nTempo: ${(performance.now()-start).toFixed(0)} ms\nURL: ${u.href}\n\n${text.slice(0,12000)}`;}catch(e){out.textContent=`Richiesta non completata: ${e.message}\nPossibile CORS, rete non disponibile o endpoint non raggiungibile.`;}});
  }
  async function renderCodeAudit(root,dependency=false){
    const c=card(root,dependency?'PACKAGE / DEPENDENCY MANIFEST':'SOURCE SECURITY REVIEW');const f=input('Carica file sorgente o package.json');f.type='file';f.accept=dependency?'.json,application/json':'.js,.mjs,.ts,.html,.py,.json,.css,.txt';label(c,'FILE',f);const source=area('Oppure incolla il contenuto del file');label(c,'CONTENUTO',source);const out=node('div','fog-pro-result');c.append(out);
    btn(c,'ESEGUI AUDIT STATICO',async()=>{let text=source.value;const file=f.files?.[0];if(file){if(file.size>2e6)throw new Error('File massimo 2 MB.');text=await file.text();}if(!text.trim())throw new Error('Carica o incolla un file.');const findings=[];const rules=dependency?[
      [/"(preinstall|install|postinstall)"\s*:/i,'Script lifecycle presente: controlla attentamente il comando prima di installare.','warning'],[/"(git\+|https?:\/\/)[^"]+"/i,'Dipendenza da URL/Git: verificare origine e integrità.','info'],[/"\*"|"latest"/i,'Versione mobile o latest: preferire versioni fissate.','warning']
    ]:[
      [/\beval\s*\(/,'Uso di eval(): esamina il flusso dati.','danger'],[/new\s+Function\s*\(/,'Costruzione dinamica di funzioni.','danger'],[/innerHTML\s*\+/,'Composizione HTML dinamico: possibile DOM XSS.','warning'],[/document\.write\s*\(/,'document.write può introdurre HTML inatteso.','warning'],[/(api[_-]?key|secret|token|password)\s*[:=]\s*["'][^"']{8,}["']/i,'Possibile credenziale hardcoded. Rimuovi e ruota la chiave.','danger'],[/http:\/\//i,'URL HTTP non cifrato presente.','warning'],[/Access-Control-Allow-Origin\s*:\s*\*/i,'CORS wildcard rilevato: restringere le origini se trasporta dati privati.','warning']
    ];rules.forEach(([re,msg,sev])=>{if(re.test(text))findings.push({msg,sev});});const lines=text.split(/\r?\n/);const count=(re)=>lines.filter(l=>re.test(l)).length;if(/\.\.\//.test(text))findings.push({msg:'Riferimenti di percorso relativi rilevati: verifica traversal e validazione dei path.',sev:'info'});if(!findings.length)findings.push({msg:'Nessun pattern delle regole locali rilevato. Questo non prova che il codice sia sicuro.',sev:'info'});out.replaceChildren();out.append(node('p','',`File: ${file?.name||'testo incollato'} · ${lines.length} righe`));findings.forEach(x=>{const p=node('p','fog-pro-badge '+(x.sev==='danger'?'fog-pro-danger':x.sev==='warning'?'fog-pro-warn':''),x.sev.toUpperCase()+' · '+x.msg);out.append(p);});});
  }
  async function renderArchitecture(root){
    const c=card(root,'ARCHITECTURE DIAGRAM BUILDER');const nodes=area('Un nodo per riga. Esempio: Browser\nCloudflare\nD1','Browser\nCloudflare Pages\nAETHER API\nD1 Database');label(c,'NODI',nodes);const links=area('Collegamenti: sorgente -> destinazione','Browser -> Cloudflare Pages\nCloudflare Pages -> AETHER API\nAETHER API -> D1 Database');label(c,'COLLEGAMENTI',links);const out=node('pre','fog-pro-result');c.append(out);let diagram='';btn(c,'GENERA MERMAID',()=>{const valid=new Set(nodes.value.split(/\r?\n/).map(s=>s.trim()).filter(Boolean));const lines=['flowchart LR'];for(const line of links.value.split(/\r?\n/).map(s=>s.trim()).filter(Boolean)){const m=line.split(/\s*->\s*/);if(m.length!==2||!valid.has(m[0])||!valid.has(m[1]))throw new Error('Ogni link deve usare due nodi definiti: origine -> destinazione.');const id=s=>s.toLowerCase().replace(/[^a-z0-9]+/g,'_').replace(/^_|_$/g,'');lines.push(`  ${id(m[0])}["${m[0].replace(/["\[\]]/g,'')}"] --> ${id(m[1])}["${m[1].replace(/["\[\]]/g,'')}"]`);}diagram=lines.join('\n');out.textContent=diagram;});btn(c,'ESPORTA .MMD',()=>{if(!diagram)throw new Error('Genera prima il diagramma.');download('foglabs-architecture.mmd',diagram);});
  }
  async function renderCalendar(root,ctx){
    const c=card(root,'EVENT PLANNER · ICS');const title=input('Titolo evento');const date=input('Data','2026-12-14','date');const time=input('Ora','09:00','time');const duration=input('Durata minuti','30','number');const notes=area('Note evento');label(c,'TITOLO',title);label(c,'DATA',date);label(c,'ORA LOCALE',time);label(c,'DURATA (MIN)',duration);label(c,'NOTE',notes);let ics='';
    btn(c,'CREA EVENTO E SALVA',async()=>{if(!title.value.trim())throw new Error('Inserisci un titolo.');const start=new Date(`${date.value}T${time.value}:00`);const mins=Math.max(5,Math.min(1440,Number(duration.value)||30));if(!Number.isFinite(start.getTime()))throw new Error('Data o ora non valida.');const end=new Date(start.getTime()+mins*60000);const fmt=d=>d.toISOString().replace(/[-:]/g,'').replace(/\.\d{3}Z$/,'Z');const clean=s=>String(s).replace(/\\/g,'\\\\').replace(/\n/g,'\\n').replace(/,/g,'\\,').replace(/;/g,'\\;');ics=['BEGIN:VCALENDAR','VERSION:2.0','PRODID:-//FogLabs//JARVIS PRIME//IT','BEGIN:VEVENT','UID:'+crypto.randomUUID()+'@foglabs','DTSTAMP:'+fmt(new Date()),'DTSTART:'+fmt(start),'DTEND:'+fmt(end),'SUMMARY:'+clean(title.value),'DESCRIPTION:'+clean(notes.value),'END:VEVENT','END:VCALENDAR'].join('\r\n');await save(ctx,'knowledge','CALENDAR · '+title.value,ics,{app:'Fog Calendar',type:'ics'});status(root,'Evento salvato in Fog Knowledge e pronto per l\'esportazione ICS.');});btn(c,'ESPORTA CALENDARIO ICS',()=>{if(!ics)throw new Error('Crea prima un evento.');download('foglabs-event.ics',ics,'text/calendar');});
  }
  async function renderMeeting(root,ctx){
    const c=card(root,'MEETING NOTES / TRANSCRIPT');const transcript=area('Incolla una trascrizione ottenuta con consenso dei partecipanti…');label(c,'TRASCRIZIONE',transcript);const out=node('div','fog-pro-result');c.append(out);let summary='';btn(c,'GENERA VERBALE LOCALE',()=>{const text=transcript.value.trim();if(text.length<30)throw new Error('Inserisci una trascrizione di almeno 30 caratteri.');const sentences=text.split(/(?<=[.!?])\s+/).filter(Boolean);const keywords=[...new Set((text.toLowerCase().match(/[a-zàèéìòù]{5,}/g)||[]).filter(w=>!['perché','questa','questo','quindi','della','delle','dello','nella','nelle','sono','come','anche','dobbiamo'].includes(w)))].slice(0,16);summary='VERBALE / APPUNTI\n\nPunti principali:\n'+sentences.slice(0,8).map(s=>'• '+s).join('\n')+'\n\nParole ricorrenti da verificare:\n'+keywords.join(', ')+'\n\nNota: riepilogo automatico estrattivo, rivedere prima di condividerlo.';out.textContent=summary;});btn(c,'SALVA IN FOG KNOWLEDGE',async()=>{if(!summary)throw new Error('Genera prima il verbale.');await save(ctx,'knowledge','VERBALE RIUNIONE · '+new Date().toLocaleString(),summary,{app:'Meeting Assistant'});status(root,'Verbale salvato nell’archivio privato.');});btn(c,'ESPORTA TXT',()=>{if(!summary)throw new Error('Genera prima il verbale.');download('foglabs-meeting-notes.txt',summary);});
  }
  async function renderDocumentFactory(root){
    const c=card(root,'DOCUMENT COMPOSER');const title=input('Titolo documento','FogLabs Report');const body=area('Scrivi il contenuto del documento…');label(c,'TITOLO',title);label(c,'CONTENUTO',body);let html='';btn(c,'GENERA DOCUMENTO HTML',()=>{if(!body.value.trim())throw new Error('Inserisci il testo.');html=`<!doctype html><html lang="it"><meta charset="utf-8"><title>${esc(title.value)}</title><style>body{font:15px/1.6 Arial,sans-serif;max-width:850px;margin:50px auto;color:#222}h1{border-bottom:2px solid #b88a4c;padding-bottom:12px}pre{white-space:pre-wrap;font:inherit}</style><h1>${esc(title.value)}</h1><pre>${esc(body.value)}</pre><footer>Generato da AETHER / JARVIS · FogLabs</footer></html>`;});btn(c,'SCARICA HTML',()=>{if(!html)throw new Error('Genera prima il documento.');download('foglabs-document.html',html,'text/html');});btn(c,'STAMPA / SALVA PDF',()=>{if(!html)throw new Error('Genera prima il documento.');const w=window.open('','_blank');if(!w)throw new Error('Popup bloccato: abilita i popup per stampare il documento.');w.document.write(html);w.document.close();w.focus();w.print();});
  }
  async function renderAudio(root){
    const c=card(root,'AUDIO INSPECTOR / WAVEFORM');const f=input('Seleziona audio');f.type='file';f.accept='audio/*';label(c,'FILE AUDIO',f);const canvas=node('canvas','fog-pro-canvas');canvas.width=900;canvas.height=240;c.append(canvas);const out=node('div','fog-pro-result');c.append(out);let wav=null;
    btn(c,'ANALIZZA AUDIO',async()=>{const file=f.files?.[0];if(!file)throw new Error('Seleziona un file audio.');if(file.size>80e6)throw new Error('Limite file 80 MB.');const AudioCtx=window.AudioContext||window.webkitAudioContext;if(!AudioCtx)throw new Error('Web Audio non supportato.');const ac=new AudioCtx();let buf;try{buf=await ac.decodeAudioData(await file.arrayBuffer());}finally{await ac.close();}let peak=0,sum=0,count=0;for(let ch=0;ch<buf.numberOfChannels;ch++){const d=buf.getChannelData(ch);for(let i=0;i<d.length;i+=Math.max(1,Math.floor(d.length/200000))){const a=Math.abs(d[i]);peak=Math.max(peak,a);sum+=d[i]*d[i];count++;}}const rms=Math.sqrt(sum/Math.max(1,count));out.textContent=`File: ${file.name}\nDurata: ${buf.duration.toFixed(2)} s\nSample rate: ${buf.sampleRate} Hz\nCanali: ${buf.numberOfChannels}\nPeak: ${peak.toFixed(4)}\nRMS: ${rms.toFixed(4)}\n\nAnalisi locale; non modifica il file originale.`;const c2=canvas.getContext('2d');c2.clearRect(0,0,canvas.width,canvas.height);c2.strokeStyle='#e3b46e';c2.beginPath();const d=buf.getChannelData(0),step=Math.max(1,Math.floor(d.length/canvas.width));for(let x=0;x<canvas.width;x++){let max=0;for(let j=0;j<step&&x*step+j<d.length;j++)max=Math.max(max,Math.abs(d[x*step+j]));c2.moveTo(x,120-max*110);c2.lineTo(x,120+max*110);}c2.stroke();wav=encodeNormalizedWav(buf);});
    btn(c,'ESPORTA WAV NORMALIZZATO',()=>{if(!wav)throw new Error('Analizza prima un file audio.');download('foglabs-normalized.wav',wav,'audio/wav');});
  }
  function encodeNormalizedWav(buffer){const channels=buffer.numberOfChannels,sampleRate=buffer.sampleRate,length=buffer.length;let peak=0;for(let ch=0;ch<channels;ch++){const d=buffer.getChannelData(ch);for(let i=0;i<d.length;i++)peak=Math.max(peak,Math.abs(d[i]));}const gain=peak>0?Math.min(16,0.98/peak):1;const bytes=44+length*channels*2;if(bytes>160*1024*1024)throw new Error('WAV normalizzato troppo grande per la memoria disponibile nel browser.');const ab=new ArrayBuffer(bytes),v=new DataView(ab);const write=(o,s)=>{for(let i=0;i<s.length;i++)v.setUint8(o+i,s.charCodeAt(i));};write(0,'RIFF');v.setUint32(4,bytes-8,true);write(8,'WAVE');write(12,'fmt ');v.setUint32(16,16,true);v.setUint16(20,1,true);v.setUint16(22,channels,true);v.setUint32(24,sampleRate,true);v.setUint32(28,sampleRate*channels*2,true);v.setUint16(32,channels*2,true);v.setUint16(34,16,true);write(36,'data');v.setUint32(40,bytes-44,true);let offset=44;for(let i=0;i<length;i++)for(let ch=0;ch<channels;ch++){const x=Math.max(-1,Math.min(1,buffer.getChannelData(ch)[i]*gain));v.setInt16(offset,x<0?x*32768:x*32767,true);offset+=2;}return new Blob([ab],{type:'audio/wav'});}
  async function renderAssetManager(root){
    const c=card(root,'ASSET CATALOG');const f=input('Seleziona file multipli');f.type='file';f.multiple=true;label(c,'ASSET LOCALI',f);const out=node('div','fog-pro-result');c.append(out);let manifest=[];btn(c,'GENERA MANIFEST ASSET',async()=>{const files=[...(f.files||[])];if(!files.length)throw new Error('Seleziona uno o più file.');if(files.length>100)throw new Error('Massimo 100 file per catalogo.');manifest=[];for(const file of files){const digest=await crypto.subtle.digest('SHA-256',await file.arrayBuffer());manifest.push({name:file.name,size:file.size,type:file.type,lastModified:new Date(file.lastModified).toISOString(),sha256:[...new Uint8Array(digest)].map(x=>x.toString(16).padStart(2,'0')).join('')});}out.textContent=manifest.map(x=>`${x.name} · ${(x.size/1024).toFixed(1)} KB · ${x.type}\nSHA256 ${x.sha256}`).join('\n\n');});btn(c,'ESPORTA MANIFEST JSON',()=>{if(!manifest.length)throw new Error('Genera prima il manifest.');download('foglabs-assets-manifest.json',JSON.stringify({createdAt:new Date().toISOString(),assets:manifest},null,2),'application/json');});
  }
  async function renderPluginStudio(root,ctx){
    const c=card(root,'PLUGIN MANIFEST BUILDER');const name=input('Nome plugin');const id=input('plugin-id');const desc=area('Descrizione e funzione');const permissions=area('Una permission per riga. Esempio: workspace.read','workspace.read');label(c,'NOME',name);label(c,'ID',id);label(c,'DESCRIZIONE',desc);label(c,'PERMESSI RICHIESTI',permissions);let manifest=null;btn(c,'VALIDA E GENERA MANIFEST',()=>{if(!/^[a-z0-9][a-z0-9-]{2,48}$/.test(id.value))throw new Error('ID: usa 3–49 caratteri minuscoli, numeri e trattini.');if(!name.value.trim()||!desc.value.trim())throw new Error('Nome e descrizione obbligatori.');const perms=permissions.value.split(/\r?\n/).map(s=>s.trim()).filter(Boolean);if(perms.some(p=>!/^([a-z]+\.)+[a-z]+$/.test(p)))throw new Error('Formato permission non valido.');manifest={schemaVersion:1,id:id.value,name:name.value.trim(),description:desc.value.trim(),permissions:perms,entrypoint:'plugin.js',execution:'manual-review-required'};});btn(c,'ESPORTA PLUGIN.JSON',()=>{if(!manifest)throw new Error('Valida prima il manifest.');download('plugin.json',JSON.stringify(manifest,null,2),'application/json');});btn(c,'SALVA SPECIFICA SU FOG KNOWLEDGE',async()=>{if(!manifest)throw new Error('Genera prima il manifest.');await save(ctx,'knowledge','PLUGIN SPEC · '+manifest.name,JSON.stringify(manifest,null,2),{app:'Plugin Studio'});status(root,'Specifica salvata. Il codice plugin non viene eseguito automaticamente.');});
  }
  async function renderDigitalTwin(root,ctx){
    const c=card(root,'DIGITAL TWIN DEVICE PROFILE');const name=input('Nome dispositivo');const type=input('Tipo / modello');const props=area('Proprietà JSON, ad esempio {"temperatura":22.4,"stato":"online"}','{"stato":"non collegato"}');label(c,'DISPOSITIVO',name);label(c,'TIPO',type);label(c,'PROPRIETÀ',props);let obj=null;btn(c,'VALIDA E SALVA PROFILO',async()=>{if(!name.value.trim())throw new Error('Inserisci un nome.');obj=JSON.parse(props.value||'{}');if(!obj||typeof obj!=='object'||Array.isArray(obj))throw new Error('Le proprietà devono essere un oggetto JSON.');const content=JSON.stringify({device:name.value.trim(),type:type.value,properties:obj,updatedAt:new Date().toISOString()},null,2);await save(ctx,'knowledge','DIGITAL TWIN · '+name.value.trim(),content,{app:'Digital Twin'});status(root,'Profilo digitale salvato. Nessun dispositivo fisico è stato interrogato.');});
  }
  async function renderTaskScheduler(root,ctx){
    const c=card(root,'TASK / REMINDER SCHEDULER');const title=input('Attività o promemoria');const date=input('Data e ora','2026-12-14T09:00','datetime-local');label(c,'ATTIVITÀ',title);label(c,'DATA E ORA',date);const out=node('div','fog-pro-result');c.append(out);btn(c,'SALVA PROMEMORIA',async()=>{if(!title.value.trim())throw new Error('Inserisci un promemoria.');const at=new Date(date.value);if(!Number.isFinite(at.getTime())||at.getTime()<Date.now())throw new Error('Scegli una data futura.');const content=`Promemoria: ${title.value.trim()}\nData: ${at.toISOString()}\nNota: il browser deve essere aperto per le notifiche locali.`;await save(ctx,'task',title.value.trim(),content,{dueAt:at.toISOString(),state:'planned',priority:'normal',steps:[]});out.textContent='Promemoria salvato in PRIME. Per ricevere una notifica mentre la pagina è aperta, premi ATTIVA NOTIFICA LOCALE.';});btn(c,'ATTIVA NOTIFICA LOCALE',async()=>{if(!('Notification'in window))throw new Error('Notifiche non supportate dal browser.');const permission=await Notification.requestPermission();if(permission!=='granted')throw new Error('Permesso notifiche non concesso.');const at=new Date(date.value),delay=at.getTime()-Date.now();if(delay<=0||delay>2147480000)throw new Error('Data non valida o troppo lontana per un timer di pagina.');setTimeout(()=>new Notification('JARVIS PRIME · PROMEMORIA',{body:title.value.trim()}),delay);out.textContent='Notifica locale attivata. Funziona solo finché il browser e la pagina restano attivi.';});
  }
  async function renderAICouncil(root){
    const c=card(root,'MULTI-PROVIDER COMPARISON');const prompt=area('Domanda da sottoporre a più modelli…');label(c,'QUESITO',prompt);const out=node('div','fog-pro-grid');c.append(out);btn(c,'CONFRONTA PROVIDER CONFIGURATI',async()=>{const profiles=JSON.parse(localStorage.getItem('aether.cloud.ai.profiles.v2')||'{}');const ids=Object.keys(profiles).filter(id=>profiles[id]?.api_key&&profiles[id]?.model).slice(0,3);if(ids.length<2)throw new Error('Configura almeno due provider con API key e modello in CONNESSIONE AI.');if(prompt.value.trim().length<5)throw new Error('Inserisci una domanda.');out.replaceChildren();const jobs=ids.map(async id=>{const p=profiles[id];const box=node('section','fog-pro-card');box.append(node('h4','',`${id} · ${p.model}`),node('p','','In attesa…'));out.append(box);try{const r=await fetch('/api/ai/chat',{method:'POST',credentials:'same-origin',headers:{'Content-Type':'application/json'},body:JSON.stringify({provider:id,model:p.model,api_key:p.api_key,base_url:p.base_url||'',max_tokens:700,temperature:.2,stream:false,messages:[{role:'system',content:'Rispondi in italiano in modo preciso. Evidenzia le incertezze.'},{role:'user',content:prompt.value.trim()}]})});const d=await r.json();box.lastChild.textContent=r.ok?(d.content||JSON.stringify(d).slice(0,4000)):(d.error||`HTTP ${r.status}`);}catch(e){box.lastChild.textContent='Errore: '+e.message;}});await Promise.all(jobs);});
  }
  async function renderContainerLab(root){
    const c=card(root,'CONTAINER STARTER GENERATOR');const stack=select([['node','Node.js'],['python','Python'],['static','Static web'],['nginx','Nginx static']]);label(c,'STACK',stack);const port=input('Porta','3000','number');label(c,'PORTA',port);let files={};btn(c,'GENERA FILE CONTAINER',()=>{const p=Math.max(1,Math.min(65535,Number(port.value)||3000));const base='FROM node:22-alpine\nWORKDIR /app\nCOPY package*.json ./\nRUN npm ci --omit=dev\nCOPY . .\nENV NODE_ENV=production\nEXPOSE '+p+'\nUSER node\nCMD ["npm","start"]\n';if(stack.value==='node')files={'Dockerfile':base,'.dockerignore':'node_modules\n.env\n.git\n*.log\n'};else if(stack.value==='python')files={'Dockerfile':`FROM python:3.12-slim\nWORKDIR /app\nCOPY requirements.txt ./\nRUN pip install --no-cache-dir -r requirements.txt\nCOPY . .\nEXPOSE ${p}\nRUN useradd -m appuser\nUSER appuser\nCMD ["python","app.py"]\n`,'requirements.txt':'# Inserisci dipendenze verificate\n','.dockerignore':'.venv\n__pycache__\n.env\n.git\n'};else files={'Dockerfile':`FROM nginx:alpine\nCOPY public/ /usr/share/nginx/html/\nEXPOSE ${p}\n` ,'.dockerignore':'.git\n.env\nnode_modules\n'};});btn(c,'SCARICA DOCKERFILE',()=>{if(!files.Dockerfile)throw new Error('Genera prima i file.');download('Dockerfile',files.Dockerfile);});btn(c,'SCARICA .DOCKERIGNORE',()=>{if(!files['.dockerignore'])throw new Error('Genera prima i file.');download('.dockerignore',files['.dockerignore']);});
  }
  async function renderPresentation(root){
    const c=card(root,'SLIDE DECK BUILDER');const title=input('Titolo presentazione');const slides=area('Una diapositiva per blocco, separa con una riga contenente ---','JARVIS PRIME\nWorkstation professionale\n---\nModuli principali\nAI · Engineering · Data\n---\nRoadmap\nPriorità e prossimi passi');label(c,'TITOLO',title);label(c,'DIAPOSITIVE',slides);let html='';btn(c,'GENERA PRESENTAZIONE HTML',()=>{const blocks=slides.value.split(/\n\s*---\s*\n/).filter(Boolean);if(!blocks.length)throw new Error('Inserisci almeno una diapositiva.');html=`<!doctype html><html lang="it"><meta charset="utf-8"><title>${esc(title.value)}</title><style>body{margin:0;background:#090b0f;color:#f1d7ad;font:22px/1.5 Segoe UI,Arial}.slide{height:100vh;box-sizing:border-box;padding:10vh 9vw;display:flex;flex-direction:column;justify-content:center;page-break-after:always;border-bottom:1px solid #9a6a38}h1{font-size:clamp(34px,6vw,72px);color:#e3b46e}pre{font:inherit;white-space:pre-wrap}@media print{body{background:#090b0f;print-color-adjust:exact}}</style>${blocks.map((b,i)=>`<section class="slide"><small>FOGLABS · ${i+1}/${blocks.length}</small><h1>${esc(i===0&&title.value?title.value:b.split(/\r?\n/)[0])}</h1><pre>${esc(i===0?b.split(/\r?\n/).slice(1).join('\n'):b.split(/\r?\n/).slice(1).join('\n'))}</pre></section>`).join('')}</html>`;});btn(c,'SCARICA PRESENTAZIONE',()=>{if(!html)throw new Error('Genera prima le slide.');download('foglabs-presentation.html',html,'text/html');});btn(c,'STAMPA IN PDF',()=>{if(!html)throw new Error('Genera prima le slide.');const w=window.open('','_blank');if(!w)throw new Error('Popup bloccato.');w.document.write(html);w.document.close();w.print();});
  }
  async function renderDataCleaner(root){
    const c=card(root,'CSV / TSV CLEANER');const f=input('Carica CSV/TSV');f.type='file';f.accept='.csv,.tsv,.txt,text/csv,text/tab-separated-values';label(c,'DATASET',f);const raw=area('Oppure incolla i dati CSV…');label(c,'CONTENUTO',raw);const trim=select([['yes','Rimuovi spazi esterni'],['no','Mantieni spazi']]);label(c,'NORMALIZZAZIONE',trim);const out=node('div','fog-pro-result');c.append(out);let cleaned='';
    btn(c,'PULISCI DATASET',async()=>{const text=f.files?.[0]?await f.files[0].text():raw.value;if(!text.trim())throw new Error('Carica o incolla un dataset.');if(text.length>5*1024*1024)throw new Error('Limite 5 MB.');const rows=csvParse(text);if(!rows.length)throw new Error('Dataset vuoto.');const seen=new Set(),result=[];let blanks=0,dupes=0;for(let row of rows){row=trim.value==='yes'?row.map(x=>x.trim()):row;if(row.every(x=>!String(x).trim())){blanks++;continue;}const key=JSON.stringify(row);if(seen.has(key)){dupes++;continue;}seen.add(key);result.push(row);}const escape=v=>{const s=String(v??'');return /["\r\n,;]/.test(s)?'"'+s.replace(/"/g,'""')+'"':s;};cleaned=result.map(r=>r.map(escape).join(',')).join('\r\n');out.textContent=`Righe iniziali: ${rows.length}\nRighe finali: ${result.length}\nRighe vuote rimosse: ${blanks}\nDuplicati rimossi: ${dupes}\nCampi per intestazione: ${result[0]?.length||0}\n\nAnteprima:\n${result.slice(0,8).map(r=>r.join(' | ')).join('\n')}`;});
    btn(c,'ESPORTA CSV PULITO',()=>{if(!cleaned)throw new Error('Pulisci prima il dataset.');download('foglabs-cleaned.csv',cleaned,'text/csv;charset=utf-8');});
  }
  async function renderVersionControl(root){
    const c=card(root,'LOCAL TEXT DIFF');const a=input('File versione A');a.type='file';const b=input('File versione B');b.type='file';label(c,'REVISIONE A',a);label(c,'REVISIONE B',b);const ta=area('Oppure incolla versione A');const tb=area('Oppure incolla versione B');label(c,'TESTO A',ta);label(c,'TESTO B',tb);const out=node('div','fog-pro-result');c.append(out);let diff='';
    btn(c,'CONFRONTA REVISIONI',async()=>{const av=a.files?.[0]?await a.files[0].text():ta.value;const bv=b.files?.[0]?await b.files[0].text():tb.value;if(!av&&!bv)throw new Error('Carica due file o incolla i due testi.');const aa=av.split(/\r?\n/),bb=bv.split(/\r?\n/);const max=Math.max(aa.length,bb.length);let add=0,del=0,lines=[];for(let i=0;i<max;i++){const x=aa[i],y=bb[i];if(x===y){if(x!==undefined)lines.push('  '+x);}else{if(x!==undefined){del++;lines.push('- '+x);}if(y!==undefined){add++;lines.push('+ '+y);}}if(lines.length>2000){lines.push('… output limit reached');break;}}diff=`--- A\n+++ B\n${lines.join('\n')}`;out.textContent=`Righe A: ${aa.length}\nRighe B: ${bb.length}\nAggiunte: ${add}\nRimosse: ${del}\n\n${diff}`;});
    btn(c,'ESPORTA DIFF TXT',()=>{if(!diff)throw new Error('Esegui prima il confronto.');download('foglabs-local-diff.txt',diff);});
  }
  async function renderTestFactory(root){
    const c=card(root,'LOCAL ASSERTION TEST RUNNER');const src=input('File sorgente da controllare');src.type='file';label(c,'SORGENTE',src);const source=area('Oppure incolla il sorgente da controllare…');label(c,'CONTENUTO',source);const spec=area('Un controllo per riga: contains:testo | not-contains:testo | regex:espressione','contains:function\nnot-contains:TODO\nregex:export\\s+(?:async\\s+)?function');label(c,'CONTROLLI',spec);const out=node('div','fog-pro-result');c.append(out);let report=null;
    btn(c,'ESEGUI TEST',async()=>{const text=src.files?.[0]?await src.files[0].text():source.value;if(!text)throw new Error('Carica o incolla il sorgente.');if(text.length>2e6)throw new Error('Limite 2 MB.');const checks=spec.value.split(/\r?\n/).map(x=>x.trim()).filter(Boolean).map(line=>{const i=line.indexOf(':');if(i<1)throw new Error('Controllo non valido: '+line);return [line.slice(0,i),line.slice(i+1)];});if(!checks.length)throw new Error('Inserisci almeno un controllo.');const results=checks.map(([kind,value])=>{let pass=false,detail='';if(kind==='contains'){pass=text.includes(value);detail=pass?'Testo trovato':'Testo non trovato';}else if(kind==='not-contains'){pass=!text.includes(value);detail=pass?'Testo assente come richiesto':'Testo vietato trovato';}else if(kind==='regex'){if(value.length>120)throw new Error('Regex troppo lunga.');if(/\([^)]*[+*][^)]*\)[+*{]|\([^)]*\|[^)]*\)[+*]|(?:\.\*){2,}/.test(value))throw new Error('Pattern troppo complesso: rimuovi quantificatori annidati.');const re=new RegExp(value,'m');pass=re.test(text);detail=pass?'Pattern trovato':'Pattern non trovato';}else throw new Error('Tipo di test non supportato: '+kind);return {kind,value,passed:pass,detail};});report={createdAt:new Date().toISOString(),passed:results.filter(x=>x.passed).length,failed:results.filter(x=>!x.passed).length,results};out.textContent=results.map(x=>(x.passed?'PASS':'FAIL')+' · '+x.kind+': '+x.value+' — '+x.detail).join('\n')+`\n\nTotale: ${report.passed} PASS · ${report.failed} FAIL\nTest statici locali: non eseguono il programma e non certificano la correttezza.`;});
    btn(c,'ESPORTA REPORT JSON',()=>{if(!report)throw new Error('Esegui prima i test.');download('foglabs-test-report.json',JSON.stringify(report,null,2),'application/json');});
  }
  async function renderDatabaseVisualizer(root,ctx){
    const c=card(root,'D1 WORKSPACE INSPECTOR');const out=node('div','fog-pro-result','Premi VERIFICA DATABASE per controllare il binding e i record del workspace proprietario.');c.append(out);btn(c,'VERIFICA DATABASE',async()=>{const health=await ctx.ownerFetch('/api/owner/health');const d1=(health.checks||[]).find(x=>x.id==='d1');const kinds=['memory','knowledge','automation','task','vault'];const rows=[];for(const kind of kinds){try{const result=await ctx.list(kind);rows.push(`${kind}: ${result.length}`);}catch(e){rows.push(`${kind}: non disponibile (${e.message})`);}}out.textContent=`Stato D1: ${d1?.state||'sconosciuto'}\nDettaglio: ${d1?.detail||'Nessun dettaglio'}\n\nConteggio record visibili al proprietario:\n${rows.join('\n')}\n\nLe query SQL arbitrarie e le credenziali non vengono esposte dal browser.`;});
  }
  async function renderMacroStudio(root,ctx){
    const c=card(root,'MACRO / VOICE TRIGGER BUILDER');const trigger=input('Frase trigger vocale','apri il mio laboratorio');const action=select([['open_prime','Apri PRIME'],['open_memory','Apri Memory'],['open_radar','Apri Radar'],['open_design','Apri Design'],['open_cad','Apri CAD'],['open_data','Apri Data Lab'],['open_circuits','Apri Circuits'],['open_scanner','Apri Scanner'],['open_qr','Apri QR Lab'],['open_image','Apri Image Lab'],['open_pdf','Apri PDF Lab'],['open_calc','Apri Converter'],['open_dev','Apri Dev Lab'],['open_3d','Apri 3D Viewer'],['open_ai','Apri AI Core'],['open_comms','Apri Communications'],['open_devices','Apri Control Room'],['check_status','Controlla stato']]);label(c,'TRIGGER',trigger);label(c,'AZIONE CONSENTITA',action);const out=node('div','fog-pro-result');c.append(out);btn(c,'SALVA AUTOMAZIONE',async()=>{const phrase=trigger.value.trim();if(phrase.length<4||phrase.length>120)throw new Error('Il trigger deve contenere 4–120 caratteri.');const data=await ctx.save({kind:'automation',title:phrase,content:phrase,meta:{action:action.value,enabled:true}});out.textContent='Automazione salvata e attiva: '+phrase+'. Pronuncia “esegui automazione '+phrase+'” per richiamarla.';return data;});btn(c,'VERIFICA AUTOMAZIONI',async()=>{const items=await ctx.list('automation');out.textContent=items.map(x=>`${x.title} → ${x.meta?.action||'azione non definita'} · ${x.meta?.enabled===false?'OFF':'ON'}`).join('\n')||'Nessuna automazione salvata.';});
  }
  async function renderDigitalTwinOrRequirements(root,id){
    const title=titles(id)[0];const c=card(root,'STATO E PREREQUISITI');c.append(node('p','',titles(id)[1]));let text='Questo strumento usa funzioni disponibili nel browser o in PRIME.';
    if(id.includes('remote-desktop'))text='CONTROLLO DESKTOP NON ATTIVO: una pagina web non può controllare il PC in modo arbitrario. Serve un agente Windows locale, autenticato, installato esplicitamente e limitato alle applicazioni autorizzate.';
    else if(id.includes('call-assistant'))text='TELEFONIA NON DISPONIBILE NELLA WEB APP: identificazione chiamate e screening richiedono un\'app nativa Android/iOS e i permessi di sistema. Non viene intercettato né registrato alcun audio.';
    else if(id.includes('render-farm'))text='RENDER FARM: richiede uno o più worker installati su macchine autorizzate e un protocollo di job firmati. Nessun rendering remoto viene simulato.';
    else if(id.includes('3d-scanner'))text='SCANSIONE 3D: puoi organizzare le foto e misure; la ricostruzione metrica da più immagini richiede un motore di fotogrammetria dedicato. Questa pagina non finge di produrre una mesh.';
    else if(id.includes('handwriting'))text='OCR SCRITTURA: il riconoscimento dipende dal modello OCR e dalla qualità dell’immagine. Puoi usare FOG SCAN LAB; la scrittura corsiva non è garantita.';
    else if(id.includes('workspace-sync'))text='Sincronizzazione disponibile tramite archivio D1 e import/export backup. Il conflitto tra modifiche simultanee non viene risolto automaticamente.';
    else if(id.includes('device-manager')||id.includes('smart-environment'))text='Il collegamento fisico richiede dispositivi compatibili associati in Control Room e token dispositivo. Nessun device viene attivato senza pairing.';
    else if(id.includes('3d-animation'))text='Il viewer può ispezionare modelli animati se il file contiene animazioni glTF. La modifica di keyframe non è ancora inclusa.';
    else if(id.includes('pcb'))text='Il layout concettuale 2D consente pad e piste ed esporta SVG/JSON. Per schemi elettrici, netlist, Gerber e DRC/ERC è necessario integrare un motore EDA dedicato.';
    else if(id.includes('deploy')||id.includes('git'))text='La pianificazione e la revisione locale sono disponibili. Le azioni remote richiedono un collegamento GitHub/Cloudflare autorizzato, con scope minimo e conferma prima della pubblicazione.';
    else if(id.includes('database'))text='Usa Database Visualizer per verificare binding e record PRIME. Non sono consentite query SQL arbitrarie dal browser.';
    else if(id.includes('assembly'))text='Il CAD Lab gestisce solidi e trasformazioni. Vincoli meccanici, cinematica, collisioni e distinte base richiedono un kernel CAD/assembly dedicato.';
    else if(id.includes('desktop')||id.includes('visual'))text='Il controllo o l’acquisizione dello schermo richiedono un agente desktop installato localmente, autenticato e limitato alle applicazioni autorizzate. In web puoi caricare screenshot manualmente.';
    else if(id.includes('security'))text='Questo modulo esegue controlli statici e checklist sui file forniti. Non è un audit certificato e non garantisce assenza di vulnerabilità.';
    else if(id.includes('calendar'))text='Puoi creare ed esportare eventi ICS. La sincronizzazione diretta richiede un provider calendario autorizzato.';
    else if(id.includes('mail'))text='Sono disponibili bozze e l’invio configurato. La lettura della posta richiede un’integrazione Gmail autorizzata e permessi espliciti.';
    else if(id.includes('plugin'))text='Puoi creare manifest e specifiche di plugin. Il codice di terze parti non viene eseguito automaticamente.';
    else if(id.includes('holo'))text='Visualizzazioni HUD 2D e 3D su schermo. Non produce ologrammi fisici senza hardware ottico dedicato.';
    c.append(node('div','fog-pro-result',text));const req=node('ul','fog-pro-muted');['Autenticazione PRIME valida','Permessi del browser o dispositivo richiesti','Collegamento esterno o motore specifico, se indicato','Test su ambiente reale prima di considerare il modulo operativo'].forEach(s=>req.append(node('li','',s)));c.append(req);
  }
  async function render(root,id,ctx){
    if(window.JarvisPrimeProjectStudio?.handles(id))return window.JarvisPrimeProjectStudio.render(root,id,ctx);
    const meta=titles(id);const rootGrid=node('div','fog-pro-grid');root.append(rootGrid);
    const aliases={
      'fog-macro-studio':'macro','fog-agent-marketplace':'agent','fog-ai-council-pro':'ai','fog-memory-graph-pro':'memorygraph',
      'fog-cad-sketch':'cad','fog-solid-modeler':'cad','fog-cad-pro':'cad','fog-assembly-studio':'requirements',
      'fog-mesh-repair-pro':'mesh','fog-material-sim':'cad','fog-3d-print-center':'mesh',
      'fog-electronics-lab':'circuits','fog-electronics-sim':'circuits','fog-pcb-router':'pcb','fog-pcb-studio':'pcb',
      'fog-ide-pro':'dev','fog-code-factory':'dev','fog-debug-pro':'dev','fog-git-intelligence':'version','fog-version-control':'version','fog-version-control-pro':'version',
      'fog-test-factory':'tests','fog-api-lab':'api','fog-api-tester':'api','fog-architect':'architect','fog-deploy-pipeline':'requirements','fog-deploy-control':'requirements','fog-container-lab':'container',
      'fog-database-visualizer':'database','fog-database-studio':'database','fog-security-audit':'audit','fog-dependency-audit':'dependency','fog-code-review':'audit',
      'fog-document-scanner':'scanner','fog-smart-scanner':'scanner','fog-ocr-intelligence':'scanner','fog-handwriting-ocr':'requirements','fog-table-extractor':'requirements',
      'fog-object-vision':'vision','fog-object-tracker':'requirements','fog-video-analyzer':'video','fog-video-indexer':'video','fog-video-studio':'video','fog-room-mapper':'room','fog-room-reconstruction':'room','fog-image-forensics':'image','fog-image-compare':'image',
      'fog-personal-manager':'personal','fog-calendar-pro':'calendar','fog-calendar-intelligence':'calendar','fog-meeting-assistant':'meeting','fog-mail-assistant':'mail','fog-mail-intelligence':'mail','fog-call-assistant':'requirements','fog-translation-pro':'translation','fog-translator-live':'translation',
      'fog-document-factory':'document','fog-report-builder':'document','fog-report-engine':'comms','fog-asset-manager':'assets','fog-audio-master':'audio','fog-presentation-studio':'presentation','fog-3d-animation':'requirements','fog-render-farm':'requirements',
      'fog-device-manager':'devices','fog-remote-desktop':'requirements','fog-workspace-sync':'backup','fog-plugin-studio':'plugin','fog-activity-replay':'activity','fog-access-log':'activity','fog-professional-mode-2':'professional','fog-emergency-control':'emergency','fog-security-center':'trust','fog-holo-display':'holo','fog-command-wall':'os','fog-smart-environment':'devices','fog-network-monitor':'network','fog-global-radar':'radar','fog-universal-search':'search','fog-activity-stream':'activity','fog-trust-layer':'trust','fog-context-memory':'memory','fog-context-engine':'memory','fog-voice-memory':'memory','fog-knowledge-graph':'memorygraph','fog-multi-agent-team':'orchestrator','fog-self-repair':'orchestrator','fog-decision-engine':'reasoning','fog-agent-factory':'agent','fog-autopilot-command':'orchestrator','fog-autopilot-x':'orchestrator','fog-multi-brain':'ai'
    };
    const route=aliases[id];
    if(route==='macro')return renderMacroStudio(rootGrid,ctx);
    if(route==='agent')return ctx.open('agent-factory');
    if(route==='ai')return renderAICouncil(rootGrid);
    if(route==='memorygraph')return ctx.open('memory-graph');
    if(route==='cad')return ctx.open('cad-lab');
    if(route==='mesh')return renderMesh(rootGrid);
    if(route==='circuits')return ctx.open('circuits');
    if(route==='pcb')return renderPcb(rootGrid);
    if(route==='dev'){window.dispatchEvent(new CustomEvent('aether:prime-open-devlab'));return;}
    if(route==='version')return renderVersionControl(rootGrid);
    if(route==='tests')return renderTestFactory(rootGrid);
    if(route==='api')return renderApiTester(rootGrid);
    if(route==='architect')return renderArchitecture(rootGrid);
    if(route==='container')return renderContainerLab(rootGrid);
    if(route==='database')return renderDatabaseVisualizer(rootGrid,ctx);
    if(route==='audit')return renderCodeAudit(rootGrid,false);
    if(route==='dependency')return renderCodeAudit(rootGrid,true);
    if(route==='scanner')return ctx.open('scanner');
    if(route==='vision'){window.dispatchEvent(new CustomEvent('aether:prime-open-vision'));return;}
    if(route==='video')return renderVideoIndexer(rootGrid);
    if(route==='room')return renderRoomMapper(rootGrid);
    if(route==='image')return renderImageForensics(rootGrid,true);
    if(route==='personal')return ctx.open('personal-manager');
    if(route==='calendar')return renderCalendar(rootGrid,ctx);
    if(route==='meeting')return renderMeeting(rootGrid,ctx);
    if(route==='mail'){window.dispatchEvent(new CustomEvent('aether:prime-open-comms'));return;}
    if(route==='translation'){window.dispatchEvent(new CustomEvent('aether:prime-open-translation'));return;}
    if(route==='document')return renderDocumentFactory(rootGrid);
    if(route==='assets')return renderAssetManager(rootGrid);
    if(route==='audio')return renderAudio(rootGrid);
    if(route==='presentation')return renderPresentation(rootGrid);
    if(route==='devices'){window.dispatchEvent(new CustomEvent('aether:prime-open-devices'));return;}
    if(route==='backup')return ctx.open('backup');
    if(route==='plugin')return renderPluginStudio(rootGrid,ctx);
    if(route==='activity')return ctx.open('activity-stream');
    if(route==='professional'){const r=await window.aetherSetProfessionalMode?.(true,{deferMusic:true});status(rootGrid,r?.message||'Modalità professionista attivata.');return;}
    if(route==='emergency'){window.aetherPrimeEmergencyStop?.();return;}
    if(route==='trust')return ctx.open('trust-layer');
    if(route==='holo'){const c=card(rootGrid,'HOLOGRAPHIC HUD');const panel=node('div','fog-pro-result','JARVIS PRIME · SYSTEM READY');c.append(panel);return;}
    if(route==='os')return ctx.open('fog-os');
    if(route==='network')return ctx.open('network');
    if(route==='radar')return ctx.open('radar');
    if(route==='search')return ctx.open('universal-search');
    if(route==='orchestrator')return ctx.open('agent-orchestrator');
    if(route==='reasoning')return ctx.open('reasoning-lab');
    if(id==='fog-data-cleaner')return renderDataCleaner(rootGrid);
    if(['fog-predict','fog-forecast-lab','fog-data-science','fog-graph-studio','fog-spreadsheet-pro'].includes(id))return renderPredict(rootGrid,id);
    if(id==='fog-version-control'||id==='fog-version-control-pro')return renderVersionControl(rootGrid);
    if(id==='fog-test-factory')return renderTestFactory(rootGrid);
    if(id==='fog-database-visualizer'||id==='fog-database-studio')return renderDatabaseVisualizer(rootGrid,ctx);
    if(id==='fog-macro-studio')return renderMacroStudio(rootGrid,ctx);
    if(['fog-mesh-repair','fog-3d-print-prep','fog-mesh-repair-pro','fog-3d-print-center'].includes(id))return renderMesh(rootGrid);
    if(['fog-point-cloud'].includes(id))return renderPointCloud(rootGrid);
    if(['fog-image-forensics','fog-image-compare'].includes(id))return renderImageForensics(rootGrid,id==='fog-image-compare');
    if(['fog-video-indexer','fog-video-analyzer','fog-video-studio'].includes(id))return renderVideoIndexer(rootGrid);
    if(id==='fog-room-mapper')return renderRoomMapper(rootGrid);
    if(['fog-pcb-studio','fog-pcb-router'].includes(id))return renderPcb(rootGrid);
    if(id==='fog-api-tester'||id==='fog-api-lab')return renderApiTester(rootGrid);
    if(['fog-security-audit','fog-dependency-audit','fog-code-review'].includes(id))return renderCodeAudit(rootGrid,id==='fog-dependency-audit');
    if(id==='fog-architect')return renderArchitecture(rootGrid);
    if(id==='fog-calendar-pro'||id==='fog-calendar-intelligence')return renderCalendar(rootGrid,ctx);
    if(id==='fog-meeting-assistant')return renderMeeting(rootGrid,ctx);
    if(id==='fog-document-factory'||id==='fog-report-builder')return renderDocumentFactory(rootGrid);
    if(id==='fog-presentation-studio')return renderPresentation(rootGrid);
    if(id==='fog-audio-master')return renderAudio(rootGrid);
    if(id==='fog-asset-manager')return renderAssetManager(rootGrid);
    if(id==='fog-plugin-studio')return renderPluginStudio(rootGrid,ctx);
    if(id==='fog-digital-twin')return renderDigitalTwin(rootGrid,ctx);
    if(id==='fog-task-scheduler')return renderTaskScheduler(rootGrid,ctx);
    if(id==='fog-container-lab')return renderContainerLab(rootGrid);
    if(id==='fog-multi-brain'||id==='fog-ai-council')return renderAICouncil(rootGrid);
    if(['fog-remote-desktop','fog-call-assistant','fog-render-farm','fog-3d-scanner-pro','fog-handwriting-ocr','fog-workspace-sync','fog-device-manager','fog-smart-environment','fog-3d-animation','fog-visual-desktop'].includes(id))return renderDigitalTwinOrRequirements(rootGrid,id);
    if(id==='fog-activity-replay'||id==='fog-access-log'){await ctx.open('activity-stream');return;}
    if(id==='fog-backup-manager'){await ctx.open('backup');return;}
    if(id==='fog-security-center'){await ctx.open('trust-layer');return;}
    if(id==='fog-mail-intelligence'){await ctx.open('comms');return;}
    if(id==='fog-translation-pro'){window.dispatchEvent(new CustomEvent('aether:prime-open-translation'));return;}
    if(id==='fog-command-wall'){await ctx.open('fog-os');return;}
    if(id==='fog-professional-mode-2'){const r=await window.aetherSetProfessionalMode?.(true,{deferMusic:true});status(root,r?.message||'Modalità professionista attivata.');return;}
    if(id==='fog-holo-display'){const c=card(root,'HOLOGRAPHIC HUD');const out=node('div','fog-pro-result','JARVIS PRIME · SYSTEM READY');c.append(out);const pulse=node('div','fog-pro-preview');pulse.style.height='180px';pulse.style.background='radial-gradient(circle at center,rgba(236,178,94,.35),transparent 30%),repeating-radial-gradient(circle at center,transparent 0 30px,rgba(214,157,86,.18) 31px 32px)';pulse.style.border='1px solid rgba(214,157,86,.3)';c.append(pulse);return;}
    if(id==='fog-self-repair'||id==='fog-decision-engine'||id==='fog-agent-factory'||id==='fog-ai-autopilot'||id==='fog-autopilot-command'){await ctx.open(id==='fog-agent-factory'?'agent-factory':id.includes('decision')?'reasoning-lab':'agent-orchestrator');return;}
    if(id==='fog-context-memory'||id==='fog-context-engine'){await ctx.open('memory');return;}
    if(id==='fog-knowledge-graph'){await ctx.open('memory-graph');return;}
    if(id==='fog-multi-agent-team'){await ctx.open('agent-orchestrator');return;}
    if(id==='fog-ide-pro'||id==='fog-code-factory'||id==='fog-debug-pro'){window.dispatchEvent(new CustomEvent('aether:prime-open-devlab'));return;}
    if(id==='fog-electronics-lab'||id==='fog-electronics-sim'){await ctx.open('circuits');return;}
    if(id==='fog-cad-sketch'||id==='fog-solid-modeler'||id==='fog-cad-pro'||id==='fog-assembly-studio'||id==='fog-material-sim'){await ctx.open('cad-lab');return;}
    if(id==='fog-3d-print-center'){await ctx.open('cad-lab');return;}
    if(id==='fog-smart-scanner'||id==='fog-table-extractor'||id==='fog-handwriting-ocr'){await ctx.open('scanner');return;}
    if(id==='fog-object-tracker'){window.dispatchEvent(new CustomEvent('aether:prime-open-vision'));return;}
    if(id==='fog-data-science'||id==='fog-graph-studio'){await ctx.open('data-lab');return;}
    if(id==='fog-spreadsheet-pro'){await ctx.open('data-lab');return;}
    if(id==='fog-secret-vault'){await ctx.open('vault');return;}
    if(id==='fog-backup-manager'){await ctx.open('backup');return;}
    if(id==='fog-network-monitor'){await ctx.open('network');return;}
    if(id==='fog-emergency-control'){window.aetherPrimeEmergencyStop?.();return;}
    if(id==='fog-personal-manager'){await ctx.open('personal-manager');return;}
    if(id==='fog-mail-assistant'||id==='fog-mail-intelligence'){window.dispatchEvent(new CustomEvent('aether:prime-open-comms'));return;}
    if(id==='fog-translation-pro'){window.dispatchEvent(new CustomEvent('aether:prime-open-translation'));return;}
    if(id==='fog-document-scanner'||id==='fog-smart-scanner'){await ctx.open('scanner');return;}
    if(id==='fog-command-wall'){await ctx.open('fog-os');return;}
    if(id==='fog-professional-mode-2'){await window.aetherSetProfessionalMode?.(true,{deferMusic:true});return;}
    return renderDigitalTwinOrRequirements(rootGrid,id);
  }
  window.JarvisProfessionalTools = { render, config: cfg };
})();
