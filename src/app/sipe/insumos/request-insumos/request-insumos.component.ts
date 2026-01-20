import { Component } from '@angular/core';
import { SalaService } from '../../sala/service/sala.service';
import { MatSelectChange } from '@angular/material/select';
import { InsumosService } from '../service/insumos.service';
import { MatTableDataSource } from '@angular/material/table';

declare var $: any;

@Component({
  selector: 'app-request-insumos',
  templateUrl: './request-insumos.component.html',
  styleUrls: ['./request-insumos.component.scss']
})
export class RequestInsumosComponent {

  public USER: any = localStorage.getItem("user");
  public user: any;
  public id_usuario: string = "";

  public selectedId: string = "";
  public observacion: string = "";
  public insumos_config: any[] = [];
  public insumoCantidad: any;
  public tipo_inventario: string = '';
  public fecha_inicial: string = "";
  public hora_inicial: string = "";
  public hora_final: string = "";

  public text_validation: string | null = null;
  public valid_form_success: string | null = null;
  public valid_form: boolean | null = null;

  cargando: boolean = true;
  max = 0;

  constructor(
    private extraccionService: InsumosService,
    private salaService: SalaService,
  ) {

    let USER = localStorage.getItem("user");
    this.user = JSON.parse(USER ? USER : '');
    this.id_usuario = this.user.id;

    const now = new Date();
    this.fecha_inicial = now.toISOString().slice(0, 10); // yyyy-mm-dd
    this.hora_inicial = now.toTimeString().slice(0, 5); // hh:mm
    this.hora_final = now.toTimeString().slice(0, 5); // hh:mm
  }
  
  ngOnInit() {
    // Simulate fetching insumos configuration from a service
    this.config();
    this.getTableData();

  }
  
  public getInsumoNombres(data: any): string {
    return data?.objetos_sustraidos?.data
      ?.map((obj: any) => obj.resguardo.objeto_inventario.nombre_insumo)
      .join(', ') || '';
  }
  public getInsumoCantidad(data: any): string {
    return data?.objetos_sustraidos?.data
      ?.map((obj: any) => obj.cantidad)
      .join(', ') || '';
  }



  config() {
    this.salaService.listConfig().subscribe((resp: any) => {
      console.log(resp.insumos);
      // this.selectedId = resp.insumos[0].nombre_insumo;
      this.insumos_config = resp.insumos;
      this.cargando = false; // Ya llegó el valor
    }, error => {
      this.cargando = false; // También ocultar el spinner si hay error
    });
  }

  save() {

    if (this.insumoCantidad > this.max) return;

    let formdata = new FormData();
    formdata.append("tipo_inventario", this.tipo_inventario || "");
    formdata.append("insumo_id", this.selectedId);
    formdata.append("observacion", this.observacion);
    formdata.append("cantidad", this.insumoCantidad);
    formdata.append("fecha_inicial", this.fecha_inicial);
    formdata.append("hora_inicial", this.hora_inicial);
    formdata.append("hora_final", this.hora_final);
    formdata.append("id_usuario", this.id_usuario);

    // formdata.append("estado_rol_reporte", this.estado_rol_reporte);
    this.text_validation = null;
    this.extraccionService.storeExtraccion(formdata).subscribe((resp: any) => {
      console.log(resp);

      if (resp.message == 403) {
        this.text_validation = resp.message_text;
      }
      this.valid_form_success = "Se guardó con exitó el comunciado!";

      this.fecha_inicial = "";
      this.hora_inicial = "";
      this.observacion = "";
      this.insumoCantidad = "";
      this.tipo_inventario = '';
      this.selectedId = "";
      this.hora_final = "";

    });
  }


  onInsumoSelected(event: MatSelectChange) {
    // this.insumos[i] = event.target.value;
    // console.log(this.insumos);
    // console.log(this.involucradoEnPantalla());
    const selected = this.insumos_config[parseInt(event.value)];
    this.max = selected ? selected.cantidad : 0;
    this.selectedId = selected.id_reporte_resguardo;
    console.log(`Insumo seleccionado: ${event.value}`);
    console.log(`Cantidad máxima: ${this.max}`);


  }

  disabled() {
    this.valid_form_success = null;
    this.text_validation = null;
  }



  public inventarioList: any = [];
  dataSource!: MatTableDataSource<any>;
  
  public es_directivo = false;
  public list_propios: boolean = false;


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

  public inventario_generals: any = [];
  public inventario_selected: any;

  public insumo_selected: any; //modal


  private getTableData(): void {
    this.inventarioList = [];
    this.serialNumberArray = [];

    this.extraccionService.listExtraccionCommon(this.user.id).subscribe((resp: any) => {

      console.log(resp.reporte.data);

      this.es_directivo = resp.directivo;
      this.totalData = resp.reporte.data.length;
      this.inventario_generals = resp.reporte.data.filter(
        (element: any) => element.objetos_sustraidos.data[0]?.resguardo.tipo_resguardo == "1"
      );
      this.getTableDataGeneral();

      this.dataSource = new MatTableDataSource<any>(this.inventarioList);
      this.calculateTotalPages(this.totalData, this.pageSize);
    })
  }

  getTableDataGeneral() {
    this.inventarioList = [];
    this.serialNumberArray = [];
    this.inventario_generals.map((res: any, index: number) => {
      const serialNumber = index + 1;
      if (index >= this.skip && serialNumber <= this.limit) {

        this.inventarioList.push(res);
        this.serialNumberArray.push(serialNumber);
      }
    });
  };

  //eliminar
  selectInventario(inventario: any) {
    this.inventario_selected = inventario;
  }

  //ver insumos
  selectinsumos(insumos: any) {
    this.insumo_selected = insumos;
  }

  deleteUsuario() {
    this.extraccionService.deleteExtraccion(this.inventario_selected.id_reporte_extraccion).subscribe((resp: any) => {
      console.log(resp);
      let INDEX = this.inventarioList.findIndex((item: any) => item.id_reporte_extraccion == this.inventario_selected.id_reporte_extraccion);
      if (INDEX != -1) {
        this.inventarioList.splice(INDEX, 1);
        $('#delete_user').hide();
        $("#delete_user").removeClass("show");
        $(".modal-backdrop").remove();
        $("body").removeClass();
        $("body").removeAttr("style");

        this.inventario_selected = null;
      }
    });
  }

  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  public searchData(value: any): void {
    this.dataSource.filter = value.trim().toLowerCase();
    this.inventarioList = this.dataSource.filteredData;
  }

  public sortData(sort: any) {
    const data = this.inventarioList.slice();

    if (!sort.active || sort.direction === '') {
      this.inventarioList = data;
    } else {
      this.inventarioList = data.sort((a: any, b: any) => {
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

  getEstadoTexto(estado: any): string {
    switch (estado) {
      case '1':
        return 'Inventariado';
      case '2':
        return 'Solicitud';
      case '3':
        return 'Resguardado';
      default:
        return 'Desconocido';
    }
  }

}
