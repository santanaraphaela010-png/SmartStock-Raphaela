import{c as l,j as i,r as h}from"./index-B0bamKSe.js";/**
 * @license lucide-react v0.460.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const u=l("ChevronLeft",[["path",{d:"m15 18-6-6 6-6",key:"1wnfg3"}]]);/**
 * @license lucide-react v0.460.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const f=l("ChevronRight",[["path",{d:"m9 18 6-6-6-6",key:"mthhwq"}]]);function m(n,t){if(t<=7)return Array.from({length:t},(e,s)=>s+1);const o=[...new Set([1,t,n-1,n,n+1])].filter(e=>e>=1&&e<=t).sort((e,s)=>e-s),r=[];return o.forEach((e,s)=>{s>0&&e-o[s-1]>1&&r.push("…"+e),r.push(e)}),r}function x({pagina:n,totalPaginas:t,setPagina:c,inicio:o,fim:r,total:e,nome:s="registros"}){return i.jsxs("nav",{className:"paginacao","aria-label":"Paginação",children:[i.jsx("span",{children:e?`Mostrando ${o}–${r} de ${e} ${s}`:"Nenhum resultado"}),t>1&&i.jsxs("div",{className:"paginas",children:[i.jsx("button",{type:"button",onClick:()=>c(n-1),disabled:n===1,"aria-label":"Página anterior",children:i.jsx(u,{size:16,"aria-hidden":"true"})}),m(n,t).map(a=>typeof a=="string"?i.jsx("span",{"aria-hidden":"true",style:{alignSelf:"center",padding:"0 4px"},children:"…"},a):i.jsx("button",{type:"button",onClick:()=>c(a),"aria-current":a===n?"page":void 0,"aria-label":`Página ${a}`,children:a},a)),i.jsx("button",{type:"button",onClick:()=>c(n+1),disabled:n===t,"aria-label":"Próxima página",children:i.jsx(f,{size:16,"aria-hidden":"true"})})]})]})}function b(n,t=10){const[c,o]=h.useState(1),r=Math.max(1,Math.ceil(n.length/t));h.useEffect(()=>{o(1)},[n.length]);const e=Math.min(c,r),s=h.useMemo(()=>n.slice((e-1)*t,e*t),[n,e,t]),a=n.length?(e-1)*t+1:0,d=Math.min(e*t,n.length);return{visiveis:s,pagina:e,totalPaginas:r,setPagina:o,inicio:a,fim:d,total:n.length}}export{x as P,b as u};
