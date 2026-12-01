import{c as r}from"./index-B0bamKSe.js";/**
 * @license lucide-react v0.460.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const d=r("Download",[["path",{d:"M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4",key:"ih7n3h"}],["polyline",{points:"7 10 12 15 17 10",key:"2ggqvy"}],["line",{x1:"12",x2:"12",y1:"15",y2:"3",key:"1vk2je"}]]),i=t=>{const e=String(t??"");return/[";\n]/.test(e)?`"${e.replace(/"/g,'""')}"`:e};function l(t,e){return[t,...e].map(o=>o.map(i).join(";")).join(`\r
`)}function p(t,e,o){const a=new Blob(["\uFEFF"+l(e,o)],{type:"text/csv;charset=utf-8"}),c=URL.createObjectURL(a),n=document.createElement("a");n.href=c,n.download=t,document.body.appendChild(n),n.click(),n.remove(),setTimeout(()=>URL.revokeObjectURL(c),1e3)}export{d as D,p as b};
