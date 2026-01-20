import { Component } from '@angular/core';
import { MatTableDataSource } from '@angular/material/table';
import { ServehicularService } from '../service/servehicular.service';
import { HasPermisoService } from 'src/app/shared/directives/has-permiso.service';

declare var $: any;

@Component({
  selector: 'app-list-servicios',
  templateUrl: './list-servicios.component.html',
  styleUrls: ['./list-servicios.component.scss']
})
export class ListServiciosComponent {

  public vehiculosList: any = [];
  dataSource!: MatTableDataSource<any>;

  public showFilter = false;
  public searchDataValue = '';
  public lastIndex = 0;
  public pageSize = 10;
  public totalData = 0;
  public skip = 0;
  public limit: number = this.pageSize;
  public pageIndex = 0;
  public serialNumberArray: Array<number> = [];
  public currentPage = 1;
  public pageNumberArray: Array<number> = [];
  public pageSelection: Array<any> = [];
  public totalPages = 0;

  public vehiculos_generals: any = [];
  public vehiculo_selected: any;

  constructor(
    public VehicularServices: ServehicularService,
    public hasPermiso: HasPermisoService,
  ) {

  }

  ngOnInit() {
    this.getTableData();
  }
  ngAfterViewInit(): void {
    this.hasPermiso.renderPluggingsDataTables();
  }
  private getTableData(): void {
    this.vehiculosList = [];
    this.serialNumberArray = [];

    this.VehicularServices.listServicio().subscribe((resp: any) => {

      console.log(resp);

      this.totalData = resp.servicios.data.length;
      this.vehiculos_generals = resp.servicios.data;
      this.getTableDataGeneral();

      this.dataSource = new MatTableDataSource<any>(this.vehiculosList);
      this.calculateTotalPages(this.totalData, this.pageSize);
    })
  }

  servicioVehicular(tipo: string) { /**
     * solicitar servicio de motor / llantas
     */
    let formdata = new FormData();

    formdata.append("tipo_servicio", tipo);
    formdata.append("km_registrado", this.vehiculo_selected.kilometraje_total);
    formdata.append("estado_servicio", "Pendiente");
    formdata.append("id_registros_vehicular", this.vehiculo_selected.id_registros_vehicular);

    console.log(formdata.get("id_registros_vehicular"));
    console.log(this.vehiculo_selected.id_registros_vehicular);


    this.VehicularServices.storeServicio(formdata).subscribe((resp: any) => {
      console.log(resp);

    });
  }


  getTableDataGeneral() {
    this.vehiculosList = [];
    this.serialNumberArray = [];
    this.vehiculos_generals.map((res: any, index: number) => {
      const serialNumber = index + 1;
      if (index >= this.skip && serialNumber <= this.limit) {

        this.vehiculosList.push(res);
        this.serialNumberArray.push(serialNumber);
      }
    });
  };

  selectUsuario(vehiculo: any) {
    this.vehiculo_selected = vehiculo;
  }

  deleteUsuario() {
    this.VehicularServices.deleteServicio(this.vehiculo_selected.id_servicios_vehicular).subscribe((resp: any) => {
      console.log(resp);
      let INDEX = this.vehiculosList.findIndex((item: any) => item.id_servicios_vehicular == this.vehiculo_selected.id_servicios_vehicular);
      if (INDEX != -1) {
        this.vehiculosList.splice(INDEX, 1);
        $('#delete_serve_vehic').hide();
        $("#delete_serve_vehic").removeClass("show");
        $(".modal-backdrop").remove();
        $("body").removeClass();
        $("body").removeAttr("style");

        this.vehiculo_selected = null;
      }
    });
  }

  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  public searchData(value: any): void {
    this.dataSource.filter = value.trim().toLowerCase();
    this.vehiculosList = this.dataSource.filteredData;
  }

  public sortData(sort: any) {
    const data = this.vehiculosList.slice();

    if (!sort.active || sort.direction === '') {
      this.vehiculosList = data;
    } else {
      this.vehiculosList = data.sort((a: any, b: any) => {
        // eslint-disable-next-line @typescript-eslint/no-explicit-any
        const aValue = (a as any)[sort.active];
        // eslint-disable-next-line @typescript-eslint/no-explicit-any
        const bValue = (b as any)[sort.active];
        return (aValue < bValue ? -1 : 1) * (sort.direction === 'asc' ? 1 : -1);
      });
    }
  }

  public getMoreData(event: string): void {
    if (event == 'next') {
      this.currentPage++;
      this.pageIndex = this.currentPage - 1;
      this.limit += this.pageSize;
      this.skip = this.pageSize * this.pageIndex;
      this.getTableDataGeneral();
    } else if (event == 'previous') {
      this.currentPage--;
      this.pageIndex = this.currentPage - 1;
      this.limit -= this.pageSize;
      this.skip = this.pageSize * this.pageIndex;
      this.getTableDataGeneral();
    }
  }

  public moveToPage(pageNumber: number): void {
    this.currentPage = pageNumber;
    this.skip = this.pageSelection[pageNumber - 1].skip;
    this.limit = this.pageSelection[pageNumber - 1].limit;
    if (pageNumber > this.currentPage) {
      this.pageIndex = pageNumber - 1;
    } else if (pageNumber < this.currentPage) {
      this.pageIndex = pageNumber + 1;
    }
    this.getTableDataGeneral();
  }

  public PageSize(): void {
    this.pageSelection = [];
    this.limit = this.pageSize;
    this.skip = 0;
    this.currentPage = 1;
    this.searchDataValue = '';
    this.getTableDataGeneral();
  }

  private calculateTotalPages(totalData: number, pageSize: number): void {
    this.pageNumberArray = [];
    this.totalPages = totalData / pageSize;
    if (this.totalPages % 1 != 0) {
      this.totalPages = Math.trunc(this.totalPages + 1);
    }
    /* eslint no-var: off */
    for (var i = 1; i <= this.totalPages; i++) {
      const limit = pageSize * i;
      const skip = limit - pageSize;
      this.pageNumberArray.push(i);
      this.pageSelection.push({ skip: skip, limit: limit });
    }
  }

  selectsolicitud(vehivulo: any) {
    this.vehiculo_selected = vehivulo;
  }

}
