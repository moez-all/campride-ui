import { Routes } from '@angular/router';
import { EquipmentComponent } from './components/equipment/equipment.component';

export const routes: Routes = [
  { path: 'sorties/:id', component: EquipmentComponent },
  { path: '', redirectTo: 'sorties/11111111-1111-1111-1111-111111111111', pathMatch: 'full' },
];