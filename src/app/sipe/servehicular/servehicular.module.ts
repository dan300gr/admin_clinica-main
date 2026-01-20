import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';

import { ServehicularRoutingModule } from './servehicular-routing.module';
import { ServehicularComponent } from './servehicular.component';
import { AddServehicularComponent } from './add-servehicular/add-servehicular.component';
import { EditServehicularComponent } from './edit-servehicular/edit-servehicular.component';
import { ListServehicularComponent } from './list-servehicular/list-servehicular.component';

import { HttpClientModule } from '@angular/common/http';
import { FormsModule, ReactiveFormsModule } from '@angular/forms';
import { RouterModule } from '@angular/router';
import { SharedModule } from 'src/app/shared/shared.module';

import { MatAutocompleteModule } from '@angular/material/autocomplete' ;
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatInputModule } from '@angular/material/input';
import { ListServiciosComponent } from './list-servicios/list-servicios.component';

@NgModule({
  declarations: [
    ServehicularComponent,
    AddServehicularComponent,
    EditServehicularComponent,
    ListServehicularComponent,
    ListServiciosComponent
  ],
  imports: [
    CommonModule,
    ServehicularRoutingModule,
    //
    SharedModule,
    FormsModule,
    ReactiveFormsModule,
    HttpClientModule,
    RouterModule,
    //
    MatAutocompleteModule,
    MatFormFieldModule,
    MatInputModule
  ]
})
export class ServehicularModule { }
