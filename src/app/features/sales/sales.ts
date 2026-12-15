import { Component, OnInit, computed, inject, signal } from '@angular/core';
import { CurrencyPipe } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { SalesService } from '../../core/services/sales.service';
import { AuthService } from '../auth/services/auth.service';
import { LoadingStateComponent } from '../../shared/components/loading-state/loading-state';
import { Sale } from '../../core/models/sale.model';

@Component({
  selector: 'app-sales',
  imports: [CurrencyPipe, FormsModule, LoadingStateComponent],
  templateUrl: './sales.html',
  styleUrl: './sales.scss',
})
export class SalesComponent implements OnInit {
  private readonly salesService = inject(SalesService);
  readonly authService = inject(AuthService);

  readonly isLoading = signal(true);

  ngOnInit(): void {
    this.salesService.loadSales().subscribe({
      next: () => this.isLoading.set(false),
      error: () => this.isLoading.set(false),
    });
  }

  readonly allSales = this.salesService.sales;

  // Filters
  readonly searchSaleId = signal('');
  readonly filterDate = signal('');
  readonly filterCashier = signal('');
  readonly filterStatus = signal<string>('all');

  // Pagination state
  readonly pageSizeOptions = [10, 20, 30, 50];
  readonly pageSize = signal(10);
  readonly currentPage = signal(1);

  /**
   * Role-scoped sales:
   * - Admin sees all store sales.
   * - Cashier sees only sales recorded by themselves.
   */
  readonly roleScopedSales = computed(() => {
    const user = this.authService.currentUser();
    const sales = this.allSales();

    if (user && user.role === 'CASHIER') {
      const lowerName = user.fullName.toLowerCase();
      return sales.filter((s) => s.cashier && s.cashier.toLowerCase().includes(lowerName));
    }

    return sales;
  });

  // Computed list of unique cashiers for filter dropdown (Admin only)
  readonly cashiersList = computed(() => {
    const set = new Set<string>();
    for (const sale of this.roleScopedSales()) {
      if (sale.cashier) set.add(sale.cashier);
    }
    return Array.from(set);
  });

  // Filtered sales list
  readonly filteredSales = computed(() => {
    const idQuery = this.searchSaleId().trim().toLowerCase();
    const dateQuery = this.filterDate().trim();
    const cashierQuery = this.filterCashier();
    const statusQuery = this.filterStatus();

    return this.roleScopedSales().filter((s) => {
      const matchesId = !idQuery || s.id.toLowerCase().includes(idQuery);
      const matchesDate = !dateQuery || s.date.includes(dateQuery);
      const matchesCashier = !cashierQuery || s.cashier === cashierQuery;
      const matchesStatus = statusQuery === 'all' || s.status === statusQuery;

      return matchesId && matchesDate && matchesCashier && matchesStatus;
    });
  });

  // Pagination computed properties
  readonly totalItems = computed(() => this.filteredSales().length);
  readonly totalPages = computed(() =>
    Math.max(1, Math.ceil(this.totalItems() / this.pageSize()))
  );
  readonly safeCurrentPage = computed(() =>
    Math.min(this.currentPage(), this.totalPages())
  );
  readonly pageNumbers = computed(() =>
    Array.from({ length: this.totalPages() }, (_, idx) => idx + 1)
  );
  readonly paginatedSales = computed(() => {
    const start = (this.safeCurrentPage() - 1) * this.pageSize();
    return this.filteredSales().slice(start, start + this.pageSize());
  });
  readonly rangeStart = computed(() =>
    this.totalItems() === 0 ? 0 : (this.safeCurrentPage() - 1) * this.pageSize() + 1
  );
  readonly rangeEnd = computed(() =>
    Math.min(this.safeCurrentPage() * this.pageSize(), this.totalItems())
  );

  // Selected sale for detail modal
  readonly selectedSale = signal<Sale | null>(null);
  readonly isDetailModalOpen = signal(false);

  // Receipt view modal
  readonly isReceiptModalOpen = signal(false);

  onSearchSaleIdChange(query: string): void {
    this.searchSaleId.set(query);
    this.currentPage.set(1);
  }

  onFilterDateChange(date: string): void {
    this.filterDate.set(date);
    this.currentPage.set(1);
  }

  onFilterCashierChange(cashier: string): void {
    this.filterCashier.set(cashier);
    this.currentPage.set(1);
  }

  onFilterStatusChange(status: string): void {
    this.filterStatus.set(status);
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

  viewDetails(sale: Sale): void {
    this.selectedSale.set(sale);
    this.isDetailModalOpen.set(true);
  }

  closeDetailModal(): void {
    this.isDetailModalOpen.set(false);
  }

  openReceiptModal(sale: Sale): void {
    this.selectedSale.set(sale);
    this.isReceiptModalOpen.set(true);
  }

  closeReceiptModal(): void {
    this.isReceiptModalOpen.set(false);
  }

  printReceipt(): void {
    window.print();
  }

  clearFilters(): void {
    this.searchSaleId.set('');
    this.filterDate.set('');
    this.filterCashier.set('');
    this.filterStatus.set('all');
    this.currentPage.set(1);
  }
}
