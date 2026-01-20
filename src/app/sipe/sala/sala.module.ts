import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';

import { SalaRoutingModule } from './sala-routing.module';
import { SalaComponent } from './sala.component';
import { AddSalaComponent } from './add-sala/add-sala.component';
import { AddSalaVisitasComponent } from './add-sala-visitas/add-sala-visitas.component';
import { EditSalaComponent } from './edit-sala/edit-sala.component';
import { ListSalaComponent } from './list-sala/list-sala.component';

import { HttpClientModule } from '@angular/common/http';
import { FormsModule, ReactiveFormsModule } from '@angular/forms';
import { RouterModule } from '@angular/router';
import { SharedModule } from 'src/app/shared/shared.module';
import { MatAutocompleteModule } from '@angular/material/autocomplete';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatInputModule } from '@angular/material/input';
import { MatProgressSpinnerModule } from '@angular/material/progress-spinner';
import { AddVisitasComponent } from './add-visitas/add-visitas.component';
// import { VisitasModule } from '../visitas/visitas.module';

@NgModule({
  declarations: [
    SalaComponent,
    AddSalaComponent,
    AddSalaVisitasComponent,
    EditSalaComponent,
    ListSalaComponent,
    // add-visitas agregado
    // Importa el componente si no está importado arriba:
    // import { AddVisitasComponent } from './add-visitas/add-visitas.component';
    AddVisitasComponent
  ],
  imports: [
    CommonModule,
    SalaRoutingModule,
    //
    SharedModule,
    FormsModule,
    ReactiveFormsModule,
    HttpClientModule,
    RouterModule,
    MatAutocompleteModule,
    MatFormFieldModule,
    MatInputModule,
    MatProgressSpinnerModule,
    // VisitasModule
  ],
  exports: [
    SalaComponent,
    AddSalaComponent,
    AddSalaVisitasComponent,
    EditSalaComponent,
    ListSalaComponent,
    AddVisitasComponent
  ]
})
export class SalaModule { }
