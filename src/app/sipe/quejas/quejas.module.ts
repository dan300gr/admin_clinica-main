// quejas/quejas.module.ts
import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';

import { QuejasRoutingModule } from './quejas-routing.module';
import { AddQuejasComponent } from './add-quejas/add-quejas.component';
import { EditQuejasComponent } from './edit-quejas/edit-quejas.component';
import { ListQuejasComponent } from './list-quejas/list-quejas.component';
import { QuejasComponent } from './quejas.component'; 

import { HttpClientModule } from '@angular/common/http';
import { FormsModule, ReactiveFormsModule } from '@angular/forms';
import { RouterModule } from '@angular/router';
import { SharedModule } from 'src/app/shared/shared.module';

import { MatAutocompleteModule } from '@angular/material/autocomplete' ;
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatInputModule } from '@angular/material/input';

@NgModule({
  declarations: [
    QuejasComponent,          
    AddQuejasComponent,
    EditQuejasComponent,
    ListQuejasComponent
  ],
  imports: [
    CommonModule,
    QuejasRoutingModule,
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
export class QuejasModule {}

