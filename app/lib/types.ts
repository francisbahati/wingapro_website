// app/lib/types.ts — shapes returned by the WingaPro API.

export interface Package {
  id: number;
  name: string;
  network: string;
  dataSize?: string;
  validity?: string;
  price: number | string;
  description?: string | null;
  createdAt?: string;
}

export interface Purchase {
  id: number;
  amount: number | string;
  orderStatus: string;
  recipientName: string;
  recipientPhone: string;
  network: string;
  createdAt: string;
  updatedAt?: string;
  packageId?: number;
  paymentMethod?: string | null;
  paymentReference?: string | null;
  payerPhone?: string | null;
  escrowStatus?: string | null;
  assignedAt?: string | null;
  deliveredAt?: string | null;
  rating?: number | null;
  cancelReason?: string | null;
  cancelledAt?: string | null;
  refundStatus?: string | null;
  refundMethod?: string | null;
  Package?: { name?: string } | null;
  assignedSeller?: { username?: string } | null;
}

export interface Promotion {
  id: number;
  title: string;
  description?: string;
  discount?: number | string;
  validUntil?: string | null;
  Package?: Package | null;
}

export interface Banner {
  id: number;
  title?: string;
  imageUrl: string;
  link?: string | null;
}

export interface Announcement {
  id: number;
  title: string;
  message: string;
  priority?: string;
  createdAt: string;
}

export interface Ticket {
  id: number;
  subject: string;
  message: string;
  status: 'open' | 'in_progress' | 'closed' | string;
  adminReply?: string | null;
  dispute?: boolean;
  createdAt: string;
  updatedAt?: string;
}

export interface AppNotification {
  id: number;
  type?: string;
  title: string;
  message: string;
  isRead: boolean;
  relatedOrderId?: number | null;
  createdAt: string;
}

export interface WalletTx {
  type: 'credit' | 'debit';
  description: string;
  amount: number;
  date: string;
  status?: string;
  paymentMethod?: string;
}

export interface Withdrawal {
  id: number;
  amount: number | string;
  phone: string;
  status: string;
  rejectionReason?: string | null;
  createdAt?: string;
  requestedAt?: string;
}
