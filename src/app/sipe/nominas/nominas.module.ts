import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';

import { NominasRoutingModule } from './nominas-routing.module';
import { NominasComponent } from './nominas.component';
import { AddNominaComponent } from './add-nomina/add-nomina.component';
import { ListNominaComponent } from './list-nomina/list-nomina.component';
import { EditNominaComponent } from './edit-nomina/edit-nomina.component';
import { HttpClientModule } from '@angular/common/http';
import { FormsModule, ReactiveFormsModule } from '@angular/forms';
import { RouterModule } from '@angular/router';
import { SharedModule } from 'src/app/shared/shared.module';

import { MatAutocompleteModule } from '@angular/material/autocomplete' ;
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatInputModule } from '@angular/material/input';



@NgModule({
  declarations: [
    NominasComponent,
    AddNominaComponent,
    ListNominaComponent,
    EditNominaComponent
  ],
  imports: [
    CommonModule,
    NominasRoutingModule,
    SharedModule,
    //
    FormsModule,
    ReactiveFormsModule,
    HttpClientModule,
    RouterModule,
    MatAutocompleteModule,
    MatFormFieldModule,
    MatInputModule
  ]
})
export class NominasModule { }
