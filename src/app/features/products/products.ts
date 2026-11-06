import { Component, OnInit, computed, inject, signal } from '@angular/core';
import { CurrencyPipe } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { ProductService } from '../../core/services/product.service';
import { CategoryService } from '../../core/services/category.service';
import { SalesService } from '../../core/services/sales.service';
import { ConfirmDialogComponent } from '../../shared/components/confirm-dialog/confirm-dialog';
import { LoadingStateComponent } from '../../shared/components/loading-state/loading-state';
import { Product, PRODUCT_FALLBACK_IMAGE } from '../../core/models/product.model';

@Component({
  selector: 'app-products',
  imports: [CurrencyPipe, FormsModule, ConfirmDialogComponent, LoadingStateComponent],
  templateUrl: './products.html',
  styleUrl: './products.scss',
})
export class ProductsComponent implements OnInit {
  private readonly productService = inject(ProductService);
  private readonly categoryService = inject(CategoryService);
  private readonly salesService = inject(SalesService);

  readonly isLoading = signal(true);

  ngOnInit(): void {
    setTimeout(() => {
      this.isLoading.set(false);
    }, 1000);
  }

  readonly fallbackImage = PRODUCT_FALLBACK_IMAGE;
  readonly categories = this.categoryService.categories;

  // Filter signals
  readonly searchQuery = signal('');
  readonly selectedCategoryId = signal('');
  readonly selectedStatus = signal<'all' | 'active' | 'inactive'>('all');

  // Pagination signals
  readonly pageSizeOptions = [10, 20, 30, 50];
  readonly pageSize = signal(10);
  readonly currentPage = signal(1);

  // Filtered products list
  readonly filteredProducts = computed(() => {
    const query = this.searchQuery().trim().toLowerCase();
    const catId = this.selectedCategoryId();
    const status = this.selectedStatus();

    return this.productService.products().filter((p) => {
      const matchesSearch =
        !query ||
        p.name.toLowerCase().includes(query) ||
        p.sku.toLowerCase().includes(query);

      const matchesCat = !catId || p.categoryId === catId;
      const matchesStatus = status === 'all' || p.status === status;

      return matchesSearch && matchesCat && matchesStatus;
    });
  });

  readonly totalItems = computed(() => this.filteredProducts().length);
  readonly totalPages = computed(() =>
    Math.max(1, Math.ceil(this.totalItems() / this.pageSize()))
  );
  readonly safeCurrentPage = computed(() =>
    Math.min(this.currentPage(), this.totalPages())
  );
  readonly pageNumbers = computed(() =>
    Array.from({ length: this.totalPages() }, (_, idx) => idx + 1)
  );
  readonly paginatedProducts = computed(() => {
    const start = (this.safeCurrentPage() - 1) * this.pageSize();
    return this.filteredProducts().slice(start, start + this.pageSize());
  });
  readonly rangeStart = computed(() =>
    this.totalItems() === 0 ? 0 : (this.safeCurrentPage() - 1) * this.pageSize() + 1
  );
  readonly rangeEnd = computed(() =>
    Math.min(this.safeCurrentPage() * this.pageSize(), this.totalItems())
  );

  // Detail modal state
  readonly isDetailModalOpen = signal(false);
  readonly selectedProduct = signal<Product | null>(null);
  readonly isSelectedProductInSales = computed(() => {
    const prod = this.selectedProduct();
    return prod ? this.salesService.isProductInSales(prod.id) : false;
  });

  // Create / Edit modal state
  readonly isModalOpen = signal(false);
  readonly isEditing = signal(false);
  readonly editingProductId = signal<string | null>(null);

  // Form values
  formName = '';
  formSku = '';
  formCategoryId = '';
  formPrice: number | null = null;
  formDescription = '';
  formImageUrl = '';
  formStatus: 'active' | 'inactive' = 'active';
  formError = '';

  // Safe delete dialog state
  readonly isDeleteModalOpen = signal(false);
  productToDelete = signal<Product | null>(null);
  isProductReferencedInSales = signal(false);
  readonly deleteConfirmMessage = computed(() => {
    const prod = this.productToDelete();
    return prod
      ? `Are you sure you want to delete "${prod.name}" (SKU: ${prod.sku})?`
      : '';
  });

  // Toast feedback
  feedbackMessage = signal<{ type: 'success' | 'error'; text: string } | null>(null);

  handleImageError(event: Event): void {
    const img = event.target as HTMLImageElement;
    if (img && img.src !== this.fallbackImage) {
      img.src = this.fallbackImage;
    }
  }

  onSearchChange(query: string): void {
    this.searchQuery.set(query);
    this.currentPage.set(1);
  }

  onCategoryFilterChange(catId: string): void {
    this.selectedCategoryId.set(catId);
    this.currentPage.set(1);
  }

  onStatusFilterChange(status: 'all' | 'active' | 'inactive'): void {
    this.selectedStatus.set(status);
    this.currentPage.set(1);
  }

  onPageSizeChange(size: number): void {
    this.pageSize.set(Number(size));
    this.currentPage.set(1);
  }

  goToPage(page: number): void {
    if (page >= 1 && page <= this.totalPages()) {
      this.currentPage.set(page);
    }
  }

  prevPage(): void {
    this.goToPage(this.safeCurrentPage() - 1);
  }

  nextPage(): void {
    this.goToPage(this.safeCurrentPage() + 1);
  }

  openDetailModal(product: Product): void {
    this.selectedProduct.set(product);
    this.isDetailModalOpen.set(true);
  }

  closeDetailModal(): void {
    this.isDetailModalOpen.set(false);
    this.selectedProduct.set(null);
  }

  editFromDetail(product: Product): void {
    this.closeDetailModal();
    this.openEditModal(product);
  }

  openAddModal(): void {
    this.isEditing.set(false);
    this.editingProductId.set(null);
    this.formName = '';
    this.formSku = '';
    this.formCategoryId = this.categories().length > 0 ? this.categories()[0].id : '';
    this.formPrice = null;
    this.formDescription = '';
    this.formImageUrl = '';
    this.formStatus = 'active';
    this.formError = '';
    this.isModalOpen.set(true);
  }

  openEditModal(product: Product): void {
    this.isEditing.set(true);
    this.editingProductId.set(product.id);
    this.formName = product.name;
    this.formSku = product.sku;
    this.formCategoryId = product.categoryId;
    this.formPrice = product.price;
    this.formDescription = product.description || '';
    this.formImageUrl = product.imageUrl || '';
    this.formStatus = product.status;
    this.formError = '';
    this.isModalOpen.set(true);
  }

  closeModal(): void {
    this.isModalOpen.set(false);
    this.formError = '';
  }

  saveProduct(): void {
    if (!this.formName.trim()) {
      this.formError = 'Product name is required.';
      return;
    }

    if (!this.formSku.trim()) {
      this.formError = 'SKU is required.';
      return;
    }

    if (!this.formCategoryId) {
      this.formError = 'Please select a category.';
      return;
    }

    if (this.formPrice === null || this.formPrice <= 0) {
      this.formError = 'Selling price must be greater than zero.';
      return;
    }

    if (this.isEditing()) {
      const id = this.editingProductId();
      if (!id) return;

      const result = this.productService.updateProduct(id, {
        name: this.formName,
        sku: this.formSku,
        categoryId: this.formCategoryId,
        price: Number(this.formPrice),
        description: this.formDescription,
        imageUrl: this.formImageUrl,
        status: this.formStatus,
      });

      if (!result.success) {
        this.formError = result.message || 'Failed to update product.';
        return;
      }

      this.showFeedback('success', `Product "${this.formName.trim()}" updated successfully.`);
    } else {
      const result = this.productService.addProduct({
        name: this.formName,
        sku: this.formSku,
        categoryId: this.formCategoryId,
        price: Number(this.formPrice),
        description: this.formDescription,
        imageUrl: this.formImageUrl,
        status: this.formStatus,
      });

      if (!result.success) {
        this.formError = result.message || 'Failed to add product.';
        return;
      }

      this.showFeedback('success', `Product "${this.formName.trim()}" created successfully.`);
    }

    this.closeModal();
  }

  promptDelete(product: Product): void {
    this.productToDelete.set(product);
    const inSales = this.salesService.isProductInSales(product.id);
    this.isProductReferencedInSales.set(inSales);
    this.isDeleteModalOpen.set(true);
  }

  closeDeleteModal(): void {
    this.isDeleteModalOpen.set(false);
    this.productToDelete.set(null);
  }

  confirmDelete(): void {
    const product = this.productToDelete();
    if (!product) return;

    if (this.isProductReferencedInSales()) {
      this.productService.toggleProductStatus(product.id);
      this.showFeedback('success', `Product "${product.name}" was deactivated to preserve sales history.`);
    } else {
      this.productService.deleteProduct(product.id);
      this.showFeedback('success', `Product "${product.name}" deleted.`);
    }

    this.closeDeleteModal();
  }

  toggleStatus(product: Product): void {
    this.productService.toggleProductStatus(product.id);
    const newStatus = product.status === 'active' ? 'inactive' : 'active';
    this.showFeedback('success', `"${product.name}" marked as ${newStatus}.`);
  }

  clearFilters(): void {
    this.searchQuery.set('');
    this.selectedCategoryId.set('');
    this.selectedStatus.set('all');
    this.currentPage.set(1);
  }

  private showFeedback(type: 'success' | 'error', text: string): void {
    this.feedbackMessage.set({ type, text });
    setTimeout(() => {
      this.feedbackMessage.set(null);
    }, 4000);
  }
}
