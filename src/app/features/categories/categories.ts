import { Component, OnInit, computed, inject, signal } from '@angular/core';
import { CurrencyPipe } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { CategoryService } from '../../core/services/category.service';
import { ProductService } from '../../core/services/product.service';
import { ConfirmDialogComponent } from '../../shared/components/confirm-dialog/confirm-dialog';
import { LoadingStateComponent } from '../../shared/components/loading-state/loading-state';
import { Category } from '../../core/models/category.model';
import { Product, PRODUCT_FALLBACK_IMAGE } from '../../core/models/product.model';

export interface CategoryWithCount extends Category {
  productCount: number;
}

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

  ngOnInit(): void {
    setTimeout(() => {
      this.isLoading.set(false);
    }, 1000);
  }

  readonly fallbackImage = PRODUCT_FALLBACK_IMAGE;

  // Pagination signals
  readonly pageSizeOptions = [10, 20, 30, 50];
  readonly pageSize = signal(10);
  readonly currentPage = signal(1);

  // List of categories with dynamic product count
  readonly categories = computed<CategoryWithCount[]>(() => {
    return this.categoryService.categories().map((cat) => ({
      ...cat,
      productCount: this.productService.getProductCountByCategory(cat.id),
    }));
  });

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
  readonly paginatedCategories = computed<CategoryWithCount[]>(() => {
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
  readonly selectedCategory = signal<CategoryWithCount | null>(null);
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
  categoryToDelete = signal<CategoryWithCount | null>(null);
  deleteError = '';
  readonly deleteConfirmMessage = computed(() => {
    const cat = this.categoryToDelete();
    return cat ? `Are you sure you want to delete "${cat.name}"?` : '';
  });

  // Notification feedback
  feedbackMessage = signal<{ type: 'success' | 'error'; text: string } | null>(null);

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

  openDetailModal(category: CategoryWithCount): void {
    this.selectedCategory.set(category);
    this.isDetailModalOpen.set(true);
  }

  closeDetailModal(): void {
    this.isDetailModalOpen.set(false);
    this.selectedCategory.set(null);
  }

  editFromDetail(category: CategoryWithCount): void {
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

  openEditModal(category: CategoryWithCount): void {
    this.isEditing.set(true);
    this.editingCategoryId.set(category.id);
    this.categoryName = category.name;
    this.categoryDescription = category.description;
    this.formError = '';
    this.isModalOpen.set(true);
  }

  closeModal(): void {
    this.isModalOpen.set(false);
    this.formError = '';
  }

  saveCategory(): void {
    if (!this.categoryName.trim()) {
      this.formError = 'Category name is required.';
      return;
    }

    if (this.isEditing()) {
      const id = this.editingCategoryId();
      if (id) {
        this.categoryService.updateCategory(id, {
          name: this.categoryName,
          description: this.categoryDescription,
        });
        this.showFeedback('success', `Category "${this.categoryName.trim()}" updated successfully.`);
      }
    } else {
      this.categoryService.addCategory({
        name: this.categoryName,
        description: this.categoryDescription,
      });
      this.showFeedback('success', `Category "${this.categoryName.trim()}" created successfully.`);
    }

    this.closeModal();
  }

  promptDelete(category: CategoryWithCount): void {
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
    if (!category) return;

    if (category.productCount > 0) {
      this.deleteError = `Cannot delete "${category.name}" because it currently contains ${category.productCount} product(s). Please reassign or delete these products first.`;
      return;
    }

    this.categoryService.deleteCategory(category.id);
    this.showFeedback('success', `Category "${category.name}" has been deleted.`);
    this.closeDeleteModal();
  }

  private showFeedback(type: 'success' | 'error', text: string): void {
    this.feedbackMessage.set({ type, text });
    setTimeout(() => {
      this.feedbackMessage.set(null);
    }, 4000);
  }
}
