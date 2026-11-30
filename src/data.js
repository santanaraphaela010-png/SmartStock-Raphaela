export const initialProducts = [
  { id: 1, name: 'Notebook Lenovo IdeaPad', category: 'Informática', sku: 'INF-001', quantity: 12, minStock: 5, price: 3299.90 },
  { id: 2, name: 'Mouse sem fio Logitech', category: 'Acessórios', sku: 'ACE-002', quantity: 4, minStock: 8, price: 89.90 },
  { id: 3, name: 'Teclado mecânico', category: 'Acessórios', sku: 'ACE-003', quantity: 18, minStock: 6, price: 219.90 },
  { id: 4, name: 'Monitor 24 polegadas', category: 'Informática', sku: 'INF-004', quantity: 7, minStock: 4, price: 899.00 },
  { id: 5, name: 'Cadeira de escritório', category: 'Móveis', sku: 'MOV-005', quantity: 2, minStock: 5, price: 749.00 },
  { id: 6, name: 'Webcam Full HD', category: 'Acessórios', sku: 'ACE-006', quantity: 15, minStock: 5, price: 179.90 }
];

export const initialMovements = [
  { id: 1, productId: 1, productName: 'Notebook Lenovo IdeaPad', type: 'Entrada', quantity: 5, date: new Date(Date.now() - 3600_000 * 2).toISOString(), note: 'Reposição de estoque' },
  { id: 2, productId: 2, productName: 'Mouse sem fio Logitech', type: 'Saída', quantity: 3, date: new Date(Date.now() - 3600_000 * 5).toISOString(), note: 'Pedido #1042' },
  { id: 3, productId: 3, productName: 'Teclado mecânico', type: 'Entrada', quantity: 8, date: new Date(Date.now() - 86400_000).toISOString(), note: 'Compra de fornecedor' }
];

export const money = value => new Intl.NumberFormat('pt-BR', { style: 'currency', currency: 'BRL' }).format(Number(value || 0));
export const dateTime = value => new Intl.DateTimeFormat('pt-BR', { dateStyle: 'short', timeStyle: 'short' }).format(new Date(value));