export type FlockType = "broiler" | "layer";
export type FlockStatus = "active" | "closed";

export type Flock = {
  id: string;
  batch_name: string;
  flock_type: FlockType;
  initial_count: number;
  current_count: number;
  arrival_date: string;
  status: FlockStatus;
  feed_bag_kg: number;
  chick_weight_kg: number;
  closed_at: string | null;
  created_at: string;
};

export type DailyLog = {
  flock_id: string;
  log_date: string;
  created_at: string;
  mortality_count: number;
  feed_kg: number | null;
  average_weight_kg: number | null;
};

export type Dispatch = {
  flock_id: string;
  dispatch_time: string;
  birds_loaded: number;
  net_weight_kg: number | null;
};

/**
 * income  = revenue; payment_status "pending" means sold on credit.
 * expense = cost.
 * payment = money received from a buyer against credit, not revenue.
 */
export type TransactionType = "income" | "expense" | "payment";

export type Transaction = {
  id: string;
  type: TransactionType;
  category: string;
  amount: number;
  buyer_name: string | null;
  flock_id: string | null;
  payment_status: "paid" | "pending" | "partial" | null;
  notes: string | null;
  created_at: string;
};
