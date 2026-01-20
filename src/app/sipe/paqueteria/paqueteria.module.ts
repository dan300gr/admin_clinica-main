import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';

import { PaqueteriaRoutingModule } from './paqueteria-routing.module';
import { AddPaqueteriaComponent } from './add-paqueteria/add-paqueteria.component';
import { EditPaqueteriaComponent } from './edit-paqueteria/edit-paqueteria.component';
import { ListPaqueteriaComponent } from './list-paqueteria/list-paqueteria.component';

import { HttpClientModule } from '@angular/common/http';
import { FormsModule, ReactiveFormsModule } from '@angular/forms';
import { RouterModule } from '@angular/router';
import { SharedModule } from 'src/app/shared/shared.module';

import { MatAutocompleteModule } from '@angular/material/autocomplete' ;
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatInputModule } from '@angular/material/input';

@NgModule({
  declarations: [
    AddPaqueteriaComponent,
    EditPaqueteriaComponent,
    ListPaqueteriaComponent
  ],
  imports: [
    CommonModule,
    PaqueteriaRoutingModule,
    SharedModule,
    FormsModule,
    ReactiveFormsModule,
    HttpClientModule,
    RouterModule,
    MatAutocompleteModule,
    MatFormFieldModule,
    MatInputModule
  ]
})
export class PaqueteriaModule {

}
