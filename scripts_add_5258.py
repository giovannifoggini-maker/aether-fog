from pathlib import Path
import re, hashlib, shutil, html

ROOT=Path('/mnt/data/jarvis_526_work')
manifest=(ROOT/'functions/api/owner/manifest.js').read_text(encoding='utf-8')
module_ids=list(dict.fromkeys(re.findall(r"id:\s*['\"]([^'\"]+)['\"]",manifest)))

# Generate one original, semantically grouped SVG per PRIME module. All glyphs
# share the existing muted-metal + amber technical line-art visual language.
icon_dir=ROOT/'public/assets/prime/icons/modules'
icon_dir.mkdir(parents=True,exist_ok=True)

families={
 'ai': lambda v: '''<path d="M32 13c-8-7-18 0-16 8-7 3-7 13-1 17-2 8 5 14 12 11 3 6 10 6 11 0V17c0-2-2-4-6-4Z"/><path d="M32 13c8-7 18 0 16 8 7 3 7 13 1 17 2 8-5 14-12 11-3 6-10 6-11 0M22 24h6M36 24h6M21 39h7M36 39h7M28 30h8"/><circle cx="28" cy="30" r="2"/><circle cx="36" cy="30" r="2"/>''',
 'memory': lambda v: '''<ellipse cx="32" cy="15" rx="19" ry="7"/><path d="M13 15v31c0 6 8 10 19 10s19-4 19-10V15M13 30c0 6 8 10 19 10s19-4 19-10M13 44c0 6 8 10 19 10s19-4 19-10"/><path d="M32 22v11"/>''',
 '3d': lambda v: '''<path d="m32 7 22 12v26L32 57 10 45V19zM10 19l22 13 22-13M32 32v25M32 7v25"/><path d="m19 25 13 7 13-7"/>''',
 'security': lambda v: '''<path d="M32 7 51 15v15c0 13-8 22-19 27-11-5-19-14-19-27V15z"/><path d="m22 32 7 7 14-16"/><path d="M24 17h16"/>''',
 'vision': lambda v: '''<path d="M7 32s9-16 25-16 25 16 25 16-9 16-25 16S7 32 7 32Z"/><circle cx="32" cy="32" r="9"/><circle cx="32" cy="32" r="3"/><path d="M12 12v7M12 12h7M52 12h-7M52 12v7M12 52v-7M12 52h7M52 52h-7M52 52v-7"/>''',
 'comms': lambda v: '''<path d="M8 13h48v32H29L17 55v-10H8zM18 24h28M18 32h21M18 40h15"/><circle cx="47" cy="40" r="2"/>''',
 'document': lambda v: '''<path d="M15 7h24l12 12v38H15zM39 7v13h12M22 30h21M22 38h21M22 46h14"/><path d="m37 51 8-8 5 5-8 8-6 2z"/>''',
 'audio': lambda v: '''<path d="M7 34h6l5-12 7 24 7-34 7 42 7-27 5 7h6"/><circle cx="32" cy="32" r="25" opacity=".28"/>''',
 'code': lambda v: '''<rect x="8" y="12" width="48" height="40" rx="5"/><path d="M8 22h48M20 33l-6 5 6 5M44 33l6 5-6 5M36 31l-7 14"/><circle cx="15" cy="17" r="1"/><circle cx="21" cy="17" r="1"/>''',
 'data': lambda v: '''<path d="M9 54h46M14 48V35h8v13M28 48V24h8v24M42 48V12h8v36"/><path d="m14 29 14-9 9 4 14-13"/><circle cx="51" cy="11" r="2"/>''',
 'network': lambda v: '''<circle cx="32" cy="30" r="7"/><circle cx="13" cy="14" r="4"/><circle cx="51" cy="14" r="4"/><circle cx="12" cy="49" r="4"/><circle cx="52" cy="49" r="4"/><path d="m17 17 10 9M47 17l-10 9M17 46l10-11M47 46 37 35M32 37v17"/>''',
 'automation': lambda v: '''<path d="M26 8h12l2 7 6 3 6-3 6 10-5 5v7l5 5-6 10-7-2-6 4-2 7H26l-2-7-6-4-7 2-6-10 5-5v-7l-5-5 6-10 7 3 6-3z" transform="translate(0 -3) scale(1 .94)"/><circle cx="32" cy="29" r="9"/><path d="M32 20v5M41 29h-5M32 38v-5M23 29h5"/>''',
 'calendar': lambda v: '''<rect x="10" y="13" width="44" height="42" rx="4"/><path d="M10 25h44M21 8v11M43 8v11M20 34h7M34 34h7M20 43h7M34 43h7"/><circle cx="47" cy="47" r="2"/>''',
 'tool': lambda v: '''<path d="M38 10a14 14 0 0 0 13 18L31 48a7 7 0 0 1-10-10l20-19a14 14 0 0 0 18-13l-9 9-9-2-2-9z"/><circle cx="25" cy="42" r="2"/>''',
 'search': lambda v: '''<circle cx="27" cy="27" r="16"/><path d="m39 39 15 15M20 27h14M27 20v14"/>''',
 'device': lambda v: '''<rect x="15" y="7" width="34" height="50" rx="5"/><path d="M22 14h20M22 45h20M27 51h10"/><circle cx="32" cy="30" r="7"/>''',
 'default': lambda v: '''<rect x="9" y="9" width="46" height="46" rx="8"/><path d="M20 22h24M20 32h24M20 42h14"/><circle cx="45" cy="45" r="4"/>'''
}

def family_for(mid):
    s=mid.lower()
    if any(k in s for k in ['security','vault','trust','access-log','emergency','backup','watch','audit','repair']): return 'security'
    if any(k in s for k in ['vision','scanner','scan','image','video','room-map','room-reconstruction','object','holo','visual','ocr','qr','point-cloud','handwriting']): return 'vision'
    if any(k in s for k in ['cad','3d','mesh','model','assembly','pcb','electronic','circuit','physics','material','digital-twin','render','print','architect','solid']): return '3d'
    if any(k in s for k in ['mail','chat','comms','call','meeting','calendar','translation','translator']): return 'comms' if 'calendar' not in s else 'calendar'
    if any(k in s for k in ['audio','voice','radio','music']): return 'audio'
    if any(k in s for k in ['writer','document','pdf','presentation','report','spreadsheet','table','handwriting']): return 'document'
    if any(k in s for k in ['data','forecast','predict','graph','analytics','cleaner','science']): return 'data'
    if any(k in s for k in ['network','radar','search','remote-desktop','device-manager','global-radar']): return 'network'
    if any(k in s for k in ['code','development','git','api','deploy','container','version','ide','plugin','test-factory','debug','database']): return 'code'
    if any(k in s for k in ['automation','workflow','macro','orchestrator','pipeline','agent','task','self-diagnostic','decision']): return 'automation'
    if any(k in s for k in ['memory','knowledge','context']): return 'memory'
    if any(k in s for k in ['ai','brain','reasoning','council','intelligence','predict']): return 'ai'
    if any(k in s for k in ['fog-os','desktop','environment','device']): return 'device'
    if any(k in s for k in ['search']): return 'search'
    return 'default'

# All files use matching linework, but a 3x3 amber micro-mark creates a unique
# identity per module in addition to the function-specific pictogram.
for idx,mid in enumerate(module_ids, start=1):
    fam=family_for(mid)
    h=hashlib.sha256(mid.encode()).digest()
    variant=h[0]%4
    # 3x3 signature pattern encoded by module index: unique for all 141 ids.
    bits=idx
    markers=[]
    for r in range(3):
        for c in range(3):
            if bits & (1 << (r*3+c)):
                markers.append(f'<circle cx="{49+c*4}" cy="{8+r*4}" r="1.05" fill="#e5a44f" stroke="none"/>')
    # Unique subtle technical detail per id around the family glyph.
    # Rotate a short amber calibration arc to keep the visual language cohesive.
    angle=int.from_bytes(h[1:3],'big')%360
    accent=f'<path d="M32 4 A28 28 0 0 1 32 60" stroke="#e5a44f" stroke-width="1.05" opacity=".42" stroke-dasharray="{2+(h[3]%4)} {2+(h[4]%4)}" transform="rotate({angle} 32 32)"/>'
    family=families[fam](variant)
    svg=(f'<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 64 64" role="img" aria-label="{html.escape(mid)}">'
         f'<g fill="none" stroke="#c9c0b0" stroke-width="2.15" stroke-linecap="round" stroke-linejoin="round">{family}</g>'
         f'<g>{accent}{"".join(markers)}</g></svg>')
    (icon_dir/f'{mid}.svg').write_text(svg,encoding='utf-8')

# Copy mirrored assets into source root as well as Pages public root.
root_icon_dir=ROOT/'assets/prime/icons/modules'
root_icon_dir.mkdir(parents=True,exist_ok=True)
for p in icon_dir.glob('*.svg'):
    shutil.copy2(p,root_icon_dir/p.name)

# Replace old shared category mapping with per-module icon lookup.
html_path=ROOT/'public/index.html'
s=html_path.read_text(encoding='utf-8')
old_start=s.index('  const PRIME_MODULE_VISUALS = Object.freeze({')
old_end=s.index('  function renderManifest(items){',old_start)
replacement="""  const PRIME_MODULE_ICON_VERSION='5.25.8';
  function primeModuleVisual(module){
    const id=String(module?.id||'module').replace(/[^a-z0-9-]/gi,'');
    return '/assets/prime/icons/modules/'+encodeURIComponent(id)+'.svg?v='+PRIME_MODULE_ICON_VERSION;
  }
"""
s=s[:old_start]+replacement+s[old_end:]
# Fallback stays visible and every module still gets its own icon on normal path.
s=s.replace("visual.addEventListener('error',()=>visual.remove(),{once:true});", "visual.addEventListener('error',()=>{if(!visual.dataset.fallback){visual.dataset.fallback='1';visual.src='/assets/prime/icons/module.svg';}else visual.remove();},{once:true});")

# Expand gesture help cards.
old_ui='''      <div class="vision-gesture-grid" aria-label="Mappa dei gesti disponibili">
        <div class="vision-gesture-item"><span class="vision-gesture-symbol">✋</span><div class="vision-gesture-copy"><b>PALMO APERTO</b><span>PRIME Mission Control</span></div></div>
        <div class="vision-gesture-item"><span class="vision-gesture-symbol">👍</span><div class="vision-gesture-copy"><b>POLLICE IN ALTO</b><span>AI Core / connessioni</span></div></div>
        <div class="vision-gesture-item"><span class="vision-gesture-symbol">✌️</span><div class="vision-gesture-copy"><b>SEGNO V</b><span>Fog CAD Lab</span></div></div>
        <div class="vision-gesture-item"><span class="vision-gesture-symbol">🤏</span><div class="vision-gesture-copy"><b>PINZA POLLICE-INDICE</b><span>Fog Memory · lascia rilassate le altre dita</span></div></div>
        <div class="vision-gesture-item"><span class="vision-gesture-symbol">☝️</span><div class="vision-gesture-copy"><b>INDICE PUNTATO</b><span>Fog 3D Engine</span></div></div>
        <div class="vision-gesture-item"><span class="vision-gesture-symbol">✊</span><div class="vision-gesture-copy"><b>PUGNO CHIUSO</b><span>Fog OS</span></div></div>
      </div>'''
new_ui='''      <div class="vision-gesture-grid" aria-label="Mappa dei gesti disponibili">
        <div class="vision-gesture-item"><span class="vision-gesture-symbol">✋</span><div class="vision-gesture-copy"><b>PALMO APERTO</b><span>PRIME Mission Control</span></div></div>
        <div class="vision-gesture-item"><span class="vision-gesture-symbol">👍</span><div class="vision-gesture-copy"><b>POLlice IN ALTO</b><span>AI Core</span></div></div>
        <div class="vision-gesture-item"><span class="vision-gesture-symbol">✌️</span><div class="vision-gesture-copy"><b>SEGNO V</b><span>Fog CAD Lab</span></div></div>
        <div class="vision-gesture-item"><span class="vision-gesture-symbol">🤏</span><div class="vision-gesture-copy"><b>PINZA POLLICE-INDICE</b><span>Fog Memory</span></div></div>
        <div class="vision-gesture-item"><span class="vision-gesture-symbol">☝️</span><div class="vision-gesture-copy"><b>INDICE PUNTATO</b><span>Fog 3D Engine</span></div></div>
        <div class="vision-gesture-item"><span class="vision-gesture-symbol">✊</span><div class="vision-gesture-copy"><b>PUGNO CHIUSO</b><span>Fog OS</span></div></div>
        <div class="vision-gesture-item"><span class="vision-gesture-symbol">🤟</span><div class="vision-gesture-copy"><b>POLlice + MIGNOLO</b><span>FogLabs Communications</span></div></div>
        <div class="vision-gesture-item"><span class="vision-gesture-symbol">🤘</span><div class="vision-gesture-copy"><b>CORNA</b><span>MorseChat Bridge</span></div></div>
        <div class="vision-gesture-item"><span class="vision-gesture-symbol">🤟</span><div class="vision-gesture-copy"><b>3 DITA (INDICE, MEDIO, ANULARE)</b><span>Agent Orchestrator</span></div></div>
        <div class="vision-gesture-item"><span class="vision-gesture-symbol">🖖</span><div class="vision-gesture-copy"><b>4 DITA, POLLICE CHIUSO</b><span>Fog Vision</span></div></div>
        <div class="vision-gesture-item"><span class="vision-gesture-symbol">👎</span><div class="vision-gesture-copy"><b>POLlice IN BASSO</b><span>Fog Data Lab</span></div></div>
        <div class="vision-gesture-item"><span class="vision-gesture-symbol">🤙</span><div class="vision-gesture-copy"><b>SOLO ANULARE</b><span>Fog Audio</span></div></div>
        <div class="vision-gesture-item"><span class="vision-gesture-symbol">🤏</span><div class="vision-gesture-copy"><b>SOLO MIGNOLO</b><span>Fog Mail Assistant</span></div></div>
        <div class="vision-gesture-item"><span class="vision-gesture-symbol"> L </span><div class="vision-gesture-copy"><b>LETTERA L</b><span>Fog Scan Lab</span></div></div>
      </div>'''
if old_ui not in s:
    raise SystemExit('Gesture UI block not found')
s=s.replace(old_ui,new_ui)

# Correct some mixed-case label typos in visual legend.
s=s.replace('POLlice IN ALTO','POLLICE IN ALTO').replace('POLlice + MIGNOLO','POLLICE + MIGNOLO').replace('POLlice IN BASSO','POLLICE IN BASSO')

# Replace mapping and classifier.
start=s.index('  const HAND_GESTURE_COMMANDS=Object.freeze({')
end=s.index('  let gestureCandidate=',start)
mapblock="""  const HAND_GESTURE_COMMANDS=Object.freeze({
    openPalm:{label:'PALMO APERTO',module:'mission-control',title:'PRIME Mission Control'},
    thumbsUp:{label:'POLLICE IN ALTO',module:'ai-core',title:'AI Core'},
    victory:{label:'SEGNO V',module:'cad-lab',title:'Fog CAD Lab'},
    pinch:{label:'PINZA POLLICE-INDICE',module:'memory',title:'Fog Memory'},
    point:{label:'INDICE PUNTATO',module:'three-d',title:'Fog 3D Engine'},
    fist:{label:'PUGNO CHIUSO',module:'fog-os',title:'Fog OS'},
    threeFingers:{label:'TRE DITA',module:'agent-orchestrator',title:'Agent Orchestrator'},
    fourFingers:{label:'QUATTRO DITA · POLLICE CHIUSO',module:'vision',title:'Fog Vision'},
    shaka:{label:'POLLICE + MIGNOLO',module:'comms',title:'FogLabs Communications'},
    horns:{label:'CORNA',module:'morsechat',title:'MorseChat Bridge'},
    thumbsDown:{label:'POLLICE IN BASSO',module:'data-lab',title:'Fog Data Lab'},
    ringOnly:{label:'SOLO ANULARE',module:'audio',title:'Fog Audio'},
    pinkyOnly:{label:'SOLO MIGNOLO',module:'fog-mail-assistant',title:'Fog Mail Assistant'},
    letterL:{label:'LETTERA L',module:'scanner',title:'Fog Scan Lab'}
  });
"""
s=s[:start]+mapblock+s[end:]
class_start=s.index('  function classifyHandGesture(landmarks){')
class_end=s.index('  function setGestureStatus(',class_start)
classifier="""  function classifyHandGesture(landmarks){
    if(!Array.isArray(landmarks)||landmarks.length<21)return '';
    const wrist=landmarks[0],palmWidth=Math.max(.001,gestureDistance(landmarks[5],landmarks[17]));
    const fingerExtended=(tip,pip)=>gestureDistance(landmarks[tip],wrist)>gestureDistance(landmarks[pip],wrist)*1.13;
    const index=fingerExtended(8,6),middle=fingerExtended(12,10),ring=fingerExtended(16,14),pinky=fingerExtended(20,18);
    const thumbAway=gestureDistance(landmarks[4],landmarks[5])>palmWidth*.43;
    const thumbUp=thumbAway&&landmarks[4].y<landmarks[2].y-.055;
    const thumbDown=thumbAway&&landmarks[4].y>wrist.y+.075;
    const pinch=gestureDistance(landmarks[4],landmarks[8])<palmWidth*.27&&(middle||ring||pinky);
    const any=index||middle||ring||pinky;
    if(pinch)return 'pinch';
    if(index&&middle&&ring&&pinky&&thumbAway)return 'openPalm';
    if(thumbAway&&pinky&&!index&&!middle&&!ring)return 'shaka';
    if(index&&pinky&&!middle&&!ring&&!thumbAway)return 'horns';
    if(index&&middle&&ring&&!pinky&&!thumbAway)return 'threeFingers';
    if(index&&middle&&ring&&pinky&&!thumbAway)return 'fourFingers';
    if(index&&middle&&!ring&&!pinky)return 'victory';
    if(thumbUp&&!any)return 'thumbsUp';
    if(thumbDown&&!any)return 'thumbsDown';
    if(index&&!middle&&!ring&&!pinky&&thumbAway)return 'letterL';
    if(index&&!middle&&!ring&&!pinky&&!thumbAway)return 'point';
    if(ring&&!index&&!middle&&!pinky&&!thumbAway)return 'ringOnly';
    if(pinky&&!index&&!middle&&!ring&&!thumbAway)return 'pinkyOnly';
    if(!any&&!thumbAway)return 'fist';
    return '';
  }
"""
s=s[:class_start]+classifier+s[class_end:]

html_path.write_text(s,encoding='utf-8')
# public and root source copies must be identical for local and Cloudflare workflows
shutil.copy2(html_path,ROOT/'index.html')

# Version update
pkg=ROOT/'package.json'
p=pkg.read_text(encoding='utf-8').replace('"version": "5.25.7"','"version": "5.25.8"').replace('local MediaPipe hand/body tracking, opt-in hand gesture commands','local MediaPipe hand/body tracking, 14 opt-in hand gesture commands and unique PRIME module icons')
pkg.write_text(p,encoding='utf-8')

sw=ROOT/'public/sw.js'
sw_text=sw.read_text(encoding='utf-8').replace('JARVIS PRIME 5.25.7','JARVIS PRIME 5.25.8')
sw.write_text(sw_text,encoding='utf-8')

webmanifest=ROOT/'public/manifest.webmanifest'
wm=webmanifest.read_text(encoding='utf-8').replace('5.25.7','5.25.8').replace('comandi gestuali locali','14 comandi gestuali locali')
webmanifest.write_text(wm,encoding='utf-8')

print(f'Generated {len(module_ids)} unique module icon assets; updated gestures and version.')
