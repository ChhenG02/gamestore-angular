export interface Product {
  id: string;
  name: string;
  sku: string;
  categoryId: string;
  categoryName: string;
  price: number;
  status: 'active' | 'inactive';
  description?: string;
  imageUrl?: string;
  platform?: 'PlayStation' | 'Xbox' | 'Nintendo' | 'Accessories';
}

export const PRODUCT_FALLBACK_IMAGE =
  'data:image/svg+xml;utf8,' +
  encodeURIComponent(`
    <svg xmlns="http://www.w3.org/2000/svg" width="120" height="120" viewBox="0 0 24 24" fill="none" stroke="#94a3b8" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round">
      <rect x="2" y="6" width="20" height="12" rx="3" fill="#f8fafc"/>
      <path d="M6 12h4m-2-2v4" />
      <line x1="15" y1="11" x2="15.01" y2="11" />
      <line x1="18" y1="13" x2="18.01" y2="13" />
    </svg>
  `);
