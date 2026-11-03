import { Injectable, signal } from '@angular/core';
import { Category } from '../models/category.model';

@Injectable({
  providedIn: 'root',
})
export class CategoryService {
  private readonly _categories = signal<Category[]>([
    {
      id: 'cat-1',
      name: 'PlayStation Games',
      description: 'Physical game discs for PS5 and PS4 consoles',
      status: 'active',
    },
    {
      id: 'cat-2',
      name: 'Xbox Games',
      description: 'Games for Xbox Series X|S and Xbox One',
      status: 'active',
    },
    {
      id: 'cat-3',
      name: 'Nintendo Games',
      description: 'Game cards and cartridges for Nintendo Switch',
      status: 'active',
    },
    {
      id: 'cat-4',
      name: 'Controllers',
      description: 'Official and third-party wireless and wired game controllers',
      status: 'active',
    },
    {
      id: 'cat-5',
      name: 'Headsets',
      description: 'Gaming audio, surround sound headsets, and chat communicators',
      status: 'active',
    },
    {
      id: 'cat-6',
      name: 'Gaming Accessories',
      description: 'Cables, charging docks, memory cards, and protective cases',
      status: 'active',
    },
  ]);

  readonly categories = this._categories.asReadonly();

  getCategories(): Category[] {
    return this._categories();
  }

  getCategoryById(id: string): Category | undefined {
    return this._categories().find((c) => c.id === id);
  }

  addCategory(data: { name: string; description: string }): Category {
    const newCategory: Category = {
      id: `cat-${Date.now()}`,
      name: data.name.trim(),
      description: data.description.trim(),
      status: 'active',
    };
    this._categories.update((list) => [...list, newCategory]);
    return newCategory;
  }

  updateCategory(id: string, data: { name: string; description: string; status?: 'active' | 'inactive' }): boolean {
    let updated = false;
    this._categories.update((list) =>
      list.map((c) => {
        if (c.id === id) {
          updated = true;
          return {
            ...c,
            name: data.name.trim(),
            description: data.description.trim(),
            status: data.status ?? c.status,
          };
        }
        return c;
      })
    );
    return updated;
  }

  deleteCategory(id: string): boolean {
    const initialLen = this._categories().length;
    this._categories.update((list) => list.filter((c) => c.id !== id));
    return this._categories().length < initialLen;
  }
}
