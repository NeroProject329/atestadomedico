export const BASE_ATTESTADO_PRICE = 29.99;

export function formatCurrency(amount: number) {
  return amount.toLocaleString('pt-BR', { style: 'currency', currency: 'BRL' });
}
