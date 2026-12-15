import { Component, OnInit, computed, inject, signal } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { UserService } from '../../core/services/user.service';
import { ConfirmDialogComponent } from '../../shared/components/confirm-dialog/confirm-dialog';
import { LoadingStateComponent } from '../../shared/components/loading-state/loading-state';
import {
  CreateCashierRequest,
  StaffUser,
  UpdateCashierRequest,
  UserStatus,
} from '../../core/models/user.model';
import { extractErrorMessage } from '../../core/utils/error.util';

export type UserStatusFilter = 'all' | 'ACTIVE' | 'INACTIVE';

@Component({
  selector: 'app-users',
  imports: [FormsModule, ConfirmDialogComponent, LoadingStateComponent],
  templateUrl: './users.html',
  styleUrl: './users.scss',
})
export class UsersComponent implements OnInit {
  private readonly userService = inject(UserService);

  readonly isLoading = signal(true);
  readonly isSubmitting = signal(false);
  readonly isDeleting = signal(false);

  // Filter signals
  readonly searchQuery = signal('');
  readonly selectedStatus = signal<UserStatusFilter>('all');

  // Pagination signals
  readonly pageSizeOptions = [10, 20, 30, 50];
  readonly pageSize = signal(10);
  readonly currentPage = signal(1);

  // Filtered cashiers list
  readonly filteredCashiers = computed(() => {
    const query = this.searchQuery().trim().toLowerCase();
    const status = this.selectedStatus();

    return this.userService.cashiers().filter((u) => {
      const matchesSearch =
        !query ||
        u.fullName.toLowerCase().includes(query) ||
        u.email.toLowerCase().includes(query);

      const matchesStatus = status === 'all' || u.status === status;

      return matchesSearch && matchesStatus;
    });
  });

  readonly totalItems = computed(() => this.filteredCashiers().length);
  readonly totalPages = computed(() =>
    Math.max(1, Math.ceil(this.totalItems() / this.pageSize()))
  );
  readonly safeCurrentPage = computed(() =>
    Math.min(this.currentPage(), this.totalPages())
  );
  readonly pageNumbers = computed(() =>
    Array.from({ length: this.totalPages() }, (_, idx) => idx + 1)
  );
  readonly paginatedCashiers = computed(() => {
    const start = (this.safeCurrentPage() - 1) * this.pageSize();
    return this.filteredCashiers().slice(start, start + this.pageSize());
  });
  readonly rangeStart = computed(() =>
    this.totalItems() === 0 ? 0 : (this.safeCurrentPage() - 1) * this.pageSize() + 1
  );
  readonly rangeEnd = computed(() =>
    Math.min(this.safeCurrentPage() * this.pageSize(), this.totalItems())
  );

  // Create / Edit modal state
  readonly isModalOpen = signal(false);
  readonly isEditing = signal(false);
  readonly editingUserId = signal<string | null>(null);
  readonly showPassword = signal(false);

  // Form fields
  formFullName = '';
  formEmail = '';
  formPassword = '';
  formError = '';

  // Delete confirmation modal state
  readonly isDeleteModalOpen = signal(false);
  readonly userToDelete = signal<StaffUser | null>(null);
  readonly deleteConfirmMessage = computed(() => {
    const user = this.userToDelete();
    return user
      ? `Are you sure you want to delete cashier "${user.fullName}" (${user.email})? This action cannot be undone.`
      : '';
  });

  // Notification feedback
  readonly feedbackMessage = signal<{ type: 'success' | 'error'; text: string } | null>(null);

  ngOnInit(): void {
    this.loadCashiers();
  }

  loadCashiers(): void {
    this.isLoading.set(true);
    this.userService.loadCashiers().subscribe({
      next: () => {
        this.isLoading.set(false);
      },
      error: (err) => {
        this.isLoading.set(false);
        const msg = extractErrorMessage(err, 'Failed to load cashier accounts from server.');
        this.showFeedback('error', msg);
      },
    });
  }

  getInitials(fullName: string): string {
    const clean = fullName?.trim() || '';
    if (!clean) return 'CS';
    const parts = clean.split(/\s+/);
    if (parts.length === 1) {
      return parts[0].slice(0, 2).toUpperCase();
    }
    return (parts[0][0] + parts[parts.length - 1][0]).toUpperCase();
  }

  onSearchChange(query: string): void {
    this.searchQuery.set(query);
    this.currentPage.set(1);
  }

  onStatusFilterChange(status: UserStatusFilter): void {
    this.selectedStatus.set(status);
    this.currentPage.set(1);
  }

  clearFilters(): void {
    this.searchQuery.set('');
    this.selectedStatus.set('all');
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

  togglePasswordVisibility(): void {
    this.showPassword.update((v) => !v);
  }

  openAddModal(): void {
    this.isEditing.set(false);
    this.editingUserId.set(null);
    this.formFullName = '';
    this.formEmail = '';
    this.formPassword = '';
    this.formError = '';
    this.showPassword.set(false);
    this.isModalOpen.set(true);
  }

  openEditModal(user: StaffUser): void {
    this.isEditing.set(true);
    this.editingUserId.set(user.id);
    this.formFullName = user.fullName;
    this.formEmail = user.email;
    this.formPassword = '';
    this.formError = '';
    this.showPassword.set(false);
    this.isModalOpen.set(true);
  }

  closeModal(): void {
    this.isModalOpen.set(false);
    this.formError = '';
  }

  saveCashier(): void {
    const trimmedName = this.formFullName.trim();
    if (!trimmedName) {
      this.formError = 'Full name is required.';
      return;
    }

    const trimmedEmail = this.formEmail.trim().toLowerCase();
    if (!trimmedEmail || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(trimmedEmail)) {
      this.formError = 'Please enter a valid email address.';
      return;
    }

    if (!this.isEditing() && (!this.formPassword || this.formPassword.length < 6)) {
      this.formError = 'Password is required (minimum 6 characters).';
      return;
    }

    if (this.isEditing() && this.formPassword && this.formPassword.length < 6) {
      this.formError = 'New password must be at least 6 characters.';
      return;
    }

    if (this.isSubmitting()) return;
    this.isSubmitting.set(true);
    this.formError = '';

    if (this.isEditing()) {
      const id = this.editingUserId();
      if (!id) {
        this.isSubmitting.set(false);
        return;
      }

      const payload: UpdateCashierRequest = {
        fullName: trimmedName,
        email: trimmedEmail,
      };
      if (this.formPassword) {
        payload.password = this.formPassword;
      }

      this.userService.updateCashier(id, payload).subscribe({
        next: (updated) => {
          this.isSubmitting.set(false);
          this.showFeedback('success', `Cashier "${updated.fullName}" updated successfully.`);
          this.closeModal();
        },
        error: (err) => {
          this.isSubmitting.set(false);
          this.formError = extractErrorMessage(err, 'Failed to update cashier.');
        },
      });
    } else {
      const payload: CreateCashierRequest = {
        fullName: trimmedName,
        email: trimmedEmail,
        password: this.formPassword,
        role: 'CASHIER',
      };

      this.userService.createCashier(payload).subscribe({
        next: (created) => {
          this.isSubmitting.set(false);
          this.showFeedback('success', `Cashier "${created.fullName}" created successfully.`);
          this.closeModal();
        },
        error: (err) => {
          this.isSubmitting.set(false);
          this.formError = extractErrorMessage(err, 'Failed to create cashier.');
        },
      });
    }
  }

  toggleStatus(user: StaffUser): void {
    const nextStatus: UserStatus = user.status === 'ACTIVE' ? 'INACTIVE' : 'ACTIVE';
    this.userService.updateCashierStatus(user.id, nextStatus).subscribe({
      next: () => {
        this.showFeedback('success', `Cashier "${user.fullName}" marked as ${nextStatus}.`);
      },
      error: (err) => {
        const msg = extractErrorMessage(err, `Failed to update status for "${user.fullName}".`);
        this.showFeedback('error', msg);
      },
    });
  }

  promptDelete(user: StaffUser): void {
    this.userToDelete.set(user);
    this.isDeleteModalOpen.set(true);
  }

  closeDeleteModal(): void {
    this.isDeleteModalOpen.set(false);
    this.userToDelete.set(null);
  }

  confirmDelete(): void {
    const user = this.userToDelete();
    if (!user || this.isDeleting()) return;

    this.isDeleting.set(true);
    this.userService.deleteCashier(user.id).subscribe({
      next: () => {
        this.isDeleting.set(false);
        this.showFeedback('success', `Cashier "${user.fullName}" has been deleted.`);
        this.closeDeleteModal();
      },
      error: (err) => {
        this.isDeleting.set(false);
        const msg = extractErrorMessage(err, `Failed to delete cashier "${user.fullName}".`);
        this.showFeedback('error', msg);
        this.closeDeleteModal();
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
