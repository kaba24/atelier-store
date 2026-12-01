import { Routes } from '@angular/router';
import { CatalogComponent } from './components/catalog/catalog.component';
import { ProductDetailComponent } from './components/product-detail/product-detail.component';

export const routes: Routes = [
  { path: '', component: CatalogComponent },
  { path: 'products/:slug', component: ProductDetailComponent },
  { path: '**', redirectTo: '' }
];
