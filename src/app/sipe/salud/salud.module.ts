import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';

import { SaludRoutingModule } from './salud-routing.module';
import { SaludComponent } from './salud.component';
import { AddSaludComponent } from './add-salud/add-salud.component';
import { ListSaludComponent } from './list-salud/list-salud.component';
import { EditSaludComponent } from './edit-salud/edit-salud.component';

import { HttpClientModule } from '@angular/common/http';
import { FormsModule, ReactiveFormsModule } from '@angular/forms';
import { RouterModule } from '@angular/router';
import { SharedModule } from 'src/app/shared/shared.module';

@NgModule({
  declarations: [
    SaludComponent,
    AddSaludComponent,
    ListSaludComponent,
    EditSaludComponent
  ],
  imports: [
    CommonModule,
    SaludRoutingModule,
    //
    SharedModule,
    FormsModule,
    ReactiveFormsModule,
    HttpClientModule,
    RouterModule,
  ]
})
export class SaludModule { }
