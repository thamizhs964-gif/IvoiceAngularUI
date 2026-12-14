import { TestBed } from '@angular/core/testing';
import { provideHttpClient } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting, } from '@angular/common/http/testing';
import { Category } from '../models/category';
import { environment } from '../../environments/environments';
import { CategoryService } from './category.service';
import { CategoryFilter } from '../models/category-filter';
 
declare const describe: (
  description: string,
  specDefinitions: () => void,
) => void;
 
describe('CategoryService', () => {
  let service: CategoryService;
  let httpMock: HttpTestingController;
  const apiUrl = `${environment.apiUrl}/v1/Category`;
 
  // Arrange: Initialize before each test
  beforeEach(() => {
    TestBed.configureTestingModule({
      providers: [provideHttpClient(), provideHttpClientTesting()],
    });
    service = TestBed.inject(CategoryService);
    httpMock = TestBed.inject(HttpTestingController);
  });
 
  //Verify : No unexpected HTTP request remain
  afterEach(() => {
    httpMock.verify();
  });
 
  //Test 1 : getall categories
  it('Should get all Categories', () => {
    const mockCategories: Category[] = [
      { id: 1, code: 'CAT001', name: 'Category 1', isactive: true },
      { id: 2, code: 'CAT002', name: 'Category 2', isactive: false },
    ];
 
    service.getAll().subscribe((response) => {
      expect(response.data).toEqual(mockCategories);
    });
 
    const req = httpMock.expectOne(`${apiUrl}/GetAll`);
    expect(req.request.method).toBe('GET');
    req.flush({ success: true, data: mockCategories });
  });
 
  // TEST 2: Get category by ID
  it('should get category by ID', () => {
    const mockCategory = {
      id: 1,
      code: 'CAT01',
      name: 'Electronics',
    } as Category;
 
    service.getById(1).subscribe((response) => {
      expect(response.data).toEqual(mockCategory);
    });
 
    const req = httpMock.expectOne(`${apiUrl}/GetById/1`);
 
    expect(req.request.method).toBe('GET');
 
    req.flush({
      success: true,
      data: mockCategory,
    });
  });
 
  // TEST 3: Create category
  it('should create a new category', () => {
    const newCategory = {
      code: 'CAT03',
      name: 'Stationery',
    } as Category;
 
    service.create(newCategory).subscribe((response) => {
      expect(response.data).toEqual(newCategory);
    });
 
    const req = httpMock.expectOne(`${apiUrl}/Create`);
 
    expect(req.request.method).toBe('POST');
    expect(req.request.body).toEqual(newCategory);
 
    req.flush({
      success: true,
      data: newCategory,
    });
  });
 
  // TEST 4: Update category
  it('should update an existing category', () => {
    const updatedCategory = {
      code: 'CAT01',
      name: 'Updated Electronics',
    } as Category;
 
    service.update(1, updatedCategory).subscribe((response) => {
      expect(response).toBe(true);
    });
 
    const req = httpMock.expectOne(`${apiUrl}/Update/1`);
 
    expect(req.request.method).toBe('PUT');
    expect(req.request.body).toEqual(updatedCategory);
 
    req.flush(true);
  });
 
  // TEST 5: Get paginated categories
  it('should get paginated categories with filters', () => {
    const filter: CategoryFilter = {
      code: 'CAT',
      name: 'Electronics',
      isactive: true,
      pageNumber: 1,
      pageSize: 10,
    };
 
    const mockPagedResult = {
      data: [
        {
          id: 1,
          code: 'CAT01',
          name: 'Electronics',
          isactive: true,
        },
      ],
      totalRecords: 1,
    };
 
    service.getPaged(filter).subscribe((response) => {
      expect(response.success).toBe(true);
      expect(response.data).toEqual(mockPagedResult);
    });
 
    const req = httpMock.expectOne(
      (request) => request.url === `${apiUrl}/GetAllPaged`,
    );
 
    expect(req.request.method).toBe('GET');
    expect(req.request.params.get('code')).toBe('CAT');
    expect(req.request.params.get('name')).toBe('Electronics');
    expect(req.request.params.get('isactive')).toBe('true');
    expect(req.request.params.get('pageNumber')).toBe('1');
    expect(req.request.params.get('pageSize')).toBe('10');
 
    // Return the same data that the test expects.
    req.flush({
      success: true,
      data: mockPagedResult,
    });
  });
 
  // TEST 6: Get paginated categories with empty filters
  it('should support empty category filters', () => {
    const filter = {
      code: '',
      name: '',
      pageNumber: 1,
      pageSize: 10,
      isactive: true,
    } as CategoryFilter;
 
    service.getPaged(filter).subscribe();
 
    const req = httpMock.expectOne(
      (request) => request.url === `${apiUrl}/GetAllPaged`,
    );
 
    expect(req.request.params.get('code')).toBe('');
    expect(req.request.params.get('name')).toBe('');
    expect(req.request.params.get('isactive')).toBe('true');
 
    req.flush({
      success: true,
      data: {
        items: [],
        totalCount: 0,
        pageNumber: 1,
        pageSize: 10,
      },
    });
  });
});
 
 