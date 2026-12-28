import {NodeIO} from '@gltf-transform/core';
const doc = await new NodeIO().read(process.argv[2]);
const box = (re) => { const mn=[1e9,1e9,1e9], mx=[-1e9,-1e9,-1e9]; let n=0; for (const node of doc.getRoot().listNodes()) { const m=node.getMesh(); if(!m||!re.test(m.getName())) continue; const wm=node.getWorldMatrix(); for (const p of m.listPrimitives()) { const a=p.getAttribute('POSITION'); const v=[0,0,0]; for(let i=0;i<a.getCount();i++){ a.getElement(i,v); const x=wm[0]*v[0]+wm[4]*v[1]+wm[8]*v[2]+wm[12], y=wm[1]*v[0]+wm[5]*v[1]+wm[9]*v[2]+wm[13], z=wm[2]*v[0]+wm[6]*v[1]+wm[10]*v[2]+wm[14]; [x,y,z].forEach((c,k)=>{mn[k]=Math.min(mn[k],c); mx[k]=Math.max(mx[k],c);}); n++; } } } return {mn:mn.map(x=>+x.toFixed(3)), mx:mx.map(x=>+x.toFixed(3)), c:mn.map((x,k)=>+((x+mx[k])/2).toFixed(3)), n}; };
console.log('esquerdo (segmentos _left_):', JSON.stringify(box(/left_.*segment/)));
console.log('direito (segmentos _right_):', JSON.stringify(box(/right_.*segment/)));
console.log('anteriores (anterior_bronchopulmonary):', JSON.stringify(box(/anterior_bronchopulmonary/)));
console.log('posteriores (posterior_bronchopulmonary):', JSON.stringify(box(/posterior_bronchopulmonary/)));
console.log('nós com transformação:', doc.getRoot().listNodes().filter(n => n.getMesh() && (n.getTranslation().some(v=>v) || n.getScale().some(v=>v!==1))).length, 'de', doc.getRoot().listNodes().length);
