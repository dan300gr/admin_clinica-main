import { Component } from '@angular/core';
import { MatTableDataSource } from '@angular/material/table';
import { InventarioService } from '../service/inventario.service';
import { routes } from 'src/app/shared/routes/routes';

declare var $: any;

@Component({
  selector: 'app-list-inventario',
  templateUrl: './list-inventario.component.html',
  styleUrls: ['./list-inventario.component.scss']
})
export class ListInventarioComponent {
  public routes = routes;

}
