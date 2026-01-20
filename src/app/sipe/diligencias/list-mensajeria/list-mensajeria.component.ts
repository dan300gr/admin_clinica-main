import { Component } from '@angular/core';
import { MatTableDataSource } from '@angular/material/table';
import { DiligenciasService } from '../service/diligencias.service';
import { MatDatepickerInputEvent } from '@angular/material/datepicker';
import { EstadoreporteService } from '../../service/estadoreporte.service';
import { DateAdapter } from '@angular/material/core';

@Component({
  selector: 'app-list-mensajeria',
  templateUrl: './list-mensajeria.component.html',
  styleUrls: ['./list-mensajeria.component.scss'],

})
export class ListMensajeriaComponent {
  public coord_rutas_list: any;
  public marcadores: { lat: number; lng: number }[] = []; // se compone de origin y destination
  public rutas: { puntoA: any, puntoB: any }[] = []; // se compone de marcadores

  public markerOptions: { color: string, weight: string }[] = [];
  polylineColors: string[] = [
    "#4285F4", // Google Blue
    // "#34A853", // Google Green

    "#FBBC05", // Google Yellow
    "#EA4335", // Google Red
    "#9C27B0", // Purple
    "#00B8D4", // Cyan
    "#FF7043", // Orange
    // "#8BC34A", // Light Green
    "#F06292", // Pink
    "#FFD600"  // Bright Yellow
  ];
  // public routeOptions: google.maps.DirectionsRendererOptions = {
  //   draggable: false,
  //   suppressMarkers: true,
  //   polylineOptions: {
  //     strokeColor: this.polylineColors[0],
  //     strokeWeight: 4,
  //     strokeOpacity: .5
  //   }
  // }

  center: google.maps.LatLngLiteral = { lat: 19.0453806, lng: -98.1892779 };
  zoom = 12;
  display!: google.maps.LatLngLiteral;

  origin: google.maps.LatLngLiteral[] = [];
  destination: google.maps.LatLngLiteral[] = [];
  directionsResults: google.maps.DirectionsResult[] = [];

  routeInfo: {
    distance: string,
    duration: string,
    start: string,
    end: string,
    // estado
  }[] = [];


  public fecha_final: string = new Date().toISOString();
  public ban_iniciado_diligencia: boolean[] = [];
  public ban_finalizado_diligencia: boolean[] = [];
  verFinalizan: boolean = true;

  diliData: any;
  user: any;
  style_diligencia_ruta: {
    id_diligencia: number[],
    ruta: google.maps.DirectionsResult[],
    estado: string[],
    color: string[],
    opacidad: number[],
    peso: number[],
    hora: string[],
  } = {
      id_diligencia: [],
      ruta: [],
      estado: [],
      color: [],
      opacidad: [],
      peso: [],
      hora: [],

    };
  observacion: string[] = [];
  observacionShow: string[] = [];

  selectedFilter: any[3] = [];
  filtro_pendiente: string[] = ["", "", ""];

  estados_reportes: any;
  aprobados_ban: any[] = [];
  diligencia_aprobada: boolean = false;
  data_rutas: any[] = [];
  constructor(
    public DiligenciaService: DiligenciasService,
    public EstadoReportesServices: EstadoreporteService,

  ) {
  }

  ngOnInit() {
    this.user = this.DiligenciaService.authservice.user;

    this.DiligenciaService.listDiligencia().subscribe((resp: any) => {
      this.diliData = resp.reporte.data;
      this.estados_reportes = this.diliData.map((item: any) => item.estado_reporte).filter((item: any) => !item.subproceso).some((item: any) => item.estado_reporte === 'Aprobado'); // // devuelve true si hay un estado reporte de la diligencia (o sea sin subproceso porque si no sería ruta)
      console.log(this.estados_reportes);
      this.onDateSelected();
      // console.log(this.diliData.filter((c: any) => c.tipo_diligencia == 'Mensajeria'));
      // /** aprobados serán arrays anidados */
      // let aprobados = this.estados_reportes.map((element: any) => element.filter((item: any) =>
      //   item.estado_reporte === 'Aprobado')).filter((item: any) => item.length > 0);

      // /** para quitar las anidaciones */
      // aprobados.forEach((element: any) => {
      //   element.forEach((item: any) => {
      //     this.aprobados_ban.push((item.observaciones[0]));
      //     /** si encuentra una mensajería aprobada pero que no tenga subproceso (o sea que es la diligencia, no la ruta) lo vuelve true y entonces ya aparece el botón para iniciar */
      //     if (!this.diligencia_aprobada) this.diligencia_aprobada = item.estado_reporte == 'Aprobado' && !item.subproceso;
      //     /** el if de arriba también se puede hacer con el primer estado_reporte de la diligencia,
      //      * ya que siempre será el de la diligencia, no de las rutas, porque para haber estados reportes
      //      * de las rutas primero tiene que haber uno de la diligencia como 'Aprobado'.
      //      * Así también se puede borrar el ciclo anidado y la propiedad aprobados_ban */
      //   });
      // });

    });


  }

  // ir: id de la ruta, i: id de la diligencia, estado: Iniciado/Finalizado
  cambiaEstadoDiligencia(i: number, ir: number, estado: string) {


    Array.from(document.getElementsByClassName("observacion")).forEach((element: any, idx: number) => {
      console.log(element.value);
      this.observacion[idx] = element.value;
      console.log(this.observacion);
      if (idx == ir) element.value = ""; // limpiar la observacion de la ruta que se acaba de cambiar de estado
    });

    let data = {
      id_rol_reporte: this.diliData[i].id_rol_reporte,
      id_usuario: this.user.id,
      estado_reporte: estado,
      subproceso: ir,
      observaciones: this.observacion[ir],
    };
    console.log(this.diliData[i], data);

    this.EstadoReportesServices.storeEstado(data).subscribe((resp: any) => {
      console.log(resp);

      if (resp.message == 403) {
        console.log(resp.message_text);
      }// else {
      //   this.text_validation_success = "Se notificó tu observación";

      //   this.tipo_estado = "";
      //   this.observaciones = "";
      // }
    });

    if (!this.ban_finalizado_diligencia[ir]) {
      this.ban_finalizado_diligencia[ir] = true;
      this.ban_iniciado_diligencia[ir] = true;
    } else {
      this.ban_iniciado_diligencia[ir] = false;
    }

    this.style_diligencia_ruta.estado[ir] = estado;
    // this.observacion[ir] = ;
    this.observacionShow[ir] = this.observacion[ir];
    // this.observacion[ir] = "";
    this.cambiaAparienciaRuta(estado, ir);
  }

  cambiaAparienciaRuta(estado: string, ir: number) {
    if (estado == "Procesando") {
      this.markerOptions.push({ color: '', weight: '' });
      this.style_diligencia_ruta.opacidad[ir] = 1;
      this.style_diligencia_ruta.peso[ir] = 7;
    } else if (estado == "Finalizado") {
      // console.log(ir);
      // console.log(estado);
      // console.log(this.markerOptions);
      this.style_diligencia_ruta.color[ir] = "#4CAF50"; // Verde success
      this.markerOptions[ir].color = "#fff";
      this.markerOptions[ir].weight = "bold";
    }
    // console.log(this.markerOptions);

  }

  onDateSelected() {
    this.reset();
    this.diliData.map((dili: any, indice: number) => {
      let opFecha = new Date(this.verFinalizan ? dili.rolreporte.fecha.fecha_inicial : dili.rolreporte.fecha.fecha_final);

      // console.log("op" + opFecha);
      // console.log("this: " + this.fecha_final);

      if ((opFecha.toDateString().substring(0, 10) == new Date(this.fecha_final).toDateString().substring(0, 10)

        // && new Date(dili.rolreporte.fecha.fecha_final).toISOString().substring(0, 10) >= new Date(this.fecha_final).toISOString().substring(0, 10))
        && dili.tipo_diligencia == "Mensajeria")) {
        console.log(new Date(this.fecha_final).toISOString());

        // muestra el botón correcto segun el estado de la ruta Iniciado/Finalizado 
        if (dili.estado_reporte.length != 0) { // determina si han habido cambios de estado, o sea si eso es mayor que 0 items
          for (const item of dili.estado_reporte) { // recorre cada uno
            let idRuta = 0;

            if (!item.subproceso) {



            //   // HICE QUE SI NO HAY SUBPROCESO EN ESTADO_REPORTE, ES PORQUE EL ESTADO_REPORTE ES DE LA DILIGENCIA, NO DE UNA RUTA Y
            //   // EN ESE CASO TIENE QUE VER QUE EL ESTADO DE LA DILIGENCIA DE MENSAJERIA (OBVIO) DE LA FECHA INDICADA SEA 'APROBADO'


            this.diligencia_aprobada = item.estado_reporte === 'Aprobado';
            console.log(this.diligencia_aprobada, item.estado_reporte, item.subproceso);
            //   this.style_diligencia_ruta.estado[idRuta] = item.estado_reporte;
            }// else {
            if (item.subproceso) {
              idRuta = item.subproceso; //observaciones.split(dili.rolreporte.created_at);
              this.style_diligencia_ruta.estado[idRuta] = item.estado_reporte;

              /* la posición 0 de observaciones siempre es el numero de ruta. Ese mismo
                numero de ruta corresponde a su posición en /ban_estado_diligencia/
                (para cambiar el boton dependiendo del estado)
                // NOTA: si es true, es porque antes ya había aparecido esa misma ruta con
                    el estado Iniciado, por lo que si volvió a aparecer, solo significa que
                    ahora su estado es Finalizado. Debe pasar a false de nuevo
              */
              if (this.ban_finalizado_diligencia[idRuta]
                || this.style_diligencia_ruta.estado[idRuta] === 'Aprobado') {

                this.ban_iniciado_diligencia[idRuta] = false;
              } else {
                this.ban_finalizado_diligencia[idRuta] = true;
                this.ban_iniciado_diligencia[idRuta] = true;
              }

              this.observacion[idRuta] = item.observaciones; // observaciones del estado reporte de la ruta
              this.observacionShow[idRuta] = item.observaciones;
              // dili.estado_reporte?.estado_reporte.ForEach((id: number) => {
              //   listnumRuta.push(idRuta[0]);
              //   SetnumRuta = new Set(listnumRuta);
              // });
              setTimeout(() => {

                this.cambiaAparienciaRuta(item.estado_reporte, idRuta);
              }, 9);
            }
          }
        }

        // dili es cada diligencia
        // var rutas = dili.coord_rutas.split("|"); // array de cada ruta

        console.log(dili.rutas);
        console.log(dili);

        var rutas = dili.rutas.map((ruta: any) => JSON.parse(ruta.data_ruta));

        rutas.forEach((ruta: any, i: number) => {

          const leg = ruta.routes[0].legs[0];
          this.data_rutas.push(ruta);

          // const esUltimo = i === rutas.length - 1;
          // if (esUltimo) {
          this.origin.push(leg.start_location);
          this.destination.push(leg.end_location);
          this.directionsResults.push(ruta);
          this.zoom = 52;
          // }



          this.rutas.push({ puntoA: leg.start_location, puntoB: leg.end_location });
          this.routeInfo.push({
            distance: leg.distance?.text || '',
            duration: leg.duration?.text || '',
            start: leg.start_address || '',
            end: leg.end_address || ''
          });

          // idear/optimizar mejor:
          if (dili.estado_reporte.length >= 1 && this.diligencia_aprobada) {
            this.style_diligencia_ruta?.estado.push('Aprobado');
          }
          this.style_diligencia_ruta?.id_diligencia.push(indice);
          this.style_diligencia_ruta?.hora.push(dili.hora_inicial);
        });
        // var rutas = rutas.map((ruta: string) => ruta);
        // var coords = rutas.map((ruta: string) => ruta.split("/"));
        // // console.log(rutas);
        // // console.log(rutas);
        // console.log(coords);

        // coords.forEach((coord: string[], in_ru: number) => {
        //   // this.origin = [];
        //   // this.destination = [];
        //   coord.forEach((c: string, idx: number) => {
        //     const lat = parseFloat(c.split(",")[0]);
        //     const lng = parseFloat(c.split(",")[1]);
        //     // console.log("antes de entrar al if" + idx);

        //     if (idx === 0) {
        //       // setTimeout(() => {

        //       this.origin.push({ lat, lng });
        //       // }, 1000);
        //       this.marcadores[0] = { lat: lat, lng: lng };
        //     } else {
        //       // setTimeout(() => {

        //       this.destination.push({ lat, lng });
        //       // }, 1000);
        //       this.calculateRoute();


        //       this.style_diligencia_ruta?.id_diligencia.push(indice);
        //       this.style_diligencia_ruta?.hora.push(dili.hora_inicial);


        //       this.marcadores[1] = { lat: lat, lng: lng };
        //       this.rutas.push({ puntoA: this.marcadores[0], puntoB: this.marcadores[1] });
        //     }
        //     // console.log(this.origin.length);
        //     // console.log(this.destination.length);
        //   })
        // })
      }
    });
    console.log(this.directionsResults);


  }


  public onMapClick(event: google.maps.MapMouseEvent) {
    // const clicked = event.latLng?.toJSON();
    // if (!clicked) return;

    // if (!this.origin) {
    //   this.origin = clicked;
    // } else if (!this.destination) {
    //   this.destination = clicked;
    //   this.calculateRoute();
    // }
  }



  public calculateRoute() {
    if (!this.origin || !this.destination) return;

    const directionsService = new google.maps.DirectionsService();

    directionsService.route(
      {
        origin: this.origin[this.origin.length - 1],
        destination: this.destination[this.destination.length - 1],
        travelMode: google.maps.TravelMode.DRIVING
      },
      (result, status) => {
        if (status === 'OK' && result) {
          this.style_diligencia_ruta?.ruta.push(result);
          console.log(this.style_diligencia_ruta);

          this.directionsResults.push(result);

          const leg = result.routes[0].legs[0];

          this.routeInfo.push({
            distance: leg.distance?.text || '',
            duration: leg.duration?.text || '',
            start: leg.start_address || '',
            end: leg.end_address || ''
          });
        } else {
          console.error('Error al calcular ruta:', status);
        }
      }
    );
  }

  /** FILTROS DE BÚSQUEDA */
  filtrar(idx: number) {

    if (idx == 0) {
      this.filtro_pendiente[0] = this.selectedFilter[idx] === 'todas' ? "" : "Pendiente";
    } else if (idx == 1) {
      this.filtro_pendiente[1] = this.selectedFilter[idx] === 'todas' ? "" : "Procesando";
    } else {
      this.filtro_pendiente[2] = this.selectedFilter[idx] === 'todas' ? "" : "Finalizado";
      console.log(this.filtro_pendiente[2]);
    }
    this.selectedFilter[idx] === 'todas' ? this.selectedFilter[idx] = '' : this.selectedFilter[idx] = 'todas';
  }


  reset() {
    this.origin = [];
    this.destination = [];
    this.directionsResults = [];
    this.routeInfo = [];
    this.style_diligencia_ruta = {
      id_diligencia: [],
      ruta: [],
      estado: [],
      color: [],
      opacidad: [],
      peso: [],
      hora: [],
    };
    this.observacionShow = [];
    this.observacion = [];
    this.ban_iniciado_diligencia = [];
    this.ban_finalizado_diligencia = [];
  }
}
