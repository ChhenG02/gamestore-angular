import { Injectable, inject, signal } from '@angular/core';
import { Product, PRODUCT_FALLBACK_IMAGE } from '../models/product.model';
import { CategoryService } from './category.service';

@Injectable({
  providedIn: 'root',
})
export class ProductService {
  private readonly categoryService = inject(CategoryService);

  private readonly _products = signal<Product[]>([
    {
      id: 'prod-1',
      name: 'God of War Ragnarök',
      sku: 'PS5-GOW-01',
      categoryId: 'cat-1',
      categoryName: 'PlayStation Games',
      price: 69.99,
      status: 'active',
      description: 'Embark on an epic and heartfelt journey as Kratos and Atreus struggle with holding on and letting go.',
      platform: 'PlayStation',
      imageUrl: 'https://upload.wikimedia.org/wikipedia/en/e/ee/God_of_War_Ragnar%C3%B6k_cover.jpg',
    },
    {
      id: 'prod-2',
      name: 'Spider-Man 2',
      sku: 'PS5-SPID-02',
      categoryId: 'cat-1',
      categoryName: 'PlayStation Games',
      price: 69.99,
      status: 'active',
      description: 'Peter Parker and Miles Morales return for an exciting new adventure in the critically acclaimed Marvel franchise.',
      platform: 'PlayStation',
      imageUrl: 'https://upload.wikimedia.org/wikipedia/en/0/0f/SpiderMan2PS5BoxArt.jpeg',
    },
    {
      id: 'prod-3',
      name: 'EA Sports FC 26',
      sku: 'PS5-FC26-03',
      categoryId: 'cat-1',
      categoryName: 'PlayStation Games',
      price: 69.99,
      status: 'active',
      description: 'The world’s game with HyperMotion technology, bringing true-to-football realism to PS5.',
      platform: 'PlayStation',
      imageUrl: 'https://upload.wikimedia.org/wikipedia/en/b/b3/EA_FC24_Cover.jpg',
    },
    {
      id: 'prod-4',
      name: 'The Legend of Zelda: Tears of the Kingdom',
      sku: 'NSW-TOTK-04',
      categoryId: 'cat-3',
      categoryName: 'Nintendo Games',
      price: 69.99,
      status: 'active',
      description: 'An epic adventure across the land and skies of Hyrule awaits in the sequel to Breath of the Wild.',
      platform: 'Nintendo',
      imageUrl: 'https://upload.wikimedia.org/wikipedia/en/f/fb/The_Legend_of_Zelda_Tears_of_the_Kingdom_cover.jpg',
    },
    {
      id: 'prod-5',
      name: 'Halo Infinite',
      sku: 'XBX-HALO-05',
      categoryId: 'cat-2',
      categoryName: 'Xbox Games',
      price: 59.99,
      status: 'active',
      description: 'The legendary Master Chief returns with the most expansive Master Chief campaign yet.',
      platform: 'Xbox',
      imageUrl: 'https://upload.wikimedia.org/wikipedia/en/1/14/Halo_Infinite.png',
    },
    {
      id: 'prod-6',
      name: 'DualSense Wireless Controller',
      sku: 'ACC-DSC-02',
      categoryId: 'cat-4',
      categoryName: 'Controllers',
      price: 74.99,
      status: 'active',
      description: 'Discover a deeper gaming experience with the innovative PS5 controller with haptic feedback.',
      platform: 'Accessories',
      imageUrl: 'https://upload.wikimedia.org/wikipedia/commons/3/3c/Playstation_DualSense_Controller.png',
    },
    {
      id: 'prod-7',
      name: 'Xbox Wireless Controller',
      sku: 'ACC-XBC-01',
      categoryId: 'cat-4',
      categoryName: 'Controllers',
      price: 59.99,
      status: 'active',
      description: 'Experience modernised design of the Xbox Wireless Controller featuring sculpted surfaces.',
      platform: 'Accessories',
      imageUrl: 'https://upload.wikimedia.org/wikipedia/commons/c/cb/Xbox_Series_Controller_Carbon_Black.jpg',
    },
    {
      id: 'prod-8',
      name: 'HyperX Cloud III Headset',
      sku: 'ACC-HYP-01',
      categoryId: 'cat-5',
      categoryName: 'Headsets',
      price: 99.99,
      status: 'active',
      description: 'Signature comfort and angled 53mm drivers tuned for an optimal gaming experience.',
      platform: 'Accessories',
      imageUrl: 'https://upload.wikimedia.org/wikipedia/commons/7/7a/RGB_gaming_headset_on_desk_with_ambient_lighting.jpg',
    },
    {
      id: 'prod-9',
      name: 'SanDisk 256GB MicroSDXC for Switch',
      sku: 'ACC-SD-256',
      categoryId: 'cat-6',
      categoryName: 'Gaming Accessories',
      price: 34.99,
      status: 'active',
      description: 'Incredible speeds in a microSD card officially licensed for the Nintendo Switch console.',
      platform: 'Accessories',
      imageUrl: 'https://upload.wikimedia.org/wikipedia/commons/c/cc/SanDisk_microSD_EXPRESS_Card_256GB.jpg',
    },
    {
      id: 'prod-10',
      name: 'DualSense Charging Station',
      sku: 'ACC-DSC-CHG',
      categoryId: 'cat-6',
      categoryName: 'Gaming Accessories',
      price: 29.99,
      status: 'inactive',
      description: 'Charge up to two DualSense wireless controllers simultaneously without connecting to console.',
      platform: 'Accessories',
      imageUrl: 'https://upload.wikimedia.org/wikipedia/commons/e/e2/DualSense_Controller_Chroma_Pearl.jpg',
    },
  ]);

  readonly products = this._products.asReadonly();

  getProducts(): Product[] {
    return this._products();
  }

  getProductById(id: string): Product | undefined {
    return this._products().find((p) => p.id === id);
  }

  getProductCountByCategory(categoryId: string): number {
    return this._products().filter((p) => p.categoryId === categoryId).length;
  }

  isSkuTaken(sku: string, excludeProductId?: string): boolean {
    const cleanSku = sku.trim().toUpperCase();
    return this._products().some(
      (p) => p.sku.toUpperCase() === cleanSku && p.id !== excludeProductId
    );
  }

  addProduct(data: {
    name: string;
    sku: string;
    categoryId: string;
    price: number;
    description?: string;
    imageUrl?: string;
    status: 'active' | 'inactive';
  }): { success: boolean; message?: string; product?: Product } {
    if (this.isSkuTaken(data.sku)) {
      return { success: false, message: `SKU "${data.sku}" is already in use by another product.` };
    }

    if (data.price <= 0) {
      return { success: false, message: 'Selling price must be greater than zero.' };
    }

    const category = this.categoryService.getCategoryById(data.categoryId);
    const categoryName = category ? category.name : 'Uncategorized';

    const newProduct: Product = {
      id: `prod-${Date.now()}`,
      name: data.name.trim(),
      sku: data.sku.trim().toUpperCase(),
      categoryId: data.categoryId,
      categoryName,
      price: Number(data.price),
      status: data.status,
      description: data.description?.trim() || '',
      imageUrl: data.imageUrl?.trim() || PRODUCT_FALLBACK_IMAGE,
    };

    this._products.update((list) => [newProduct, ...list]);
    return { success: true, product: newProduct };
  }

  updateProduct(
    id: string,
    data: {
      name: string;
      sku: string;
      categoryId: string;
      price: number;
      description?: string;
      imageUrl?: string;
      status: 'active' | 'inactive';
    }
  ): { success: boolean; message?: string } {
    if (this.isSkuTaken(data.sku, id)) {
      return { success: false, message: `SKU "${data.sku}" is already in use by another product.` };
    }

    if (data.price <= 0) {
      return { success: false, message: 'Selling price must be greater than zero.' };
    }

    const category = this.categoryService.getCategoryById(data.categoryId);
    const categoryName = category ? category.name : 'Uncategorized';

    this._products.update((list) =>
      list.map((p) => {
        if (p.id === id) {
          return {
            ...p,
            name: data.name.trim(),
            sku: data.sku.trim().toUpperCase(),
            categoryId: data.categoryId,
            categoryName,
            price: Number(data.price),
            description: data.description?.trim() || '',
            imageUrl: data.imageUrl?.trim() || p.imageUrl || PRODUCT_FALLBACK_IMAGE,
            status: data.status,
          };
        }
        return p;
      })
    );

    return { success: true };
  }

  deleteProduct(id: string): { success: boolean; message?: string } {
    const exists = this._products().some((p) => p.id === id);
    if (!exists) {
      return { success: false, message: 'Product not found.' };
    }

    this._products.update((list) => list.filter((p) => p.id !== id));
    return { success: true };
  }

  toggleProductStatus(id: string): void {
    this._products.update((list) =>
      list.map((p) => (p.id === id ? { ...p, status: p.status === 'active' ? 'inactive' : 'active' } : p))
    );
  }
}
