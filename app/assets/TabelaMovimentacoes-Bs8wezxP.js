import{c as s,j as e,a1 as p,n as h}from"./index-B0bamKSe.js";import{T as l}from"./Tabela-BkaeQAu1.js";/**
 * @license lucide-react v0.460.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const v=s("ArrowDownToLine",[["path",{d:"M12 17V3",key:"1cwfxf"}],["path",{d:"m6 11 6 6 6-6",key:"12ii2o"}],["path",{d:"M19 21H5",key:"150jfl"}]]);/**
 * @license lucide-react v0.460.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const j=s("ArrowUpFromLine",[["path",{d:"m18 9-6-6-6 6",key:"kcunyi"}],["path",{d:"M12 3v14",key:"7cf3v8"}],["path",{d:"M5 21h14",key:"11awu3"}]]);function x({tipo:r}){return r==="ENTRADA"?e.jsxs("span",{className:"mov-tipo entrada",children:[e.jsx(v,{size:16,"aria-hidden":"true"})," Entrada"]}):e.jsxs("span",{className:"mov-tipo saida",children:[e.jsx(j,{size:16,"aria-hidden":"true"})," Saída"]})}function T({movimentacoes:r,produtos:i,usuarios:n,comObservacao:d=!0,vazio:c="Nenhuma movimentação no período."}){const u=Object.fromEntries(i.map(a=>[a.id,a])),m=Object.fromEntries(n.map(a=>[a.id,a])),t=[{chave:"data",titulo:"Data",render:a=>e.jsx("span",{className:"nowrap",children:p(a.data)})},{chave:"produto",titulo:"Produto",render:a=>{const o=u[a.produtoId];return e.jsxs(e.Fragment,{children:[e.jsx("div",{className:"nome-item",children:(o==null?void 0:o.nome)??"Produto inativo"}),e.jsx("div",{className:"sub",children:o==null?void 0:o.sku})]})}},{chave:"tipo",titulo:"Tipo",render:a=>e.jsx(x,{tipo:a.tipo})},{chave:"quantidade",titulo:"Qtd.",alinhar:"direita",render:a=>e.jsx("b",{children:`${a.tipo==="ENTRADA"?"+":"−"}${h(a.quantidade)}`})},{chave:"usuario",titulo:"Usuário",render:a=>{var o;return((o=m[a.usuarioId])==null?void 0:o.nome)??"—"}}];return d&&t.push({chave:"observacao",titulo:"Observação",render:a=>e.jsx("span",{className:"sub",children:a.observacao})}),e.jsx(l,{colunas:t,linhas:r,vazio:c,rotulo:"Movimentações de estoque"})}export{v as A,T,j as a};
