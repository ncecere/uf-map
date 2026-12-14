// Local grid, x east and z south in metres. County additions have a separate
// ID range so the original OSM way IDs remain usable for links and searches.
import outlines from './east-footprints.json' with { type: 'json' }
import { pointInRings, ringBBox } from './network/grid.js'

const asRing = p => Array.from({length:p.length/2}, (_,i)=>[p[2*i],p[2*i+1]])
const replacements = new Map(outlines.filter(o=>o.way).map(o=>[o.way,o]))
export function revisedRing(id, ring) {
  const o = replacements.get(id)
  return o ? asRing(o.p) : ring
}

export function eastUniversity(city, polygon, area) {
  city.meta.footprints = {
    source: 'https://www.arcgis.com/home/item.html?id=0644bc098bc745ffa696c810af9af249',
    attribution: 'Esri Community Maps Contributors, Alachua County FL Buildings, CC BY 4.0. Reprojected and rounded.'
  }
  // Ignore a supplement if a newer OSM extract has filled its gap.
  function add(id,t,p,source) {
    const [x,z,X,Z]=ringBBox(p)
    if(city.buildings.some(b=>b.cx>x-60 && b.cx<X+60 && b.cy>z-60 && b.cy<Z+60 &&
      (pointInRings((x+X)/2,(z+Z)/2,b.p) || pointInRings(b.cx,b.cy,[p]) ||
      asRing(p).some(([u,v])=>pointInRings(u,v,b.p))))) return
    polygon(id,t,[asRing(p)])
    const b=city.buildings.at(-1)
    if(b.id===id) b.footprint=source
  }
  for(const {ref,way,p} of outlines){
    if(!way) add(7000000000+ref,{building:'house'},p,'county')
  }
  // Shell at Waldo Road. The amenity boundary includes the entire forecourt.
  add(8000000001,{building:'retail',name:'Shell'},[6085,185.5,6101,185.5,6101,198,6093,207,6085,207],'aerial')
  for (const b of city.buildings) {
    if(replacements.has(b.id)) b.footprint='county'
    if(b.id===8000000001) Object.assign(b,{h:4.1,roof:'#f4f1e3'})
    if([942747141,1012635445,1012635448,1007370447,1012635457].includes(b.id))
      Object.assign(b,{form:'shop',lv:1,h:5.1, roof:b.id===1012635445?'#ac9985':'#e4e1d9'})
    if(b.id===1007370443 || b.id===1013707687) Object.assign(b,{form:'works',lv:1,h:5.6,roof:'#ecece5'})
    if(b.id===1020855865) Object.assign(b,{n:'Eastside Baptist Church',form:'city',lv:1,h:5,rs:'hipped',roof:'#79746c'})
    if(b.id===1012637587 || b.id===1012637586) Object.assign(b,{form:'city',lv:1,h:4.3,rs:'hipped',wall:'#ccad8c',roof:'#886352'})
    if(b.id===1012637587) b.n='Alachua County School Board Administration Annex'
    if(b.id===1012637588 || (b.cx>7095 && b.cx<7240 && b.cy>438 && b.cy<590))
      Object.assign(b,{form:'works',lv:1,h:b.a>400?6:3.7,rs:'flat',roof:b.id===1012637590?'#b2917f':'#d1d1c9'})
  }
  // Public-facing lots, yard surfaces and canopy belts from the aerial.
  // These don't add anything to the street or pedestrian graph.
  for (const [k,p] of [
    ['parking',[6081,185,6120,185,6128,192,6105,232,6085,221]],
    ['parking',[6240,192,6298,192,6298,255,6289,267,6241,266]],
    ['yard',[6308,230,6354,227,6358,267,6303,267]],
    ['parking',[6376,236,6402,234,6404,268,6377,268]],
    ['parking',[6403,203,6462,197,6463,267,6403,267]],
    ['parking',[6465,222,6489,222,6489,267,6465,267]],
    ['yard',[6238,299,6359,299,6355,361,6277,352,6239,348]],
    ['parking',[6438,298,6491,298,6491,336,6440,337]],
    ['parking',[6517,307,6565,335,6545,365,6508,347]],
    ['parking',[6556,335,6623,373,6611,380,6556,357]],
    ['parking',[6784,475,6824,496,6824,545,6783,545]],
    ['paving',[6821,499,6861,524,6871,541,6871,571,6822,571]],
    ['parking',[7057,313,7118,313,7135,371,7140,410,7119,411,7117,352,7057,352]],
    ['yard',[7140,312,7226,312,7231,414,7140,414]],
    ['paving',[7061,414,7175,414,7197,433,7197,484,7072,496]],
    ['yard',[7064,480,7179,476,7239,495,7236,667,7072,574]],
    ['wood',[6171,92,6353,91,6351,216,6336,220,6297,189,6169,183,6144,178]],
    ['wood',[6108,395,6221,394,6221,470,6187,454,6153,475,6108,464]],
    ['wood',[6242,400,6312,400,6335,457,6263,453]],
    ['wood',[6549,188,6629,191,6630,227,6566,221]],
    ['wood',[6701,466,6752,477,6783,482,6772,540,6711,565]],
    ['wood',[6837,304,6907,305,6907,371,6869,378,6855,353]],
    ['wood',[7056,174,7154,181,7207,235,7206,268,7105,266,7090,218,7051,223]],
    ['wood',[7230,328,7281,347,7281,439,7267,522,7242,562,7240,438]],
    ['paving',[6389,-852,6466,-852,6468,-794,6450,-787,6401,-791,6389,-807]],
    ['parking',[6479,-862,6524,-879,6525,-784,6480,-756]],
  ]) city.areas.push({k,p:[p],a:Math.round(area(p))})
}
