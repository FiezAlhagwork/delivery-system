import type { components, paths } from './schema';

/** Short aliases over the generated schema. Never write API types by hand. */
type Schemas = components['schemas'];

export type Me = Schemas['Me'];
export type Role = Schemas['Role'];
export type Permission = Schemas['Permission'];
export type ErrorCode = Schemas['ErrorCode'];
export type Money = Schemas['Money'];
export type OrderStatus = Schemas['OrderStatus'];

export type PaginationMeta = Schemas['PaginationMeta'];
export type Paginated<T> = { data: T[]; meta: PaginationMeta };

// Customers
export type Customer = Schemas['Customer'];
export type CustomerDetail = Schemas['CustomerDetail'];
export type CustomerInput = Schemas['CustomerInput'];
export type Address = Schemas['Address'];
export type AddressInput = Schemas['AddressInput'];

// Captains. `balance` is sent to managers only, so it stays optional.
export type CaptainStatus = Schemas['CaptainStatus'];
export type CaptainWithStatus = Schemas['CaptainWithStatus'];
export type CaptainDetail = Schemas['CaptainDetail'];
export type CaptainInput = Schemas['CaptainInput'];
export type Absence = Schemas['Absence'];
export type OrderListItem = Schemas['OrderListItem'];

// Users
export type UserRef = Schemas['UserRef'];
export type User = Schemas['User'];
export type UserInput = Schemas['UserInput'];
export type UserUpdateInput = Schemas['UserUpdateInput'];

// Settings
export type Settings = Schemas['Settings'];
export type SettingsInput = Schemas['SettingsInput'];
export type PublicSettings = Schemas['PublicSettings'];
export type OfficeShareMode = Schemas['OfficeShareMode'];
export type DiscountMode = Schemas['DiscountMode'];
export type CancelReason = Schemas['CancelReason'];
export type CancelReasonInput = Schemas['CancelReasonInput'];
export type AreaRef = Schemas['AreaRef'];
export type Area = Schemas['Area'];
export type AreaInput = Schemas['AreaInput'];

// Activity log
export type ActivityLog = Schemas['ActivityLog'];
export type EntityType = Schemas['EntityType'];
export type ActivityEvent = Schemas['ActivityEvent'];

// Orders. `office_share` is sent to managers only, so it stays optional.
export type DeliveryMethod = Schemas['DeliveryMethod'];
export type PrintType = Schemas['PrintType'];
export type OrderAlerts = Schemas['OrderAlerts'];
export type OrderActions = Schemas['OrderActions'];
export type StatusHistoryItem = Schemas['StatusHistoryItem'];
export type InvoicePrint = Schemas['InvoicePrint'];
export type Invoice = Schemas['Invoice'];
export type OrderDetail = Schemas['OrderDetail'];
export type OrderCreateInput = Schemas['OrderCreateInput'];
export type OrderUpdateInput = Schemas['OrderUpdateInput'];
export type AssignInput = Schemas['AssignInput'];

// Accounting (admin only)
export type CaptainAccountSummary = Schemas['CaptainAccountSummary'];
export type CaptainAccountDetail = Schemas['CaptainAccountDetail'];
export type Payment = Schemas['Payment'];

// Stats (admin only)
export type Stats = Schemas['Stats'];
export type StatsOrders = Schemas['StatsOrders'];

// Dashboard
export type Dashboard = Schemas['Dashboard'];

// Real-time payloads (x-realtime in openapi.yaml)
export type RealtimeOrderQueued = Schemas['RealtimeOrderQueued'];
export type RealtimeOrderUpdated = Schemas['RealtimeOrderUpdated'];
export type RealtimeUserDeactivated = Schemas['RealtimeUserDeactivated'];

// Quick search
type SearchResponse = paths['/search']['get']['responses'][200]['content']['application/json'];
export type SearchResult = SearchResponse['data'];

// Reports (admin only). Totals come from the server, never summed here.
type ReportData<P extends keyof paths> = paths[P] extends {
  get: { responses: { 200: { content: { 'application/json': { data: infer D } } } } };
}
  ? D
  : never;
export type OrdersReport = ReportData<'/reports/orders'>;
export type CancellationsReport = ReportData<'/reports/cancellations'>;
export type AbsencesReport = ReportData<'/reports/absences'>;
export type PaymentsReport = ReportData<'/reports/payments'>;
