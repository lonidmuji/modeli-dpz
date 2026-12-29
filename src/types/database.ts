export type Category = 'Sportele & Zyra' | 'Përpunim Iverice' | 'Makineri';
export type Status = 'new' | 'in_review' | 'quoted' | 'done';
export type Project = { id: string; title: string; category: Category; description: string; material_specs: string; image_url: string; gallery_urls?: string[]; featured: boolean; created_at: string };
export type QuoteRequest = { id: string; client_name: string; phone: string; email: string; service_type: string; message: string; status: Status; created_at: string };
export type Service = { id: string; title: string; summary: string; highlight: string; sort_order: number; kind?: 'service' | 'machine' };
export type Tables = { projects: Project; quote_requests: QuoteRequest; services: Service };
