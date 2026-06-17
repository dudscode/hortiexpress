/** Read-only mocked sale row shown in the profile's "Minhas vendas" table. */
export interface SaleRecord {
  id: string;
  productName: string;
  quantity: number;
  unitPrice: number;
  total: number;
  soldAt: Date;
}
