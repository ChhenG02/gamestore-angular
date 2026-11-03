import { TestBed } from '@angular/core/testing';
import { CategoryService } from './category.service';

describe('CategoryService', () => {
  let service: CategoryService;

  beforeEach(() => {
    TestBed.configureTestingModule({
      providers: [CategoryService],
    });
    service = TestBed.inject(CategoryService);
  });

  it('should initialize with default store categories', () => {
    const list = service.categories();
    expect(list.length).toBeGreaterThanOrEqual(6);
    expect(list.some((c) => c.name === 'PlayStation Games')).toBe(true);
  });

  it('should add a new category', () => {
    const initialCount = service.categories().length;
    const added = service.addCategory({
      name: 'Retro Consoles',
      description: 'Vintage gaming consoles and cables',
    });

    expect(added.id).toBeDefined();
    expect(service.categories().length).toBe(initialCount + 1);
  });

  it('should update an existing category', () => {
    const cat = service.categories()[0];
    service.updateCategory(cat.id, {
      name: 'Updated Category Name',
      description: 'Updated Description',
    });

    const updated = service.getCategoryById(cat.id);
    expect(updated?.name).toBe('Updated Category Name');
  });
});
