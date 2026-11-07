import { Component, OnInit, computed, inject, signal } from '@angular/core';
import { CurrencyPipe } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { CategoryService } from '../../core/services/category.service';
import { ProductService } from '../../core/services/product.service';
import { ConfirmDialogComponent } from '../../shared/components/confirm-dialog/confirm-dialog';
import { LoadingStateComponent } from '../../shared/components/loading-state/loading-state';
import { Category, CategoryRequest, CategoryStatus } from '../../core/models/category.model';
import { Product, PRODUCT_FALLBACK_IMAGE } from '../../core/models/product.model';
import { extractErrorMessage } from '../../core/utils/error.util';

@Component({
  selector: 'app-categories',
  imports: [CurrencyPipe, FormsModule, ConfirmDialogComponent, LoadingStateComponent],
  templateUrl: './categories.html',
  styleUrl: './categories.scss',
})
export class CategoriesComponent implements OnInit {
  private readonly categoryService = inject(CategoryService);
  private readonly productService = inject(ProductService);

  readonly isLoading = signal(true);
  readonly isSubmitting = signal(false);
  readonly isDeleting = signal(false);

  readonly fallbackImage = PRODUCT_FALLBACK_IMAGE;

  // Pagination signals
  readonly pageSizeOptions = [10, 20, 30, 50];
  readonly pageSize = signal(10);
  readonly currentPage = signal(1);

  // Categories signal bound directly to backend data
  readonly categories = this.categoryService.categories;

  readonly totalItems = computed(() => this.categories().length);
  readonly totalPages = computed(() =>
    Math.max(1, Math.ceil(this.totalItems() / this.pageSize()))
  );
  readonly safeCurrentPage = computed(() =>
    Math.min(this.currentPage(), this.totalPages())
  );
  readonly pageNumbers = computed(() =>
    Array.from({ length: this.totalPages() }, (_, idx) => idx + 1)
  );
  readonly paginatedCategories = computed<Category[]>(() => {
    const start = (this.safeCurrentPage() - 1) * this.pageSize();
    return this.categories().slice(start, start + this.pageSize());
  });
  readonly rangeStart = computed(() =>
    this.totalItems() === 0 ? 0 : (this.safeCurrentPage() - 1) * this.pageSize() + 1
  );
  readonly rangeEnd = computed(() =>
    Math.min(this.safeCurrentPage() * this.pageSize(), this.totalItems())
  );

  // Detail modal state
  readonly isDetailModalOpen = signal(false);
  readonly selectedCategory = signal<Category | null>(null);
  readonly categoryProducts = computed<Product[]>(() => {
    const cat = this.selectedCategory();
    if (!cat) return [];
    return this.productService.products().filter((p) => p.categoryId === cat.id);
  });

  // Create / Edit modal state
  readonly isModalOpen = signal(false);
  readonly isEditing = signal(false);
  readonly editingCategoryId = signal<string | null>(null);

  // Form fields
  categoryName = '';
  categoryDescription = '';
  formError = '';

  // Delete confirmation modal state
  readonly isDeleteModalOpen = signal(false);
  categoryToDelete = signal<Category | null>(null);
  deleteError = '';
  readonly deleteConfirmMessage = computed(() => {
    const cat = this.categoryToDelete();
    return cat ? `Are you sure you want to delete "${cat.name}"?` : '';
  });

  // Notification feedback
  feedbackMessage = signal<{ type: 'success' | 'error'; text: string } | null>(null);

  ngOnInit(): void {
    this.loadCategories();
  }

  loadCategories(): void {
    this.isLoading.set(true);
    this.categoryService.loadCategories().subscribe({
      next: () => {
        this.isLoading.set(false);
      },
      error: (err) => {
        this.isLoading.set(false);
        const msg = extractErrorMessage(err, 'Failed to load categories from server.');
        this.showFeedback('error', msg);
      },
    });
  }

  handleImageError(event: Event): void {
    const img = event.target as HTMLImageElement;
    if (img && img.src !== this.fallbackImage) {
      img.src = this.fallbackImage;
    }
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

  openDetailModal(category: Category): void {
    this.selectedCategory.set(category);
    this.isDetailModalOpen.set(true);
    // Ensure product list is loaded for detail view if not already cached
    if (this.productService.products().length === 0) {
      this.productService.loadProducts().subscribe({ error: () => {} });
    }
  }

  closeDetailModal(): void {
    this.isDetailModalOpen.set(false);
    this.selectedCategory.set(null);
  }

  editFromDetail(category: Category): void {
    this.closeDetailModal();
    this.openEditModal(category);
  }

  openAddModal(): void {
    this.isEditing.set(false);
    this.editingCategoryId.set(null);
    this.categoryName = '';
    this.categoryDescription = '';
    this.formError = '';
    this.isModalOpen.set(true);
  }

  openEditModal(category: Category): void {
    this.isEditing.set(true);
    this.editingCategoryId.set(category.id);
    this.categoryName = category.name;
    this.categoryDescription = category.description ?? '';
    this.formError = '';
    this.isModalOpen.set(true);
  }

  closeModal(): void {
    this.isModalOpen.set(false);
    this.formError = '';
  }

  saveCategory(): void {
    const trimmedName = this.categoryName.trim();
    if (!trimmedName) {
      this.formError = 'Category name is required.';
      return;
    }

    if (this.isSubmitting()) return;
    this.isSubmitting.set(true);
    this.formError = '';

    const payload: CategoryRequest = {
      name: trimmedName,
      description: this.categoryDescription.trim() || null,
    };

    if (this.isEditing()) {
      const id = this.editingCategoryId();
      if (!id) {
        this.isSubmitting.set(false);
        return;
      }

      this.categoryService.updateCategory(id, payload).subscribe({
        next: (updated) => {
          this.isSubmitting.set(false);
          this.showFeedback('success', `Category "${updated.name}" updated successfully.`);
          this.closeModal();
        },
        error: (err) => {
          this.isSubmitting.set(false);
          this.formError = extractErrorMessage(err, 'Failed to update category.');
        },
      });
    } else {
      this.categoryService.createCategory(payload).subscribe({
        next: (created) => {
          this.isSubmitting.set(false);
          this.showFeedback('success', `Category "${created.name}" created successfully.`);
          this.closeModal();
        },
        error: (err) => {
          this.isSubmitting.set(false);
          this.formError = extractErrorMessage(err, 'Failed to create category.');
        },
      });
    }
  }

  toggleCategoryStatus(category: Category): void {
    const nextStatus: CategoryStatus = category.status === 'ACTIVE' ? 'INACTIVE' : 'ACTIVE';
    this.categoryService.updateCategoryStatus(category.id, nextStatus).subscribe({
      next: () => {
        this.showFeedback('success', `Category "${category.name}" marked as ${nextStatus}.`);
      },
      error: (err) => {
        const msg = extractErrorMessage(err, `Failed to update status for "${category.name}".`);
        this.showFeedback('error', msg);
      },
    });
  }

  promptDelete(category: Category): void {
    this.categoryToDelete.set(category);
    this.deleteError = '';
    this.isDeleteModalOpen.set(true);
  }

  closeDeleteModal(): void {
    this.isDeleteModalOpen.set(false);
    this.categoryToDelete.set(null);
    this.deleteError = '';
  }

  confirmDelete(): void {
    const category = this.categoryToDelete();
    if (!category || this.isDeleting()) return;

    if (category.productsCount > 0) {
      this.deleteError = `Cannot delete "${category.name}" because it currently contains ${category.productsCount} product(s). Please reassign or delete these products first.`;
      return;
    }

    this.isDeleting.set(true);
    this.deleteError = '';

    this.categoryService.deleteCategory(category.id).subscribe({
      next: () => {
        this.isDeleting.set(false);
        this.showFeedback('success', `Category "${category.name}" has been deleted.`);
        this.closeDeleteModal();
      },
      error: (err) => {
        this.isDeleting.set(false);
        this.deleteError = extractErrorMessage(err, `Failed to delete category "${category.name}".`);
      },
    });
  }

  private showFeedback(type: 'success' | 'error', text: string): void {
    this.feedbackMessage.set({ type, text });
    setTimeout(() => {
      this.feedbackMessage.set(null);
    }, 4500);
  }
}
