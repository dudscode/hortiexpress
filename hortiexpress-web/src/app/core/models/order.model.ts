import { UserProfile } from './user-profile.model';

export enum PaymentMethod {
  PIX = 'PIX',
  CARTAO = 'CARTAO',
}

/** Transient payment form output; consumed by CheckoutService and never stored. */
export interface PaymentDetails {
  method: PaymentMethod;
  cardNumber?: string;
  cardHolder?: string;
  cardExpiry?: string;
  cardCvv?: string;
}

/** Immutable line snapshot with prices frozen at confirmation time. */
export interface OrderItem {
  productId: string;
  name: string;
  unit: string;
  unitPrice: number;
  quantity: number;
  lineTotal: number;
}

export interface Order {
  /** `ped-<epoch-millis>`, unique per session. */
  id: string;
  items: OrderItem[];
  total: number;
  deliveryTo: UserProfile;
  createdAt: Date;
}
