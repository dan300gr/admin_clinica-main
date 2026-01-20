import { Component, ViewChild, OnInit } from '@angular/core';
import { routes } from 'src/app/shared/routes/routes';
import {
  ApexAxisChartSeries,
  ApexChart,
  ChartComponent,
  ApexDataLabels,
  ApexPlotOptions,
  ApexResponsive,
  ApexXAxis,
  ApexLegend,
  ApexFill,
  ApexGrid,
  ApexStroke,

} from 'ng-apexcharts';
import { Sort } from '@angular/material/sort';
import { forkJoin, of } from 'rxjs';
import { map, catchError } from 'rxjs/operators';
import { DataService } from 'src/app/shared/data/data.service';
import { IncidenciasService } from 'src/app/sipe/incidencias/service/incidencias.service';
import { PermisosService } from 'src/app/sipe/permisos/service/permisos.service';
import { ReclutamientoService } from 'src/app/sipe/reclutamiento/service/reclutamiento.service';
import { ViaticosService } from 'src/app/sipe/viaticos/service/viaticos.service';
import { recentPatients, upcomingAppointments } from 'src/app/shared/models/models';
export type ChartOptions = {
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  series: ApexAxisChartSeries | any;
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  chart: ApexChart | any;
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  dataLabels: ApexDataLabels | any;
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  plotOptions: ApexPlotOptions | any;
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  responsive: ApexResponsive[] | any;
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  xaxis: ApexXAxis | any;
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  legend: ApexLegend | any;
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  fill: ApexFill | any;
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  colors: any;
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  grid: ApexGrid | any;
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  stroke: ApexStroke | any;
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  labels: any;
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
};
interface data {
  value: string;
}




@Component({
  selector: 'app-admin-dashboard',
  templateUrl: './admin-dashboard.component.html',
  styleUrls: ['./admin-dashboard.component.scss'],
})
export class AdminDashboardComponent implements OnInit {
  public routes = routes;
  public selectedValue !: string;
  @ViewChild('chart') chart!: ChartComponent;
  public chartOptionsOne: Partial<ChartOptions>;
  public chartOptionsTwo: Partial<ChartOptions>;

  public recentPatients: Array<recentPatients> = [];
  public upcomingAppointments: Array<upcomingAppointments> = [];

  public user: any;

  // Métricas del Dashboard
  public incidenciasCount: number = 0;
  public permisosCount: number = 0;
  public reclutamientoCount: number = 0;
  public viaticosCount: number = 0;

  // Estado de carga
  public loadingMetrics: boolean = true;
  public errorMetrics: string | null = null;


  constructor(
    public data: DataService,
    public IncidenciasServices: IncidenciasService,
    public PermisosServices: PermisosService,
    public ReclutamientoServices: ReclutamientoService,
    public ViaticosServices: ViaticosService,
  ) {

    let USER = localStorage.getItem("user");
    this.user = JSON.parse(USER ? USER : '');

    this.chartOptionsOne = {
      chart: {
        height: 230,
        type: 'bar',
        stacked: true,
        toolbar: {
          show: false,
        },

      },
      grid: {
        show: true,
        xaxis: {
          lines: {
            show: false
          }
        },
        yaxis: {
          lines: {
            show: true
          }
        },
      },
      responsive: [
        {
          breakpoint: 480,
          options: {
            legend: {
              position: 'bottom',
              offsetX: -10,
              offsetY: 0,
            },
          },
        },
      ],
      plotOptions: {
        bar: {
          horizontal: false,
          columnWidth: '15%',
        },
      },
      dataLabels: {
        enabled: false,
      },
      series: [
        {
          name: 'Male',
          color: '#2E37A4',
          data: [20, 30, 41, 67, 22, 43, 40, 10, 30, 20, 40],
        },
        {
          name: 'Female',
          color: '#00D3C7',
          data: [13, 23, 20, 8, 13, 27, 30, 25, 10, 15, 20],
        },
      ],
      xaxis: {
        categories: [
          'Jan',
          'Feb',
          'Mar',
          'Apr',
          'May',
          'Jun',
          'Jul',
          'Aug',
          'Sep',
          'Oct',
          'Nov',
          'Dec',
        ],
        axisBorder: {
          show: false, // set to false to hide the vertical gridlines
        },
      },
    };
    this.chartOptionsTwo = {
      series: [44, 55, 41, 17],
      chart: {
        type: 'donut',
        height: 200,
        width: 200,
        toolbar: {
          show: false,
        },
      },
      legend: {
        show: false
      },
      plotOptions: {
        bar: {
          horizontal: false,
          columnWidth: '50%'
        },
      },
      dataLabels: {
        enabled: false,
      },
      responsive: [{
        breakpoint: 480,
        options: {
          chart: {
            width: 200
          },
          legend: {
            show: false
          }
        }
      }],
    };
    this.recentPatients = this.data.recentPatients;
    this.upcomingAppointments = this.data.upcomingAppointments;
  }

  ngOnInit(): void {
    // Cargar métricas una vez esté listo el usuario
    this.loadMetrics();
  }

  private isPending(item: any): boolean {
    // Items with an estado_reporte array (general pattern)
    const estados = Array.isArray(item?.estado_reporte) ? item.estado_reporte : [];
    if (estados.length) {
      const ultimo = estados[estados.length - 1]?.estado_reporte;
      // Considerar como no pendientes los estados finales conocidos
      const finales = ['Finalizado', 'Aprobado', 'Cerrada'];
      return !finales.includes(ultimo);
    }

    // Items with estado_rol_reporte (numérico) where '1' normalmente es pendiente
    if (item?.estado_rol_reporte) {
      return String(item.estado_rol_reporte) === '1';
    }

    // Incidencias usan campo estado_incidencia
    if (item?.estado_incidencia) {
      return item.estado_incidencia !== 'Cerrada';
    }

    // Si no hay información, considerarlo pendiente por defecto
    return true;
  }

  private loadMetrics(): void {
    try {
      const USER = localStorage.getItem('user');
      this.user = JSON.parse(USER ? USER : '{}');

      const userId = this.user?.id ?? null;

      const incidencias$ = userId
        ? this.IncidenciasServices.listIncidenciaCommon(userId).pipe(
            map((resp: any) => (resp?.incidencias?.data ?? []).filter((i: any) => this.isPending(i)).length),
            catchError(() => of(0))
          )
        : of(0);

      const permisos$ = userId
        ? this.PermisosServices.listPermisoCommon(userId).pipe(
            map((resp: any) => (resp?.reporte?.data ?? []).filter((i: any) => this.isPending(i)).length),
            catchError(() => of(0))
          )
        : of(0);

      const reclutamiento$ = userId
        ? this.ReclutamientoServices.listReclutamientoCommon(userId).pipe(
            map((resp: any) => (resp?.reporte?.data ?? []).filter((i: any) => this.isPending(i)).length),
            catchError(() => of(0))
          )
        : of(0);

      const viaticos$ = userId
        ? this.ViaticosServices.listViaticoCommon(userId).pipe(
            map((resp: any) => (resp?.gastos?.data ?? resp?.reporte?.data ?? []).filter((i: any) => this.isPending(i)).length),
            catchError(() => of(0))
          )
        : of(0);

      this.loadingMetrics = true;
      forkJoin({ incidencias: incidencias$, permisos: permisos$, reclutamiento: reclutamiento$, viaticos: viaticos$ }).subscribe({
        next: (res) => {
          this.incidenciasCount = res.incidencias;
          this.permisosCount = res.permisos;
          this.reclutamientoCount = res.reclutamiento;
          this.viaticosCount = res.viaticos;
          this.loadingMetrics = false;
          this.errorMetrics = null;
        },
        error: (err) => {
          console.error('Error cargando métricas', err);
          this.errorMetrics = 'Error al cargar métricas';
          this.loadingMetrics = false;
        }
      });
    } catch (e) {
      console.error(e);
      this.errorMetrics = 'Error al iniciar carga';
      this.loadingMetrics = false;
    }
  }

  public sortData(sort?: Sort) {
    const data = this.recentPatients.slice();
    const datas = this.upcomingAppointments.slice();

    if (!sort || !sort.active || sort.direction === '') {
      this.recentPatients = data;
      this.upcomingAppointments = datas;

    } else {
      this.recentPatients = data.sort((a, b) => {
        // eslint-disable-next-line @typescript-eslint/no-explicit-any
        const aValue = (a as any)[sort.active];
        // eslint-disable-next-line @typescript-eslint/no-explicit-any
        const bValue = (b as any)[sort.active];
        return (aValue < bValue ? -1 : 1) * (sort.direction === 'asc' ? 1 : -1);
      });
      this.upcomingAppointments = datas.sort((a, b) => {
        // eslint-disable-next-line @typescript-eslint/no-explicit-any
        const aValue = (a as any)[sort.active];
        // eslint-disable-next-line @typescript-eslint/no-explicit-any
        const bValue = (b as any)[sort.active];
        return (aValue < bValue ? -1 : 1) * (sort.direction === 'asc' ? 1 : -1);
      });
    }
  }
  selecedList: data[] = [
    { value: '2022' },
    { value: '2021' },
    { value: '2020' },
    { value: '2019' },
  ];
}
