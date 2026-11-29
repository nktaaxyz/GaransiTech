const configuredApiUrl = process.env.NEXT_PUBLIC_API_URL;
const browserApiUrl =
  typeof window !== "undefined"
    ? `http://${window.location.hostname}:8000/api`
    : "http://127.0.0.1:8000/api";

export const API_URL = configuredApiUrl ?? browserApiUrl;
const TOKEN_KEY = "garansitech_token";

export type ApiUser = {
  id: number;
  name: string;
  email: string;
};

export type Claim = {
  id: number;
  claim_code: string;
  serial_number: string | null;
  claim_date: string;
  damage_description?: string;
  client_statement?: string | null;
  note?: string | null;
  forwarded_date?: string | null;
  shipping_carrier?: string | null;
  vendor_reference_number?: string | null;
  received_at?: string | null;
  received_condition?: string | null;
  receipt_note?: string | null;
  resolution_date?: string | null;
  resolution_note?: string | null;
  status_logs?: ClaimStatusLog[];
  status: string;
  customer?: { name: string; phone?: string };
  product?: { name: string };
  vendor?: { name: string };
};

export type ClaimStatusLog = {
  id: number;
  old_status: string | null;
  new_status: string;
  note: string;
  created_at?: string;
  changed_by?: { id: number; name: string } | null;
};

export type ProductUnit = {
  id: number;
  serial_number: string;
  product?: { id: number; name: string; category?: string | null; vendor?: Pick<Vendor, "id" | "name"> };
  customer?: { id: number; name: string };
  warranties?: Warranty[];
};

export type PaidServiceRequest = {
  id: number;
  product_unit: ProductUnit | null;
  customer_name: string | null;
  customer_phone: string | null;
  product_name: string | null;
  serial_number: string | null;
  vendor: Pick<Vendor, "id" | "name"> | null;
  issue_description: string;
  quoted_amount: string | null;
  notes: string | null;
  status: "requested" | "quoted" | "approved" | "in_progress" | "completed" | "cancelled";
  created_at: string;
};

export type Product = {
  id: number;
  name: string;
  category: string | null;
  vendor?: Pick<Vendor, "id" | "name">;
  units_count?: number;
};

export type Vendor = {
  id: number;
  name: string;
  contact_person: string | null;
  phone: string | null;
  email: string | null;
  products_count?: number;
};

export type Customer = {
  id: number;
  name: string;
  phone: string;
  address: string | null;
  product_units_count?: number;
};

export type Warranty = {
  id: number;
  warranty_code: string;
  start_date: string;
  end_date: string;
  notes: string | null;
  status: "active" | "expiring" | "expired";
  product_unit: ProductUnit;
  claims?: Claim[];
};

export type Paginated<T> = {
  data: T[];
  current_page: number;
  last_page: number;
  per_page: number;
  total: number;
};

export type DashboardSummary = {
  user: ApiUser;
  warranties: { active: number; expiring: number; expired: number; total: number };
  claims: { received: number; forwarded_to_vendor: number; processing_by_vendor: number; completed: number; rejected: number; total: number };
  recent_claims: Claim[];
};

export function getToken(): string | null {
  if (typeof window === "undefined") return null;
  return localStorage.getItem(TOKEN_KEY);
}

export function clearToken(): void {
  localStorage.removeItem(TOKEN_KEY);
}

async function request<T>(path: string, options: RequestInit = {}): Promise<T> {
  const token = getToken();
  const headers = new Headers(options.headers);
  headers.set("Accept", "application/json");
  if (token) headers.set("Authorization", `Bearer ${token}`);
  if (options.body && !(options.body instanceof FormData) && !headers.has("Content-Type")) {
    headers.set("Content-Type", "application/json");
  }

  const response = await fetch(`${API_URL}${path}`, { ...options, headers });
  const data = (await response.json().catch(() => ({}))) as {
    message?: string;
    errors?: Record<string, string[]>;
  } & T;

  if (!response.ok) {
    if (response.status === 401) clearToken();
    const validationMessage = data.errors
      ? Object.values(data.errors).flat()[0]
      : undefined;
    throw new Error(validationMessage || data.message || "Permintaan gagal.");
  }

  return data;
}

export function getCurrentUser(): Promise<ApiUser> {
  return request<ApiUser>("/user");
}

export async function getClaims(): Promise<Claim[]> {
  const response = await request<Paginated<Claim>>("/claims");
  return response.data;
}

export function getClaimsPage(params: { search?: string; status?: string; page?: number } = {}): Promise<Paginated<Claim>> {
  const query = new URLSearchParams();
  if (params.search?.trim()) query.set("search", params.search.trim());
  if (params.status && params.status !== "all") query.set("status", params.status);
  if (params.page) query.set("page", String(params.page));
  return request<Paginated<Claim>>(`/claims${query.size ? `?${query}` : ""}`);
}

export async function getWarranties(search = "", status = ""): Promise<Warranty[]> {
  const params = new URLSearchParams();
  if (search.trim()) params.set("search", search.trim());
  if (status) params.set("status", status);
  const suffix = params.toString() ? `?${params.toString()}` : "";
  const response = await request<Paginated<Warranty>>(`/warranties${suffix}`);
  return response.data;
}

export function getWarrantiesPage(params: { search?: string; status?: string; page?: number } = {}): Promise<Paginated<Warranty>> {
  const query = new URLSearchParams();
  if (params.search?.trim()) query.set("search", params.search.trim());
  if (params.status) query.set("status", params.status);
  if (params.page) query.set("page", String(params.page));
  return request<Paginated<Warranty>>(`/warranties${query.size ? `?${query}` : ""}`);
}

export function getWarranty(id: number): Promise<Warranty> {
  return request<Warranty>(`/warranties/${id}`);
}

export function getDashboardSummary(): Promise<DashboardSummary> {
  return request<DashboardSummary>("/dashboard/summary");
}

function reportQuery(params: { from?: string; to?: string; search?: string; status?: string; page?: number }): string {
  const query = new URLSearchParams();
  Object.entries(params).forEach(([key, value]) => {
    if (value) query.set(key, String(value));
  });
  return query.size ? `?${query}` : "";
}

export function getWarrantyReport(params: { from?: string; to?: string; search?: string; status?: string; page?: number } = {}): Promise<Paginated<Warranty>> {
  return request<Paginated<Warranty>>(`/reports/warranties${reportQuery(params)}`);
}

export function getClaimReport(params: { from?: string; to?: string; search?: string; status?: string; page?: number } = {}): Promise<Paginated<Claim>> {
  return request<Paginated<Claim>>(`/reports/claims${reportQuery(params)}`);
}

export function getPaidServiceReport(params: { from?: string; to?: string; search?: string; status?: string; page?: number } = {}): Promise<Paginated<PaidServiceRequest>> {
  return request<Paginated<PaidServiceRequest>>(`/reports/paid-services${reportQuery(params)}`);
}

export async function getProductUnits(): Promise<ProductUnit[]> {
  const response = await request<Paginated<ProductUnit>>("/product-units");
  return response.data;
}

export async function getProducts(): Promise<Product[]> {
  const response = await request<Paginated<Product>>("/products");
  return response.data;
}

export async function getVendors(): Promise<Vendor[]> {
  const response = await request<Paginated<Vendor>>("/vendors");
  return response.data;
}

export async function getPaidServiceRequests(page = 1): Promise<Paginated<PaidServiceRequest>> {
  return request<Paginated<PaidServiceRequest>>(`/paid-service-requests?page=${page}`);
}

export function getExpiredWarrantyUnits(): Promise<ProductUnit[]> {
  return request<ProductUnit[]>("/paid-service-requests/eligible-units");
}

export function createPaidServiceRequest(input: {
  product_unit_id?: number;
  customer_name?: string;
  customer_phone?: string;
  product_name?: string;
  serial_number?: string;
  vendor_id?: number | null;
  issue_description: string;
  quoted_amount?: number | null;
  notes?: string;
}): Promise<PaidServiceRequest> {
  return request<PaidServiceRequest>("/paid-service-requests", {
    method: "POST",
    body: JSON.stringify(input),
  });
}

export function updatePaidServiceRequest(id: number, input: {
  vendor_id?: number | null;
  issue_description: string;
  quoted_amount?: number | null;
  notes?: string | null;
  status: PaidServiceRequest["status"];
}): Promise<PaidServiceRequest> {
  return request<PaidServiceRequest>(`/paid-service-requests/${id}`, {
    method: "PATCH",
    body: JSON.stringify(input),
  });
}

export function createProduct(input: { name: string; category?: string; vendor_id: number }): Promise<Product> {
  return request<Product>("/products", { method: "POST", body: JSON.stringify(input) });
}

export function updateProduct(id: number, input: { name: string; category?: string; vendor_id: number }): Promise<Product> {
  return request<Product>(`/products/${id}`, { method: "PATCH", body: JSON.stringify(input) });
}

export function deleteProduct(id: number): Promise<{ message: string }> {
  return request<{ message: string }>(`/products/${id}`, { method: "DELETE" });
}

export function createVendor(input: { name: string; contact_person?: string; phone?: string; email?: string }): Promise<Vendor> {
  return request<Vendor>("/vendors", { method: "POST", body: JSON.stringify(input) });
}

export function updateVendor(id: number, input: { name: string; contact_person?: string; phone?: string; email?: string }): Promise<Vendor> {
  return request<Vendor>(`/vendors/${id}`, { method: "PATCH", body: JSON.stringify(input) });
}

export function deleteVendor(id: number): Promise<{ message: string }> {
  return request<{ message: string }>(`/vendors/${id}`, { method: "DELETE" });
}

export async function getCustomers(): Promise<Customer[]> {
  const response = await request<Paginated<Customer>>("/customers");
  return response.data;
}

export function createCustomer(input: {
  name: string;
  phone: string;
  address?: string;
}): Promise<Customer> {
  return request<Customer>("/customers", {
    method: "POST",
    body: JSON.stringify(input),
  });
}

export function updateCustomer(id: number, input: { name: string; phone: string; address?: string }): Promise<Customer> {
  return request<Customer>(`/customers/${id}`, { method: "PATCH", body: JSON.stringify(input) });
}

export function deleteCustomer(id: number): Promise<{ message: string }> {
  return request<{ message: string }>(`/customers/${id}`, { method: "DELETE" });
}

export function createProductUnit(input: {
  product_id: number;
  customer_id: number;
  serial_number: string;
  purchase_date?: string;
}): Promise<ProductUnit> {
  return request<ProductUnit>("/product-units", {
    method: "POST",
    body: JSON.stringify(input),
  });
}

export function updateProductUnit(id: number, input: {
  product_id: number;
  customer_id: number;
  serial_number: string;
  purchase_date?: string;
}): Promise<ProductUnit> {
  return request<ProductUnit>(`/product-units/${id}`, { method: "PATCH", body: JSON.stringify(input) });
}

export function deleteProductUnit(id: number): Promise<{ message: string }> {
  return request<{ message: string }>(`/product-units/${id}`, { method: "DELETE" });
}

export function createWarranty(input: {
  product_unit_id: number;
  start_date: string;
  end_date: string;
  notes?: string;
}): Promise<Warranty> {
  return request<Warranty>("/warranties", {
    method: "POST",
    body: JSON.stringify(input),
  });
}

export function updateWarranty(id: number, input: {
  product_unit_id: number;
  start_date: string;
  end_date: string;
  notes?: string;
}): Promise<Warranty> {
  return request<Warranty>(`/warranties/${id}`, { method: "PATCH", body: JSON.stringify(input) });
}

export function deleteWarranty(id: number): Promise<{ message: string }> {
  return request<{ message: string }>(`/warranties/${id}`, { method: "DELETE" });
}

export function createClaim(input: {
  warranty_id: number;
  claim_date: string;
  damage_description: string;
  client_statement?: string | null;
}): Promise<Claim> {
  return request<Claim>("/claims", {
    method: "POST",
    body: JSON.stringify(input),
  });
}

export function transcribeClaimAudio(audio: File): Promise<{ text: string; language: string }> {
  const formData = new FormData();
  formData.append("audio", audio);
  return request<{ text: string; language: string }>("/claims/transcribe", {
    method: "POST",
    body: formData,
  });
}

export function summarizeClaimTranscript(transcript: string): Promise<{ summary: string }> {
  return request<{ summary: string }>("/claims/summarize", {
    method: "POST",
    body: JSON.stringify({ transcript }),
  });
}

export function updateClaim(id: number, input: { damage_description: string; claim_date: string }): Promise<Claim> {
  return request<Claim>(`/claims/${id}`, { method: "PATCH", body: JSON.stringify(input) });
}

export function updateClaimStatus(input: {
  claimId: number;
  status: string;
  note: string;
  forwarded_date?: string;
  shipping_carrier?: string;
  vendor_reference_number?: string;
  resolution_date?: string;
  resolution_note?: string;
}): Promise<Claim> {
  const { claimId, ...body } = input;
  return request<Claim>(`/claims/${claimId}/status`, {
    method: "PATCH",
    body: JSON.stringify(body),
  });
}

export function recordClaimReceipt(id: number, input: {
  received_at: string;
  received_condition: string;
  receipt_note?: string;
}): Promise<Claim> {
  return request<Claim>(`/claims/${id}/receipt`, {
    method: "PATCH",
    body: JSON.stringify(input),
  });
}

export function uploadClaimEvidencePhoto(id: number, photo: File): Promise<{ message: string }> {
  const formData = new FormData();
  formData.append("photo", photo);
  return request<{ message: string }>(`/claims/${id}/evidence-photo`, {
    method: "POST",
    body: formData,
  });
}

async function downloadClaimPdf(path: string): Promise<Blob> {
  const headers = new Headers({ Accept: "application/pdf, application/json" });
  const token = getToken();
  if (token) headers.set("Authorization", `Bearer ${token}`);

  const response = await fetch(`${API_URL}${path}`, { headers });
  if (!response.ok) {
    if (response.status === 401) clearToken();
    const data = (await response.json().catch(() => ({}))) as {
      message?: string;
      errors?: Record<string, string[]>;
    };
    const validationMessage = data.errors ? Object.values(data.errors).flat()[0] : undefined;
    throw new Error(validationMessage || data.message || "PDF klaim tidak dapat diunduh.");
  }

  return response.blob();
}

export function downloadClaimReceipt(id: number): Promise<Blob> {
  return downloadClaimPdf(`/claims/${id}/receipt`);
}

export function downloadClaimVendorDispatch(id: number): Promise<Blob> {
  return downloadClaimPdf(`/claims/${id}/vendor-dispatch`);
}

export function logout(): Promise<{ message: string }> {
  return request<{ message: string }>("/auth/logout", { method: "POST" });
}
