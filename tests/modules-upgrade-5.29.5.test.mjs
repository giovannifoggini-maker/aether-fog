import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';

const read = (path) => readFileSync(new URL(`../${path}`, import.meta.url), 'utf8');

test('FOG XRAY has selectable parts, projected labels, isolation and animated separation', () => {
  const js = read('prime-workspace.js');
  for (const token of ['function animateExplosion(target)', 'function updateXrayLabels()', 'function selectXrayPart(index)', 'function toggleIsolation()', 'function showAllParts()', 'function frameXrayModel()', 'function exportXrayGlb()', 'function exportXrayBom()', 'function exportXrayJson()']) {
    assert.ok(js.includes(token), `missing XRAY feature ${token}`);
  }
  assert.ok(js.includes('new THREE.LineDashedMaterial'), 'XRAY connector leaders should use dashed lines');
  assert.ok(js.includes('aria-pressed'), 'XRAY part rows should expose selected state');
  assert.ok(js.includes('GLTFExporter'), 'XRAY GLB exporter should be loaded');
  assert.ok(js.includes('rendererCleanup=()=>'), 'XRAY must remove canvas listeners before rebuilding');
  assert.ok(js.includes('liteRender ? 0.78 : (balancedRender ? 1 : 1.35)'), 'XRAY should cap pixel ratio on legacy devices');
  assert.ok(js.includes('renderGap=liteRender?85:(balancedRender?32:0)'), 'XRAY should reduce rendering frequency on legacy devices');
  assert.ok(js.includes("document.addEventListener('visibilitychange',onVisibilityChange)"), 'XRAY should pause the render loop while the page is hidden');
  assert.ok(js.includes("isolateToggle.textContent='RIPRISTINA ASSIEME'"), 'XRAY must keep isolation control state after export');
  assert.ok(js.includes("shape:['box','cylinder','sphere','board','cone','torus']"), 'XRAY should support six component primitives');
});

test('FOG CAD supports exploded multi-solid preview without saving exploded transforms', () => {
  const js = read('prime-workspace.js');
  assert.ok(js.includes('ESPLODI ASSIEME'));
  assert.ok(js.includes('function updateAssemblyExplode()'));
  assert.ok(js.includes('function animateAssembly(target)'));
  assert.ok(js.includes('assemblyBases.set(part.userData.cadId,part.position.clone())'), 'CAD movement must update the base transform for later explosions');
  assert.ok(js.includes('assemblyBases.get(part.userData.cadId)'));
  assert.ok(js.includes('transform:{position:base.toArray()'));
  assert.ok(js.includes('Esportazione STL completata in configurazione assemblata'));
  assert.ok(js.includes('Modello GLB esportato in configurazione assemblata'));
});

test('FOG 3D Viewer explodes only real multi-mesh assemblies and reports single-mesh limits', () => {
  const html = read('viewer3d.html');
  assert.ok(html.includes('data-action="explode"'));
  assert.ok(html.includes('id="explodeSlider"'));
  assert.ok(html.includes('function buildExplosionMap(object,size,center)'));
  assert.ok(html.includes('if(meshes.length<2)'));
  assert.ok(html.includes('Questo file contiene una sola mesh'));
  assert.ok(html.includes('function animateExplosion(target)'));
});

test('FOG CIRCUITS adds bounded educational series/parallel and LED calculators', () => {
  const js = read('prime-workspace.js');
  assert.ok(js.includes('RETE RESISTIVA · SERIE E PARALLELO'));
  assert.ok(js.includes('function runNetwork()'));
  assert.ok(js.includes('CALCOLATORE LED · BASSA TENSIONE'));
  assert.ok(js.includes('vs<=12'));
  assert.ok(js.includes('ma<=20'));
  assert.ok(js.includes('e12=[10,12,15,18,22,27,33,39,47,56,68,82]'));
});

test('upgraded workspace modules and viewer are synchronized to Cloudflare public assets', () => {
  for (const path of ['prime-workspace.js', 'viewer3d.html']) {
    assert.deepEqual(readFileSync(new URL(`../${path}`, import.meta.url)), readFileSync(new URL(`../public/${path}`, import.meta.url)), `${path} source/public mismatch`);
  }
});

test('release keeps verified identities and device optimization files present', () => {
  const pkg = JSON.parse(read('package.json'));
  const manifest = JSON.parse(read('manifest.webmanifest'));
  assert.equal(pkg.version, '5.30.3');
  assert.equal(manifest.version, '5.30.3');
  assert.ok(read('functions/api/_shared.js').includes("displayName: 'Giovanni'"));
  assert.ok(read('functions/api/_shared.js').includes("displayName: 'Greg'"));
  assert.ok(read('device-optimization.js').includes('5.29.9'));
  assert.ok(read('device-optimization.css').includes('5.29.9'));
});
