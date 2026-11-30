# SmartStock

Sistema demonstrativo de gestão de estoque desenvolvido com React e Vite.

## Funcionalidades

- Login demonstrativo (sem autenticação real).
- Dashboard com indicadores, gráfico por categoria e alertas de estoque baixo.
- Cadastro, edição, exclusão e busca de produtos.
- Registro de entradas e saídas com validação de saldo.
- Histórico de movimentações.
- Relatórios com resumo por categoria e opção de impressão.
- Layout responsivo para desktop e dispositivos móveis.
- Persistência local no navegador usando `localStorage`.

## Requisitos

- Node.js LTS
- npm

## Como executar

1. Extraia o arquivo ZIP.
2. Abra a pasta `smartstock` no Visual Studio Code.
3. Abra **Terminal > Novo Terminal**.
4. Execute:

   ```bash
   npm install
   npm run dev
   ```

5. Abra no navegador o endereço informado pelo Vite (normalmente `http://localhost:5173`).

## Acesso demonstrativo

O formulário já vem preenchido com:
- E-mail: `admin@smartstock.com`
- Senha: `123456`

O login é apenas visual/demonstrativo. Não há autenticação segura nem servidor nesta etapa.

## Dados

Os produtos e as movimentações são armazenados no `localStorage` do navegador. Para restaurar os dados iniciais, limpe os dados do site no navegador ou remova as chaves `ss-products` e `ss-movements` do armazenamento local.

## Próximas etapas

Este projeto implementa o Front-end da atividade. A integração com API, banco de dados e automações deverá ser feita nas próximas etapas do Projeto Integrador.

## Tecnologias

- React
- Vite
- React Router
- Recharts
- Lucide React
- CSS
