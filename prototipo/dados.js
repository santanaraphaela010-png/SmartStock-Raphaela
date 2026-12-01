// Dados fictícios do protótipo — gerados a partir do mesmo conjunto usado em database/seed.sql
window.SMARTSTOCK_DADOS = {
 "hoje": "2026-11-26T16:30",
 "categorias": [
  {
   "id": 1,
   "nome": "Periféricos"
  },
  {
   "id": 2,
   "nome": "Monitores"
  },
  {
   "id": 3,
   "nome": "Armazenamento"
  },
  {
   "id": 4,
   "nome": "Cabos e Conectores"
  },
  {
   "id": 5,
   "nome": "Computadores"
  },
  {
   "id": 6,
   "nome": "Acessórios"
  }
 ],
 "usuarios": [
  {
   "id": 1,
   "nome": "Raphaela Santana",
   "email": "santanaraphaela010@gmail.com",
   "perfil": "ADMIN"
  },
  {
   "id": 2,
   "nome": "Carlos Lima",
   "email": "carlos.lima@smartstock.com",
   "perfil": "GESTOR"
  },
  {
   "id": 3,
   "nome": "Beatriz Rocha",
   "email": "beatriz.rocha@smartstock.com",
   "perfil": "OPERADOR"
  }
 ],
 "produtos": [
  {
   "id": 1,
   "nome": "Teclado Mecânico K120",
   "sku": "PER-001",
   "categoriaId": 1,
   "quantidade": 42,
   "estoqueMinimo": 15,
   "preco": 189.9,
   "dataCadastro": "2026-06-01"
  },
  {
   "id": 2,
   "nome": "Mouse Óptico M200",
   "sku": "PER-002",
   "categoriaId": 1,
   "quantidade": 8,
   "estoqueMinimo": 20,
   "preco": 59.9,
   "dataCadastro": "2026-06-01"
  },
  {
   "id": 3,
   "nome": "Headset USB H310",
   "sku": "PER-003",
   "categoriaId": 1,
   "quantidade": 23,
   "estoqueMinimo": 10,
   "preco": 159.9,
   "dataCadastro": "2026-06-03"
  },
  {
   "id": 4,
   "nome": "Webcam Full HD 1080p",
   "sku": "PER-004",
   "categoriaId": 1,
   "quantidade": 12,
   "estoqueMinimo": 8,
   "preco": 229.0,
   "dataCadastro": "2026-06-02"
  },
  {
   "id": 5,
   "nome": "Monitor 24\" Full HD",
   "sku": "MON-001",
   "categoriaId": 2,
   "quantidade": 15,
   "estoqueMinimo": 5,
   "preco": 899.0,
   "dataCadastro": "2026-06-02"
  },
  {
   "id": 6,
   "nome": "Monitor 27\" QHD",
   "sku": "MON-002",
   "categoriaId": 2,
   "quantidade": 5,
   "estoqueMinimo": 5,
   "preco": 1599.0,
   "dataCadastro": "2026-06-02"
  },
  {
   "id": 7,
   "nome": "SSD 480GB SATA",
   "sku": "ARM-001",
   "categoriaId": 3,
   "quantidade": 4,
   "estoqueMinimo": 10,
   "preco": 219.9,
   "dataCadastro": "2026-06-01"
  },
  {
   "id": 8,
   "nome": "Pen Drive 64GB",
   "sku": "ARM-002",
   "categoriaId": 3,
   "quantidade": 65,
   "estoqueMinimo": 30,
   "preco": 39.9,
   "dataCadastro": "2026-06-05"
  },
  {
   "id": 9,
   "nome": "Cabo HDMI 2m",
   "sku": "CAB-001",
   "categoriaId": 4,
   "quantidade": 120,
   "estoqueMinimo": 40,
   "preco": 24.9,
   "dataCadastro": "2026-06-01"
  },
  {
   "id": 10,
   "nome": "Cabo de Rede Cat6 5m",
   "sku": "CAB-002",
   "categoriaId": 4,
   "quantidade": 0,
   "estoqueMinimo": 25,
   "preco": 19.9,
   "dataCadastro": "2026-06-05"
  },
  {
   "id": 11,
   "nome": "Notebook Core i5 15,6\"",
   "sku": "COM-001",
   "categoriaId": 5,
   "quantidade": 6,
   "estoqueMinimo": 3,
   "preco": 3499.0,
   "dataCadastro": "2026-06-04"
  },
  {
   "id": 12,
   "nome": "Hub USB-C 7 em 1",
   "sku": "ACE-001",
   "categoriaId": 6,
   "quantidade": 18,
   "estoqueMinimo": 10,
   "preco": 149.9,
   "dataCadastro": "2026-06-01"
  }
 ],
 "movimentacoes": [
  {
   "id": 1,
   "produtoId": 1,
   "tipo": "ENTRADA",
   "quantidade": 108,
   "data": "2026-06-01T10:00",
   "usuarioId": 2,
   "observacao": "Estoque inicial"
  },
  {
   "id": 2,
   "produtoId": 2,
   "tipo": "ENTRADA",
   "quantidade": 58,
   "data": "2026-06-01T10:00",
   "usuarioId": 2,
   "observacao": "Estoque inicial"
  },
  {
   "id": 3,
   "produtoId": 7,
   "tipo": "ENTRADA",
   "quantidade": 20,
   "data": "2026-06-01T10:00",
   "usuarioId": 2,
   "observacao": "Estoque inicial"
  },
  {
   "id": 4,
   "produtoId": 9,
   "tipo": "ENTRADA",
   "quantidade": 196,
   "data": "2026-06-01T10:00",
   "usuarioId": 2,
   "observacao": "Estoque inicial"
  },
  {
   "id": 5,
   "produtoId": 12,
   "tipo": "ENTRADA",
   "quantidade": 54,
   "data": "2026-06-01T10:00",
   "usuarioId": 2,
   "observacao": "Estoque inicial"
  },
  {
   "id": 6,
   "produtoId": 4,
   "tipo": "ENTRADA",
   "quantidade": 17,
   "data": "2026-06-02T10:00",
   "usuarioId": 2,
   "observacao": "Estoque inicial"
  },
  {
   "id": 7,
   "produtoId": 5,
   "tipo": "ENTRADA",
   "quantidade": 24,
   "data": "2026-06-02T10:00",
   "usuarioId": 2,
   "observacao": "Estoque inicial"
  },
  {
   "id": 8,
   "produtoId": 6,
   "tipo": "ENTRADA",
   "quantidade": 19,
   "data": "2026-06-02T10:00",
   "usuarioId": 2,
   "observacao": "Estoque inicial"
  },
  {
   "id": 9,
   "produtoId": 3,
   "tipo": "ENTRADA",
   "quantidade": 18,
   "data": "2026-06-03T10:00",
   "usuarioId": 2,
   "observacao": "Estoque inicial"
  },
  {
   "id": 10,
   "produtoId": 11,
   "tipo": "ENTRADA",
   "quantidade": 16,
   "data": "2026-06-04T10:00",
   "usuarioId": 2,
   "observacao": "Estoque inicial"
  },
  {
   "id": 11,
   "produtoId": 8,
   "tipo": "ENTRADA",
   "quantidade": 71,
   "data": "2026-06-05T10:00",
   "usuarioId": 2,
   "observacao": "Estoque inicial"
  },
  {
   "id": 12,
   "produtoId": 10,
   "tipo": "ENTRADA",
   "quantidade": 50,
   "data": "2026-06-05T10:00",
   "usuarioId": 2,
   "observacao": "Estoque inicial"
  },
  {
   "id": 13,
   "produtoId": 11,
   "tipo": "SAIDA",
   "quantidade": 1,
   "data": "2026-06-06T15:45",
   "usuarioId": 2,
   "observacao": "Transferência para loja"
  },
  {
   "id": 14,
   "produtoId": 9,
   "tipo": "SAIDA",
   "quantidade": 49,
   "data": "2026-06-06T16:50",
   "usuarioId": 3,
   "observacao": "Venda balcão"
  },
  {
   "id": 15,
   "produtoId": 6,
   "tipo": "SAIDA",
   "quantidade": 1,
   "data": "2026-06-07T17:40",
   "usuarioId": 3,
   "observacao": "Venda"
  },
  {
   "id": 16,
   "produtoId": 8,
   "tipo": "SAIDA",
   "quantidade": 13,
   "data": "2026-06-08T09:00",
   "usuarioId": 3,
   "observacao": "Venda balcão"
  },
  {
   "id": 17,
   "produtoId": 1,
   "tipo": "SAIDA",
   "quantidade": 13,
   "data": "2026-06-08T14:15",
   "usuarioId": 3,
   "observacao": "Transferência para loja"
  },
  {
   "id": 18,
   "produtoId": 10,
   "tipo": "SAIDA",
   "quantidade": 4,
   "data": "2026-06-08T14:15",
   "usuarioId": 3,
   "observacao": "Venda balcão"
  },
  {
   "id": 19,
   "produtoId": 4,
   "tipo": "SAIDA",
   "quantidade": 4,
   "data": "2026-06-09T16:20",
   "usuarioId": 3,
   "observacao": "Venda balcão"
  },
  {
   "id": 20,
   "produtoId": 12,
   "tipo": "SAIDA",
   "quantidade": 3,
   "data": "2026-06-10T08:40",
   "usuarioId": 3,
   "observacao": "Pedido de cliente"
  },
  {
   "id": 21,
   "produtoId": 2,
   "tipo": "SAIDA",
   "quantidade": 3,
   "data": "2026-06-10T15:15",
   "usuarioId": 3,
   "observacao": "Venda"
  },
  {
   "id": 22,
   "produtoId": 7,
   "tipo": "SAIDA",
   "quantidade": 5,
   "data": "2026-06-11T10:20",
   "usuarioId": 3,
   "observacao": "Venda"
  },
  {
   "id": 23,
   "produtoId": 12,
   "tipo": "SAIDA",
   "quantidade": 5,
   "data": "2026-06-11T14:20",
   "usuarioId": 2,
   "observacao": "Venda balcão"
  },
  {
   "id": 24,
   "produtoId": 1,
   "tipo": "SAIDA",
   "quantidade": 15,
   "data": "2026-06-12T17:45",
   "usuarioId": 3,
   "observacao": "Venda balcão"
  },
  {
   "id": 25,
   "produtoId": 10,
   "tipo": "SAIDA",
   "quantidade": 4,
   "data": "2026-06-13T11:10",
   "usuarioId": 3,
   "observacao": "Pedido de cliente"
  },
  {
   "id": 26,
   "produtoId": 2,
   "tipo": "SAIDA",
   "quantidade": 5,
   "data": "2026-06-13T14:00",
   "usuarioId": 2,
   "observacao": "Venda balcão"
  },
  {
   "id": 27,
   "produtoId": 3,
   "tipo": "SAIDA",
   "quantidade": 6,
   "data": "2026-06-13T15:50",
   "usuarioId": 3,
   "observacao": "Transferência para loja"
  },
  {
   "id": 28,
   "produtoId": 6,
   "tipo": "SAIDA",
   "quantidade": 2,
   "data": "2026-06-13T16:30",
   "usuarioId": 3,
   "observacao": "Venda balcão"
  },
  {
   "id": 29,
   "produtoId": 11,
   "tipo": "SAIDA",
   "quantidade": 2,
   "data": "2026-06-14T12:15",
   "usuarioId": 3,
   "observacao": "Venda"
  },
  {
   "id": 30,
   "produtoId": 8,
   "tipo": "SAIDA",
   "quantidade": 14,
   "data": "2026-06-16T17:10",
   "usuarioId": 3,
   "observacao": "Pedido de cliente"
  },
  {
   "id": 31,
   "produtoId": 3,
   "tipo": "SAIDA",
   "quantidade": 3,
   "data": "2026-06-17T13:10",
   "usuarioId": 2,
   "observacao": "Transferência para loja"
  },
  {
   "id": 32,
   "produtoId": 12,
   "tipo": "SAIDA",
   "quantidade": 4,
   "data": "2026-06-18T08:45",
   "usuarioId": 2,
   "observacao": "Transferência para loja"
  },
  {
   "id": 33,
   "produtoId": 5,
   "tipo": "SAIDA",
   "quantidade": 4,
   "data": "2026-06-18T17:30",
   "usuarioId": 2,
   "observacao": "Pedido de cliente"
  },
  {
   "id": 34,
   "produtoId": 2,
   "tipo": "SAIDA",
   "quantidade": 3,
   "data": "2026-06-19T08:45",
   "usuarioId": 3,
   "observacao": "Venda"
  },
  {
   "id": 35,
   "produtoId": 5,
   "tipo": "SAIDA",
   "quantidade": 3,
   "data": "2026-06-19T10:50",
   "usuarioId": 3,
   "observacao": "Venda"
  },
  {
   "id": 36,
   "produtoId": 11,
   "tipo": "SAIDA",
   "quantidade": 1,
   "data": "2026-06-19T12:45",
   "usuarioId": 3,
   "observacao": "Venda"
  },
  {
   "id": 37,
   "produtoId": 6,
   "tipo": "SAIDA",
   "quantidade": 2,
   "data": "2026-06-20T14:00",
   "usuarioId": 2,
   "observacao": "Pedido de cliente"
  },
  {
   "id": 38,
   "produtoId": 8,
   "tipo": "SAIDA",
   "quantidade": 12,
   "data": "2026-06-20T16:40",
   "usuarioId": 2,
   "observacao": "Pedido de cliente"
  },
  {
   "id": 39,
   "produtoId": 9,
   "tipo": "SAIDA",
   "quantidade": 35,
   "data": "2026-06-21T11:20",
   "usuarioId": 3,
   "observacao": "Pedido de cliente"
  },
  {
   "id": 40,
   "produtoId": 3,
   "tipo": "ENTRADA",
   "quantidade": 35,
   "data": "2026-06-21T14:10",
   "usuarioId": 2,
   "observacao": "Pedido de compra"
  },
  {
   "id": 41,
   "produtoId": 4,
   "tipo": "SAIDA",
   "quantidade": 3,
   "data": "2026-06-23T08:15",
   "usuarioId": 3,
   "observacao": "Pedido de cliente"
  },
  {
   "id": 42,
   "produtoId": 3,
   "tipo": "SAIDA",
   "quantidade": 3,
   "data": "2026-06-23T12:40",
   "usuarioId": 3,
   "observacao": "Venda"
  },
  {
   "id": 43,
   "produtoId": 5,
   "tipo": "SAIDA",
   "quantidade": 3,
   "data": "2026-06-23T13:40",
   "usuarioId": 3,
   "observacao": "Venda balcão"
  },
  {
   "id": 44,
   "produtoId": 10,
   "tipo": "SAIDA",
   "quantidade": 6,
   "data": "2026-06-23T17:15",
   "usuarioId": 2,
   "observacao": "Transferência para loja"
  },
  {
   "id": 45,
   "produtoId": 2,
   "tipo": "SAIDA",
   "quantidade": 4,
   "data": "2026-06-25T10:15",
   "usuarioId": 3,
   "observacao": "Pedido de cliente"
  },
  {
   "id": 46,
   "produtoId": 4,
   "tipo": "SAIDA",
   "quantidade": 2,
   "data": "2026-06-25T11:00",
   "usuarioId": 2,
   "observacao": "Venda balcão"
  },
  {
   "id": 47,
   "produtoId": 10,
   "tipo": "SAIDA",
   "quantidade": 4,
   "data": "2026-06-25T13:10",
   "usuarioId": 2,
   "observacao": "Venda"
  },
  {
   "id": 48,
   "produtoId": 7,
   "tipo": "SAIDA",
   "quantidade": 4,
   "data": "2026-06-25T16:00",
   "usuarioId": 3,
   "observacao": "Transferência para loja"
  },
  {
   "id": 49,
   "produtoId": 8,
   "tipo": "SAIDA",
   "quantidade": 9,
   "data": "2026-06-28T10:00",
   "usuarioId": 3,
   "observacao": "Venda balcão"
  },
  {
   "id": 50,
   "produtoId": 4,
   "tipo": "ENTRADA",
   "quantidade": 26,
   "data": "2026-06-29T11:00",
   "usuarioId": 3,
   "observacao": "Compra fornecedor"
  },
  {
   "id": 51,
   "produtoId": 8,
   "tipo": "ENTRADA",
   "quantidade": 104,
   "data": "2026-06-30T12:00",
   "usuarioId": 3,
   "observacao": "Compra fornecedor"
  },
  {
   "id": 52,
   "produtoId": 1,
   "tipo": "SAIDA",
   "quantidade": 7,
   "data": "2026-07-01T15:20",
   "usuarioId": 3,
   "observacao": "Venda balcão"
  },
  {
   "id": 53,
   "produtoId": 6,
   "tipo": "SAIDA",
   "quantidade": 3,
   "data": "2026-07-02T08:00",
   "usuarioId": 3,
   "observacao": "Pedido de cliente"
  },
  {
   "id": 54,
   "produtoId": 1,
   "tipo": "SAIDA",
   "quantidade": 4,
   "data": "2026-07-02T09:45",
   "usuarioId": 3,
   "observacao": "Venda balcão"
  },
  {
   "id": 55,
   "produtoId": 9,
   "tipo": "SAIDA",
   "quantidade": 26,
   "data": "2026-07-02T09:50",
   "usuarioId": 2,
   "observacao": "Venda balcão"
  },
  {
   "id": 56,
   "produtoId": 7,
   "tipo": "SAIDA",
   "quantidade": 1,
   "data": "2026-07-02T11:20",
   "usuarioId": 3,
   "observacao": "Venda"
  },
  {
   "id": 57,
   "produtoId": 3,
   "tipo": "SAIDA",
   "quantidade": 3,
   "data": "2026-07-02T16:00",
   "usuarioId": 3,
   "observacao": "Venda balcão"
  },
  {
   "id": 58,
   "produtoId": 11,
   "tipo": "SAIDA",
   "quantidade": 2,
   "data": "2026-07-03T13:50",
   "usuarioId": 2,
   "observacao": "Venda"
  },
  {
   "id": 59,
   "produtoId": 4,
   "tipo": "SAIDA",
   "quantidade": 5,
   "data": "2026-07-03T14:30",
   "usuarioId": 3,
   "observacao": "Venda"
  },
  {
   "id": 60,
   "produtoId": 7,
   "tipo": "ENTRADA",
   "quantidade": 28,
   "data": "2026-07-04T13:20",
   "usuarioId": 2,
   "observacao": "Pedido de compra"
  },
  {
   "id": 61,
   "produtoId": 9,
   "tipo": "SAIDA",
   "quantidade": 35,
   "data": "2026-07-07T09:40",
   "usuarioId": 2,
   "observacao": "Transferência para loja"
  },
  {
   "id": 62,
   "produtoId": 11,
   "tipo": "SAIDA",
   "quantidade": 1,
   "data": "2026-07-07T10:00",
   "usuarioId": 3,
   "observacao": "Pedido de cliente"
  },
  {
   "id": 63,
   "produtoId": 3,
   "tipo": "SAIDA",
   "quantidade": 3,
   "data": "2026-07-08T08:20",
   "usuarioId": 2,
   "observacao": "Transferência para loja"
  },
  {
   "id": 64,
   "produtoId": 6,
   "tipo": "SAIDA",
   "quantidade": 3,
   "data": "2026-07-09T09:10",
   "usuarioId": 3,
   "observacao": "Transferência para loja"
  },
  {
   "id": 65,
   "produtoId": 10,
   "tipo": "SAIDA",
   "quantidade": 5,
   "data": "2026-07-10T10:15",
   "usuarioId": 3,
   "observacao": "Venda balcão"
  },
  {
   "id": 66,
   "produtoId": 7,
   "tipo": "SAIDA",
   "quantidade": 1,
   "data": "2026-07-10T12:45",
   "usuarioId": 2,
   "observacao": "Pedido de cliente"
  },
  {
   "id": 67,
   "produtoId": 8,
   "tipo": "SAIDA",
   "quantidade": 15,
   "data": "2026-07-12T09:15",
   "usuarioId": 3,
   "observacao": "Venda balcão"
  },
  {
   "id": 68,
   "produtoId": 8,
   "tipo": "SAIDA",
   "quantidade": 20,
   "data": "2026-07-13T11:10",
   "usuarioId": 2,
   "observacao": "Transferência para loja"
  },
  {
   "id": 69,
   "produtoId": 11,
   "tipo": "SAIDA",
   "quantidade": 1,
   "data": "2026-07-14T10:10",
   "usuarioId": 2,
   "observacao": "Pedido de cliente"
  },
  {
   "id": 70,
   "produtoId": 12,
   "tipo": "SAIDA",
   "quantidade": 9,
   "data": "2026-07-16T14:50",
   "usuarioId": 3,
   "observacao": "Pedido de cliente"
  },
  {
   "id": 71,
   "produtoId": 10,
   "tipo": "SAIDA",
   "quantidade": 6,
   "data": "2026-07-17T08:20",
   "usuarioId": 2,
   "observacao": "Transferência para loja"
  },
  {
   "id": 72,
   "produtoId": 10,
   "tipo": "SAIDA",
   "quantidade": 6,
   "data": "2026-07-18T08:10",
   "usuarioId": 3,
   "observacao": "Venda"
  },
  {
   "id": 73,
   "produtoId": 3,
   "tipo": "SAIDA",
   "quantidade": 2,
   "data": "2026-07-18T14:15",
   "usuarioId": 3,
   "observacao": "Pedido de cliente"
  },
  {
   "id": 74,
   "produtoId": 10,
   "tipo": "ENTRADA",
   "quantidade": 68,
   "data": "2026-07-19T10:20",
   "usuarioId": 3,
   "observacao": "Compra fornecedor"
  },
  {
   "id": 75,
   "produtoId": 5,
   "tipo": "SAIDA",
   "quantidade": 6,
   "data": "2026-07-19T12:00",
   "usuarioId": 3,
   "observacao": "Pedido de cliente"
  },
  {
   "id": 76,
   "produtoId": 7,
   "tipo": "SAIDA",
   "quantidade": 2,
   "data": "2026-07-20T08:40",
   "usuarioId": 3,
   "observacao": "Pedido de cliente"
  },
  {
   "id": 77,
   "produtoId": 12,
   "tipo": "SAIDA",
   "quantidade": 8,
   "data": "2026-07-20T11:45",
   "usuarioId": 3,
   "observacao": "Venda balcão"
  },
  {
   "id": 78,
   "produtoId": 2,
   "tipo": "SAIDA",
   "quantidade": 8,
   "data": "2026-07-21T12:10",
   "usuarioId": 3,
   "observacao": "Transferência para loja"
  },
  {
   "id": 79,
   "produtoId": 3,
   "tipo": "SAIDA",
   "quantidade": 3,
   "data": "2026-07-22T11:20",
   "usuarioId": 2,
   "observacao": "Pedido de cliente"
  },
  {
   "id": 80,
   "produtoId": 5,
   "tipo": "SAIDA",
   "quantidade": 4,
   "data": "2026-07-22T12:20",
   "usuarioId": 3,
   "observacao": "Venda"
  },
  {
   "id": 81,
   "produtoId": 1,
   "tipo": "SAIDA",
   "quantidade": 4,
   "data": "2026-07-23T12:45",
   "usuarioId": 2,
   "observacao": "Venda"
  },
  {
   "id": 82,
   "produtoId": 7,
   "tipo": "SAIDA",
   "quantidade": 1,
   "data": "2026-07-24T08:00",
   "usuarioId": 3,
   "observacao": "Transferência para loja"
  },
  {
   "id": 83,
   "produtoId": 1,
   "tipo": "SAIDA",
   "quantidade": 6,
   "data": "2026-07-24T14:10",
   "usuarioId": 2,
   "observacao": "Pedido de cliente"
  },
  {
   "id": 84,
   "produtoId": 10,
   "tipo": "SAIDA",
   "quantidade": 5,
   "data": "2026-07-24T17:00",
   "usuarioId": 3,
   "observacao": "Pedido de cliente"
  },
  {
   "id": 85,
   "produtoId": 2,
   "tipo": "SAIDA",
   "quantidade": 6,
   "data": "2026-07-25T09:10",
   "usuarioId": 3,
   "observacao": "Transferência para loja"
  },
  {
   "id": 86,
   "produtoId": 5,
   "tipo": "ENTRADA",
   "quantidade": 19,
   "data": "2026-07-25T14:20",
   "usuarioId": 3,
   "observacao": "Compra fornecedor"
  },
  {
   "id": 87,
   "produtoId": 2,
   "tipo": "SAIDA",
   "quantidade": 7,
   "data": "2026-07-26T09:45",
   "usuarioId": 3,
   "observacao": "Pedido de cliente"
  },
  {
   "id": 88,
   "produtoId": 4,
   "tipo": "SAIDA",
   "quantidade": 3,
   "data": "2026-07-27T09:50",
   "usuarioId": 3,
   "observacao": "Venda"
  },
  {
   "id": 89,
   "produtoId": 4,
   "tipo": "SAIDA",
   "quantidade": 4,
   "data": "2026-08-01T14:30",
   "usuarioId": 3,
   "observacao": "Transferência para loja"
  },
  {
   "id": 90,
   "produtoId": 1,
   "tipo": "SAIDA",
   "quantidade": 6,
   "data": "2026-08-02T09:20",
   "usuarioId": 3,
   "observacao": "Venda"
  },
  {
   "id": 91,
   "produtoId": 2,
   "tipo": "SAIDA",
   "quantidade": 6,
   "data": "2026-08-03T09:15",
   "usuarioId": 3,
   "observacao": "Venda"
  },
  {
   "id": 92,
   "produtoId": 10,
   "tipo": "SAIDA",
   "quantidade": 7,
   "data": "2026-08-03T12:30",
   "usuarioId": 3,
   "observacao": "Venda balcão"
  },
  {
   "id": 93,
   "produtoId": 2,
   "tipo": "SAIDA",
   "quantidade": 3,
   "data": "2026-08-05T08:50",
   "usuarioId": 3,
   "observacao": "Pedido de cliente"
  },
  {
   "id": 94,
   "produtoId": 2,
   "tipo": "ENTRADA",
   "quantidade": 57,
   "data": "2026-08-05T09:15",
   "usuarioId": 2,
   "observacao": "Reposição de estoque"
  },
  {
   "id": 95,
   "produtoId": 9,
   "tipo": "SAIDA",
   "quantidade": 45,
   "data": "2026-08-05T13:15",
   "usuarioId": 3,
   "observacao": "Venda balcão"
  },
  {
   "id": 96,
   "produtoId": 1,
   "tipo": "SAIDA",
   "quantidade": 8,
   "data": "2026-08-06T13:20",
   "usuarioId": 2,
   "observacao": "Venda balcão"
  },
  {
   "id": 97,
   "produtoId": 3,
   "tipo": "SAIDA",
   "quantidade": 6,
   "data": "2026-08-07T10:15",
   "usuarioId": 2,
   "observacao": "Pedido de cliente"
  },
  {
   "id": 98,
   "produtoId": 5,
   "tipo": "SAIDA",
   "quantidade": 3,
   "data": "2026-08-07T14:40",
   "usuarioId": 2,
   "observacao": "Venda"
  },
  {
   "id": 99,
   "produtoId": 4,
   "tipo": "SAIDA",
   "quantidade": 2,
   "data": "2026-08-08T10:50",
   "usuarioId": 3,
   "observacao": "Transferência para loja"
  },
  {
   "id": 100,
   "produtoId": 11,
   "tipo": "SAIDA",
   "quantidade": 1,
   "data": "2026-08-08T10:50",
   "usuarioId": 3,
   "observacao": "Venda"
  },
  {
   "id": 101,
   "produtoId": 10,
   "tipo": "SAIDA",
   "quantidade": 11,
   "data": "2026-08-08T11:40",
   "usuarioId": 3,
   "observacao": "Venda balcão"
  },
  {
   "id": 102,
   "produtoId": 11,
   "tipo": "SAIDA",
   "quantidade": 1,
   "data": "2026-08-09T11:30",
   "usuarioId": 3,
   "observacao": "Pedido de cliente"
  },
  {
   "id": 103,
   "produtoId": 9,
   "tipo": "ENTRADA",
   "quantidade": 150,
   "data": "2026-08-09T15:15",
   "usuarioId": 3,
   "observacao": "Reposição de estoque"
  },
  {
   "id": 104,
   "produtoId": 8,
   "tipo": "SAIDA",
   "quantidade": 15,
   "data": "2026-08-10T15:40",
   "usuarioId": 3,
   "observacao": "Transferência para loja"
  },
  {
   "id": 105,
   "produtoId": 8,
   "tipo": "SAIDA",
   "quantidade": 13,
   "data": "2026-08-11T13:45",
   "usuarioId": 2,
   "observacao": "Pedido de cliente"
  },
  {
   "id": 106,
   "produtoId": 1,
   "tipo": "SAIDA",
   "quantidade": 9,
   "data": "2026-08-13T11:00",
   "usuarioId": 3,
   "observacao": "Venda"
  },
  {
   "id": 107,
   "produtoId": 7,
   "tipo": "SAIDA",
   "quantidade": 3,
   "data": "2026-08-13T14:30",
   "usuarioId": 3,
   "observacao": "Venda"
  },
  {
   "id": 108,
   "produtoId": 2,
   "tipo": "SAIDA",
   "quantidade": 5,
   "data": "2026-08-14T08:20",
   "usuarioId": 3,
   "observacao": "Venda balcão"
  },
  {
   "id": 109,
   "produtoId": 6,
   "tipo": "SAIDA",
   "quantidade": 2,
   "data": "2026-08-15T13:40",
   "usuarioId": 2,
   "observacao": "Transferência para loja"
  },
  {
   "id": 110,
   "produtoId": 7,
   "tipo": "SAIDA",
   "quantidade": 4,
   "data": "2026-08-15T14:15",
   "usuarioId": 3,
   "observacao": "Venda balcão"
  },
  {
   "id": 111,
   "produtoId": 8,
   "tipo": "SAIDA",
   "quantidade": 12,
   "data": "2026-08-15T14:40",
   "usuarioId": 2,
   "observacao": "Venda"
  },
  {
   "id": 112,
   "produtoId": 9,
   "tipo": "SAIDA",
   "quantidade": 45,
   "data": "2026-08-17T11:45",
   "usuarioId": 3,
   "observacao": "Venda"
  },
  {
   "id": 113,
   "produtoId": 12,
   "tipo": "SAIDA",
   "quantidade": 4,
   "data": "2026-08-18T09:15",
   "usuarioId": 2,
   "observacao": "Venda"
  },
  {
   "id": 114,
   "produtoId": 4,
   "tipo": "SAIDA",
   "quantidade": 3,
   "data": "2026-08-18T14:50",
   "usuarioId": 2,
   "observacao": "Venda balcão"
  },
  {
   "id": 115,
   "produtoId": 2,
   "tipo": "SAIDA",
   "quantidade": 5,
   "data": "2026-08-20T09:10",
   "usuarioId": 3,
   "observacao": "Venda"
  },
  {
   "id": 116,
   "produtoId": 12,
   "tipo": "SAIDA",
   "quantidade": 6,
   "data": "2026-08-21T12:10",
   "usuarioId": 3,
   "observacao": "Venda"
  },
  {
   "id": 117,
   "produtoId": 8,
   "tipo": "SAIDA",
   "quantidade": 11,
   "data": "2026-08-25T11:50",
   "usuarioId": 3,
   "observacao": "Venda balcão"
  },
  {
   "id": 118,
   "produtoId": 5,
   "tipo": "SAIDA",
   "quantidade": 2,
   "data": "2026-08-25T12:30",
   "usuarioId": 2,
   "observacao": "Transferência para loja"
  },
  {
   "id": 119,
   "produtoId": 3,
   "tipo": "SAIDA",
   "quantidade": 4,
   "data": "2026-08-25T14:20",
   "usuarioId": 3,
   "observacao": "Pedido de cliente"
  },
  {
   "id": 120,
   "produtoId": 6,
   "tipo": "SAIDA",
   "quantidade": 2,
   "data": "2026-08-26T14:15",
   "usuarioId": 3,
   "observacao": "Transferência para loja"
  },
  {
   "id": 121,
   "produtoId": 3,
   "tipo": "SAIDA",
   "quantidade": 5,
   "data": "2026-08-27T13:15",
   "usuarioId": 2,
   "observacao": "Transferência para loja"
  },
  {
   "id": 122,
   "produtoId": 12,
   "tipo": "SAIDA",
   "quantidade": 3,
   "data": "2026-08-27T16:15",
   "usuarioId": 3,
   "observacao": "Pedido de cliente"
  },
  {
   "id": 123,
   "produtoId": 5,
   "tipo": "SAIDA",
   "quantidade": 3,
   "data": "2026-08-28T15:50",
   "usuarioId": 2,
   "observacao": "Pedido de cliente"
  },
  {
   "id": 124,
   "produtoId": 11,
   "tipo": "SAIDA",
   "quantidade": 1,
   "data": "2026-08-28T16:50",
   "usuarioId": 2,
   "observacao": "Transferência para loja"
  },
  {
   "id": 125,
   "produtoId": 6,
   "tipo": "ENTRADA",
   "quantidade": 15,
   "data": "2026-08-29T16:15",
   "usuarioId": 2,
   "observacao": "Pedido de compra"
  },
  {
   "id": 126,
   "produtoId": 2,
   "tipo": "SAIDA",
   "quantidade": 10,
   "data": "2026-09-01T11:50",
   "usuarioId": 3,
   "observacao": "Pedido de cliente"
  },
  {
   "id": 127,
   "produtoId": 3,
   "tipo": "SAIDA",
   "quantidade": 6,
   "data": "2026-09-02T10:30",
   "usuarioId": 3,
   "observacao": "Venda balcão"
  },
  {
   "id": 128,
   "produtoId": 8,
   "tipo": "SAIDA",
   "quantidade": 12,
   "data": "2026-09-02T15:50",
   "usuarioId": 2,
   "observacao": "Transferência para loja"
  },
  {
   "id": 129,
   "produtoId": 10,
   "tipo": "SAIDA",
   "quantidade": 6,
   "data": "2026-09-03T14:00",
   "usuarioId": 3,
   "observacao": "Pedido de cliente"
  },
  {
   "id": 130,
   "produtoId": 5,
   "tipo": "SAIDA",
   "quantidade": 3,
   "data": "2026-09-04T08:40",
   "usuarioId": 3,
   "observacao": "Transferência para loja"
  },
  {
   "id": 131,
   "produtoId": 3,
   "tipo": "ENTRADA",
   "quantidade": 35,
   "data": "2026-09-04T11:30",
   "usuarioId": 3,
   "observacao": "Reposição de estoque"
  },
  {
   "id": 132,
   "produtoId": 3,
   "tipo": "SAIDA",
   "quantidade": 5,
   "data": "2026-09-04T13:45",
   "usuarioId": 3,
   "observacao": "Venda balcão"
  },
  {
   "id": 133,
   "produtoId": 6,
   "tipo": "SAIDA",
   "quantidade": 1,
   "data": "2026-09-04T16:45",
   "usuarioId": 3,
   "observacao": "Venda balcão"
  },
  {
   "id": 134,
   "produtoId": 4,
   "tipo": "SAIDA",
   "quantidade": 4,
   "data": "2026-09-05T10:15",
   "usuarioId": 3,
   "observacao": "Venda"
  },
  {
   "id": 135,
   "produtoId": 8,
   "tipo": "ENTRADA",
   "quantidade": 104,
   "data": "2026-09-05T15:50",
   "usuarioId": 3,
   "observacao": "Pedido de compra"
  },
  {
   "id": 136,
   "produtoId": 1,
   "tipo": "SAIDA",
   "quantidade": 11,
   "data": "2026-09-06T09:40",
   "usuarioId": 2,
   "observacao": "Venda balcão"
  },
  {
   "id": 137,
   "produtoId": 11,
   "tipo": "SAIDA",
   "quantidade": 1,
   "data": "2026-09-06T10:40",
   "usuarioId": 2,
   "observacao": "Venda balcão"
  },
  {
   "id": 138,
   "produtoId": 6,
   "tipo": "SAIDA",
   "quantidade": 1,
   "data": "2026-09-07T13:10",
   "usuarioId": 3,
   "observacao": "Venda"
  },
  {
   "id": 139,
   "produtoId": 3,
   "tipo": "SAIDA",
   "quantidade": 5,
   "data": "2026-09-07T16:50",
   "usuarioId": 3,
   "observacao": "Venda"
  },
  {
   "id": 140,
   "produtoId": 8,
   "tipo": "SAIDA",
   "quantidade": 16,
   "data": "2026-09-08T08:10",
   "usuarioId": 3,
   "observacao": "Venda"
  },
  {
   "id": 141,
   "produtoId": 12,
   "tipo": "SAIDA",
   "quantidade": 9,
   "data": "2026-09-08T10:20",
   "usuarioId": 3,
   "observacao": "Pedido de cliente"
  },
  {
   "id": 142,
   "produtoId": 2,
   "tipo": "SAIDA",
   "quantidade": 9,
   "data": "2026-09-08T15:15",
   "usuarioId": 3,
   "observacao": "Pedido de cliente"
  },
  {
   "id": 143,
   "produtoId": 9,
   "tipo": "SAIDA",
   "quantidade": 30,
   "data": "2026-09-10T11:45",
   "usuarioId": 2,
   "observacao": "Pedido de cliente"
  },
  {
   "id": 144,
   "produtoId": 5,
   "tipo": "SAIDA",
   "quantidade": 2,
   "data": "2026-09-10T13:20",
   "usuarioId": 2,
   "observacao": "Transferência para loja"
  },
  {
   "id": 145,
   "produtoId": 12,
   "tipo": "ENTRADA",
   "quantidade": 33,
   "data": "2026-09-12T12:20",
   "usuarioId": 2,
   "observacao": "Pedido de compra"
  },
  {
   "id": 146,
   "produtoId": 11,
   "tipo": "SAIDA",
   "quantidade": 1,
   "data": "2026-09-12T12:30",
   "usuarioId": 3,
   "observacao": "Venda balcão"
  },
  {
   "id": 147,
   "produtoId": 6,
   "tipo": "SAIDA",
   "quantidade": 1,
   "data": "2026-09-14T08:50",
   "usuarioId": 3,
   "observacao": "Pedido de cliente"
  },
  {
   "id": 148,
   "produtoId": 1,
   "tipo": "SAIDA",
   "quantidade": 5,
   "data": "2026-09-14T09:20",
   "usuarioId": 2,
   "observacao": "Pedido de cliente"
  },
  {
   "id": 149,
   "produtoId": 9,
   "tipo": "SAIDA",
   "quantidade": 46,
   "data": "2026-09-15T13:00",
   "usuarioId": 3,
   "observacao": "Transferência para loja"
  },
  {
   "id": 150,
   "produtoId": 11,
   "tipo": "ENTRADA",
   "quantidade": 10,
   "data": "2026-09-15T14:30",
   "usuarioId": 2,
   "observacao": "Compra fornecedor"
  },
  {
   "id": 151,
   "produtoId": 4,
   "tipo": "SAIDA",
   "quantidade": 5,
   "data": "2026-09-15T16:40",
   "usuarioId": 2,
   "observacao": "Venda"
  },
  {
   "id": 152,
   "produtoId": 7,
   "tipo": "SAIDA",
   "quantidade": 4,
   "data": "2026-09-16T10:50",
   "usuarioId": 3,
   "observacao": "Venda balcão"
  },
  {
   "id": 153,
   "produtoId": 8,
   "tipo": "SAIDA",
   "quantidade": 15,
   "data": "2026-09-16T15:30",
   "usuarioId": 2,
   "observacao": "Venda"
  },
  {
   "id": 154,
   "produtoId": 7,
   "tipo": "SAIDA",
   "quantidade": 3,
   "data": "2026-09-17T09:40",
   "usuarioId": 2,
   "observacao": "Pedido de cliente"
  },
  {
   "id": 155,
   "produtoId": 9,
   "tipo": "ENTRADA",
   "quantidade": 150,
   "data": "2026-09-19T14:00",
   "usuarioId": 3,
   "observacao": "Reposição de estoque"
  },
  {
   "id": 156,
   "produtoId": 4,
   "tipo": "ENTRADA",
   "quantidade": 26,
   "data": "2026-09-19T17:40",
   "usuarioId": 3,
   "observacao": "Compra fornecedor"
  },
  {
   "id": 157,
   "produtoId": 5,
   "tipo": "SAIDA",
   "quantidade": 2,
   "data": "2026-09-20T10:00",
   "usuarioId": 3,
   "observacao": "Venda"
  },
  {
   "id": 158,
   "produtoId": 10,
   "tipo": "SAIDA",
   "quantidade": 4,
   "data": "2026-09-21T17:20",
   "usuarioId": 3,
   "observacao": "Transferência para loja"
  },
  {
   "id": 159,
   "produtoId": 10,
   "tipo": "SAIDA",
   "quantidade": 8,
   "data": "2026-09-22T08:10",
   "usuarioId": 3,
   "observacao": "Venda"
  },
  {
   "id": 160,
   "produtoId": 12,
   "tipo": "SAIDA",
   "quantidade": 6,
   "data": "2026-09-25T09:40",
   "usuarioId": 3,
   "observacao": "Venda balcão"
  },
  {
   "id": 161,
   "produtoId": 5,
   "tipo": "SAIDA",
   "quantidade": 2,
   "data": "2026-09-27T08:20",
   "usuarioId": 3,
   "observacao": "Venda balcão"
  },
  {
   "id": 162,
   "produtoId": 6,
   "tipo": "SAIDA",
   "quantidade": 1,
   "data": "2026-09-27T10:20",
   "usuarioId": 2,
   "observacao": "Venda"
  },
  {
   "id": 163,
   "produtoId": 1,
   "tipo": "SAIDA",
   "quantidade": 8,
   "data": "2026-09-27T15:00",
   "usuarioId": 2,
   "observacao": "Venda balcão"
  },
  {
   "id": 164,
   "produtoId": 1,
   "tipo": "ENTRADA",
   "quantidade": 55,
   "data": "2026-09-29T15:00",
   "usuarioId": 3,
   "observacao": "Pedido de compra"
  },
  {
   "id": 165,
   "produtoId": 7,
   "tipo": "SAIDA",
   "quantidade": 2,
   "data": "2026-10-01T12:45",
   "usuarioId": 3,
   "observacao": "Venda balcão"
  },
  {
   "id": 166,
   "produtoId": 12,
   "tipo": "SAIDA",
   "quantidade": 3,
   "data": "2026-10-02T11:20",
   "usuarioId": 3,
   "observacao": "Venda balcão"
  },
  {
   "id": 167,
   "produtoId": 6,
   "tipo": "SAIDA",
   "quantidade": 2,
   "data": "2026-10-02T15:10",
   "usuarioId": 2,
   "observacao": "Pedido de cliente"
  },
  {
   "id": 168,
   "produtoId": 8,
   "tipo": "SAIDA",
   "quantidade": 22,
   "data": "2026-10-02T15:45",
   "usuarioId": 3,
   "observacao": "Pedido de cliente"
  },
  {
   "id": 169,
   "produtoId": 5,
   "tipo": "SAIDA",
   "quantidade": 3,
   "data": "2026-10-03T11:40",
   "usuarioId": 3,
   "observacao": "Venda balcão"
  },
  {
   "id": 170,
   "produtoId": 6,
   "tipo": "SAIDA",
   "quantidade": 2,
   "data": "2026-10-03T11:40",
   "usuarioId": 2,
   "observacao": "Transferência para loja"
  },
  {
   "id": 171,
   "produtoId": 11,
   "tipo": "SAIDA",
   "quantidade": 1,
   "data": "2026-10-03T12:15",
   "usuarioId": 2,
   "observacao": "Venda balcão"
  },
  {
   "id": 172,
   "produtoId": 10,
   "tipo": "SAIDA",
   "quantidade": 8,
   "data": "2026-10-04T13:20",
   "usuarioId": 3,
   "observacao": "Venda balcão"
  },
  {
   "id": 173,
   "produtoId": 5,
   "tipo": "ENTRADA",
   "quantidade": 19,
   "data": "2026-10-05T11:40",
   "usuarioId": 2,
   "observacao": "Reposição de estoque"
  },
  {
   "id": 174,
   "produtoId": 8,
   "tipo": "SAIDA",
   "quantidade": 18,
   "data": "2026-10-05T16:30",
   "usuarioId": 3,
   "observacao": "Venda"
  },
  {
   "id": 175,
   "produtoId": 7,
   "tipo": "SAIDA",
   "quantidade": 3,
   "data": "2026-10-06T16:30",
   "usuarioId": 2,
   "observacao": "Venda"
  },
  {
   "id": 176,
   "produtoId": 11,
   "tipo": "SAIDA",
   "quantidade": 1,
   "data": "2026-10-08T15:30",
   "usuarioId": 2,
   "observacao": "Transferência para loja"
  },
  {
   "id": 177,
   "produtoId": 5,
   "tipo": "SAIDA",
   "quantidade": 3,
   "data": "2026-10-08T15:40",
   "usuarioId": 3,
   "observacao": "Transferência para loja"
  },
  {
   "id": 178,
   "produtoId": 1,
   "tipo": "SAIDA",
   "quantidade": 7,
   "data": "2026-10-09T09:00",
   "usuarioId": 3,
   "observacao": "Venda balcão"
  },
  {
   "id": 179,
   "produtoId": 3,
   "tipo": "SAIDA",
   "quantidade": 5,
   "data": "2026-10-11T14:45",
   "usuarioId": 2,
   "observacao": "Transferência para loja"
  },
  {
   "id": 180,
   "produtoId": 2,
   "tipo": "SAIDA",
   "quantidade": 12,
   "data": "2026-10-13T08:45",
   "usuarioId": 2,
   "observacao": "Venda balcão"
  },
  {
   "id": 181,
   "produtoId": 4,
   "tipo": "SAIDA",
   "quantidade": 4,
   "data": "2026-10-13T15:45",
   "usuarioId": 2,
   "observacao": "Venda balcão"
  },
  {
   "id": 182,
   "produtoId": 11,
   "tipo": "SAIDA",
   "quantidade": 1,
   "data": "2026-10-15T13:50",
   "usuarioId": 2,
   "observacao": "Venda"
  },
  {
   "id": 183,
   "produtoId": 4,
   "tipo": "SAIDA",
   "quantidade": 4,
   "data": "2026-10-15T15:45",
   "usuarioId": 3,
   "observacao": "Venda"
  },
  {
   "id": 184,
   "produtoId": 5,
   "tipo": "SAIDA",
   "quantidade": 4,
   "data": "2026-10-15T16:00",
   "usuarioId": 3,
   "observacao": "Transferência para loja"
  },
  {
   "id": 185,
   "produtoId": 6,
   "tipo": "SAIDA",
   "quantidade": 2,
   "data": "2026-10-16T08:45",
   "usuarioId": 3,
   "observacao": "Transferência para loja"
  },
  {
   "id": 186,
   "produtoId": 7,
   "tipo": "SAIDA",
   "quantidade": 3,
   "data": "2026-10-17T12:00",
   "usuarioId": 3,
   "observacao": "Venda balcão"
  },
  {
   "id": 187,
   "produtoId": 10,
   "tipo": "SAIDA",
   "quantidade": 4,
   "data": "2026-10-17T15:50",
   "usuarioId": 2,
   "observacao": "Pedido de cliente"
  },
  {
   "id": 188,
   "produtoId": 2,
   "tipo": "SAIDA",
   "quantidade": 5,
   "data": "2026-10-18T12:40",
   "usuarioId": 3,
   "observacao": "Transferência para loja"
  },
  {
   "id": 189,
   "produtoId": 10,
   "tipo": "SAIDA",
   "quantidade": 4,
   "data": "2026-10-20T09:00",
   "usuarioId": 3,
   "observacao": "Venda balcão"
  },
  {
   "id": 190,
   "produtoId": 1,
   "tipo": "SAIDA",
   "quantidade": 10,
   "data": "2026-10-21T15:20",
   "usuarioId": 3,
   "observacao": "Pedido de cliente"
  },
  {
   "id": 191,
   "produtoId": 4,
   "tipo": "SAIDA",
   "quantidade": 5,
   "data": "2026-10-21T15:45",
   "usuarioId": 2,
   "observacao": "Venda balcão"
  },
  {
   "id": 192,
   "produtoId": 3,
   "tipo": "SAIDA",
   "quantidade": 8,
   "data": "2026-10-21T17:00",
   "usuarioId": 3,
   "observacao": "Venda balcão"
  },
  {
   "id": 193,
   "produtoId": 9,
   "tipo": "SAIDA",
   "quantidade": 25,
   "data": "2026-10-22T16:40",
   "usuarioId": 3,
   "observacao": "Pedido de cliente"
  },
  {
   "id": 194,
   "produtoId": 12,
   "tipo": "SAIDA",
   "quantidade": 3,
   "data": "2026-10-23T09:00",
   "usuarioId": 3,
   "observacao": "Pedido de cliente"
  },
  {
   "id": 195,
   "produtoId": 12,
   "tipo": "SAIDA",
   "quantidade": 6,
   "data": "2026-10-26T16:40",
   "usuarioId": 2,
   "observacao": "Venda"
  },
  {
   "id": 196,
   "produtoId": 9,
   "tipo": "SAIDA",
   "quantidade": 44,
   "data": "2026-10-27T09:00",
   "usuarioId": 2,
   "observacao": "Venda balcão"
  },
  {
   "id": 197,
   "produtoId": 1,
   "tipo": "SAIDA",
   "quantidade": 6,
   "data": "2026-10-27T17:40",
   "usuarioId": 3,
   "observacao": "Pedido de cliente"
  },
  {
   "id": 198,
   "produtoId": 10,
   "tipo": "SAIDA",
   "quantidade": 5,
   "data": "2026-11-03T08:50",
   "usuarioId": 3,
   "observacao": "Venda balcão"
  },
  {
   "id": 199,
   "produtoId": 11,
   "tipo": "SAIDA",
   "quantidade": 2,
   "data": "2026-11-03T09:15",
   "usuarioId": 3,
   "observacao": "Pedido de cliente"
  },
  {
   "id": 200,
   "produtoId": 6,
   "tipo": "SAIDA",
   "quantidade": 1,
   "data": "2026-11-03T09:40",
   "usuarioId": 2,
   "observacao": "Transferência para loja"
  },
  {
   "id": 201,
   "produtoId": 12,
   "tipo": "SAIDA",
   "quantidade": 4,
   "data": "2026-11-03T12:40",
   "usuarioId": 2,
   "observacao": "Transferência para loja"
  },
  {
   "id": 202,
   "produtoId": 5,
   "tipo": "SAIDA",
   "quantidade": 2,
   "data": "2026-11-03T16:20",
   "usuarioId": 3,
   "observacao": "Transferência para loja"
  },
  {
   "id": 203,
   "produtoId": 11,
   "tipo": "SAIDA",
   "quantidade": 1,
   "data": "2026-11-04T08:45",
   "usuarioId": 2,
   "observacao": "Pedido de cliente"
  },
  {
   "id": 204,
   "produtoId": 12,
   "tipo": "SAIDA",
   "quantidade": 4,
   "data": "2026-11-04T12:50",
   "usuarioId": 3,
   "observacao": "Venda balcão"
  },
  {
   "id": 205,
   "produtoId": 4,
   "tipo": "SAIDA",
   "quantidade": 3,
   "data": "2026-11-05T15:00",
   "usuarioId": 2,
   "observacao": "Venda"
  },
  {
   "id": 206,
   "produtoId": 9,
   "tipo": "SAIDA",
   "quantidade": 28,
   "data": "2026-11-07T12:10",
   "usuarioId": 2,
   "observacao": "Pedido de cliente"
  },
  {
   "id": 207,
   "produtoId": 4,
   "tipo": "SAIDA",
   "quantidade": 3,
   "data": "2026-11-08T09:10",
   "usuarioId": 3,
   "observacao": "Venda"
  },
  {
   "id": 208,
   "produtoId": 6,
   "tipo": "SAIDA",
   "quantidade": 1,
   "data": "2026-11-08T12:50",
   "usuarioId": 2,
   "observacao": "Venda balcão"
  },
  {
   "id": 209,
   "produtoId": 5,
   "tipo": "SAIDA",
   "quantidade": 2,
   "data": "2026-11-08T17:45",
   "usuarioId": 3,
   "observacao": "Venda balcão"
  },
  {
   "id": 210,
   "produtoId": 1,
   "tipo": "SAIDA",
   "quantidade": 16,
   "data": "2026-11-09T13:50",
   "usuarioId": 2,
   "observacao": "Transferência para loja"
  },
  {
   "id": 211,
   "produtoId": 8,
   "tipo": "ENTRADA",
   "quantidade": 44,
   "data": "2026-11-10T09:30",
   "usuarioId": 3,
   "observacao": "Pedido de compra"
  },
  {
   "id": 212,
   "produtoId": 9,
   "tipo": "SAIDA",
   "quantidade": 19,
   "data": "2026-11-10T14:00",
   "usuarioId": 2,
   "observacao": "Transferência para loja"
  },
  {
   "id": 213,
   "produtoId": 8,
   "tipo": "SAIDA",
   "quantidade": 17,
   "data": "2026-11-11T09:00",
   "usuarioId": 3,
   "observacao": "Pedido de cliente"
  },
  {
   "id": 214,
   "produtoId": 7,
   "tipo": "SAIDA",
   "quantidade": 4,
   "data": "2026-11-11T13:00",
   "usuarioId": 2,
   "observacao": "Venda"
  },
  {
   "id": 215,
   "produtoId": 1,
   "tipo": "ENTRADA",
   "quantidade": 25,
   "data": "2026-11-12T09:30",
   "usuarioId": 3,
   "observacao": "Pedido de compra"
  },
  {
   "id": 216,
   "produtoId": 3,
   "tipo": "ENTRADA",
   "quantidade": 15,
   "data": "2026-11-12T09:30",
   "usuarioId": 3,
   "observacao": "Pedido de compra"
  },
  {
   "id": 217,
   "produtoId": 5,
   "tipo": "ENTRADA",
   "quantidade": 9,
   "data": "2026-11-12T09:30",
   "usuarioId": 2,
   "observacao": "Pedido de compra"
  },
  {
   "id": 218,
   "produtoId": 9,
   "tipo": "ENTRADA",
   "quantidade": 70,
   "data": "2026-11-12T09:30",
   "usuarioId": 2,
   "observacao": "Pedido de compra"
  },
  {
   "id": 219,
   "produtoId": 5,
   "tipo": "SAIDA",
   "quantidade": 2,
   "data": "2026-11-12T13:00",
   "usuarioId": 2,
   "observacao": "Transferência para loja"
  },
  {
   "id": 220,
   "produtoId": 3,
   "tipo": "SAIDA",
   "quantidade": 4,
   "data": "2026-11-12T14:15",
   "usuarioId": 3,
   "observacao": "Pedido de cliente"
  },
  {
   "id": 221,
   "produtoId": 2,
   "tipo": "SAIDA",
   "quantidade": 7,
   "data": "2026-11-13T08:10",
   "usuarioId": 3,
   "observacao": "Pedido de cliente"
  },
  {
   "id": 222,
   "produtoId": 12,
   "tipo": "ENTRADA",
   "quantidade": 13,
   "data": "2026-11-13T09:30",
   "usuarioId": 3,
   "observacao": "Pedido de compra"
  },
  {
   "id": 223,
   "produtoId": 3,
   "tipo": "SAIDA",
   "quantidade": 2,
   "data": "2026-11-14T17:40",
   "usuarioId": 3,
   "observacao": "Pedido de cliente"
  },
  {
   "id": 224,
   "produtoId": 5,
   "tipo": "SAIDA",
   "quantidade": 3,
   "data": "2026-11-15T09:40",
   "usuarioId": 2,
   "observacao": "Venda"
  },
  {
   "id": 225,
   "produtoId": 1,
   "tipo": "SAIDA",
   "quantidade": 11,
   "data": "2026-11-15T16:40",
   "usuarioId": 3,
   "observacao": "Venda balcão"
  },
  {
   "id": 226,
   "produtoId": 10,
   "tipo": "SAIDA",
   "quantidade": 3,
   "data": "2026-11-17T11:20",
   "usuarioId": 2,
   "observacao": "Pedido de cliente"
  },
  {
   "id": 227,
   "produtoId": 9,
   "tipo": "SAIDA",
   "quantidade": 19,
   "data": "2026-11-18T13:50",
   "usuarioId": 3,
   "observacao": "Venda balcão"
  },
  {
   "id": 228,
   "produtoId": 2,
   "tipo": "SAIDA",
   "quantidade": 9,
   "data": "2026-11-18T14:10",
   "usuarioId": 2,
   "observacao": "Transferência para loja"
  },
  {
   "id": 229,
   "produtoId": 6,
   "tipo": "SAIDA",
   "quantidade": 1,
   "data": "2026-11-19T10:10",
   "usuarioId": 3,
   "observacao": "Venda"
  },
  {
   "id": 230,
   "produtoId": 12,
   "tipo": "SAIDA",
   "quantidade": 5,
   "data": "2026-11-19T11:15",
   "usuarioId": 3,
   "observacao": "Pedido de cliente"
  },
  {
   "id": 231,
   "produtoId": 6,
   "tipo": "SAIDA",
   "quantidade": 1,
   "data": "2026-11-20T09:30",
   "usuarioId": 2,
   "observacao": "Venda"
  },
  {
   "id": 232,
   "produtoId": 10,
   "tipo": "SAIDA",
   "quantidade": 5,
   "data": "2026-11-20T13:20",
   "usuarioId": 3,
   "observacao": "Pedido de cliente"
  },
  {
   "id": 233,
   "produtoId": 7,
   "tipo": "SAIDA",
   "quantidade": 4,
   "data": "2026-11-20T14:40",
   "usuarioId": 3,
   "observacao": "Transferência para loja"
  },
  {
   "id": 234,
   "produtoId": 3,
   "tipo": "SAIDA",
   "quantidade": 2,
   "data": "2026-11-21T13:00",
   "usuarioId": 3,
   "observacao": "Transferência para loja"
  },
  {
   "id": 235,
   "produtoId": 3,
   "tipo": "SAIDA",
   "quantidade": 5,
   "data": "2026-11-22T09:15",
   "usuarioId": 3,
   "observacao": "Venda balcão"
  },
  {
   "id": 236,
   "produtoId": 11,
   "tipo": "SAIDA",
   "quantidade": 1,
   "data": "2026-11-23T11:20",
   "usuarioId": 3,
   "observacao": "Venda balcão"
  },
  {
   "id": 237,
   "produtoId": 4,
   "tipo": "SAIDA",
   "quantidade": 3,
   "data": "2026-11-24T16:50",
   "usuarioId": 2,
   "observacao": "Pedido de cliente"
  },
  {
   "id": 238,
   "produtoId": 10,
   "tipo": "SAIDA",
   "quantidade": 13,
   "data": "2026-11-25T11:00",
   "usuarioId": 3,
   "observacao": "Venda balcão"
  },
  {
   "id": 239,
   "produtoId": 8,
   "tipo": "SAIDA",
   "quantidade": 24,
   "data": "2026-11-25T16:15",
   "usuarioId": 3,
   "observacao": "Venda"
  }
 ]
};
