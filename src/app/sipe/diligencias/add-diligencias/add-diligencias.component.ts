import { Component } from '@angular/core';
import { DiligenciasService } from '../service/diligencias.service';
import { FormControl } from '@angular/forms';
import { Observable, of } from 'rxjs';
import { map, startWith, debounceTime } from 'rxjs/operators';
import { MatTableDataSource } from '@angular/material/table';

@Component({
  selector: 'app-add-diligencias',
  templateUrl: './add-diligencias.component.html',
  styleUrls: ['./add-diligencias.component.scss']
})
export class AddDiligenciasComponent {
  private _datos_tipo_pago: any;

  get datos_tipo_pago(): any {
    return this._datos_tipo_pago;
  }

  set datos_tipo_pago(value: any) {
    this._datos_tipo_pago = { ...value };
  }

  x = '';


  center: google.maps.LatLngLiteral = { lat: 19.0453806, lng: -98.1892779 };
  zoom = 12;
  display!: google.maps.LatLngLiteral;

  origin: google.maps.LatLngLiteral | null = null;
  destination: google.maps.LatLngLiteral | null = null;
  marcadores: { lat: number; lng: number }[] = []; // se compone de origin y destination
  rutas: { puntoA: any, puntoB: any }[] = []; // se compone de marcadores
  // rutas: any[][] = [];
  directionsResults: google.maps.DirectionsResult | null = null;

  // para guardar las rutas que se van creando en tabla Rutas
  public data_rutas: any[] = [];

  // originMarker!: google.maps.Marker;
  // destinationMarker!: google.maps.Marker;

  routeInfo: { distance: string; duration: string, start: string, end: string }[] = [];

  // map!: google.maps.Map;

  // directionsService!: google.maps.DirectionsService;

  public USER: any = localStorage.getItem("user");
  public user: any;
  public id_usuario: string = "";

  public selectedUser: any;
  public usuarios: any = [];
  public usuariosarray: string[] = [];

  public tipo_diligencia: string = "";
  public otros: string = "";
  public motivo: string = "";
  public observaciones: string[] = [];
  public url_maps: string = "";
  public fecha_inicial: string = "";
  public fecha_final: string = "";
  public hora_inicial: string = "";
  public hora_final: string = "";
  public gasto_gasolina: string = '0';
  public gasto_comidas: number = 0;
  public gasto_hospedaje: number = 0;

  public gasolina: boolean = false;
  public comida: boolean = false;
  public hospedaje: boolean = false;
  public forma_pago_select: string = "";
  public factura: string = "No";
  public rfc: string = "";
  public factura_a: string = "";
  public beneficiario: string = "";
  public banco: string = "";
  public cuenta: string = "";
  public clabe: string = "";

  public involucradosFront: string[] = [''];
  public involucrados: string[] = [];
  public involucradosEnviar: string[] = [];
  public selectAgregar: boolean = false;

  public ajustes: any;

  valid_form: boolean = false;
  valid_form_success: boolean = false;
  text_validation: any = null;

  control: FormControl[] = [new FormControl()];
  filcountries$!: Observable<{ id: number, name: string, app_paterno: string, app_materno: string, puesto: string }[]>;
  public selectedId: string = "";

  markerOptions: google.maps.MarkerOptions = {
    draggable: true,
  };
  routeOptions: google.maps.DirectionsRendererOptions = {
    draggable: true,
    suppressMarkers: true,
    // suppressPolylines: false,
    // polylineOptions: {
    //   draggable: true,
    // },
    // markerOptions: {
    //   draggable: false,
    // }
  }
  i: number = 0;
  constructor(
    public DiligenciaService: DiligenciasService,
  ) {


    let USER = localStorage.getItem("user");
    this.user = JSON.parse(USER ? USER : '');
    this.id_usuario = this.user.id;

    this.gasto_gasolina = '0';
    this.gasto_comidas = 0;
    this.gasto_hospedaje = 0;

  }

  ngOnInit(): void {
    this.DiligenciaService.listConfig().subscribe((resp: any) => {
      this.usuarios = resp.usuarios.data;
      this.ajustes = resp.ajustes;
      console.log(resp);

      // this.dataSource = new MatTableDataSource<any>(this.usuarios);

      this.usuarios.forEach((item: any) => {
        this.usuariosarray.push(
          item.id + ' ' + item.name + ' ' + item.app_paterno
          + ' ' + item.app_materno + ' ' + item.puesto
        );
        console.log(item.puesto);

      });

      console.log(this.usuarios);

    })

    this.filcountries$ = this.control[0].valueChanges.pipe(
      debounceTime(500),
      startWith(''),
      map(val => this._filter(val))
    );


  }

  // CALCULA EL GASTO DE COMIDA
  calculaGasto() {

    if (this.fecha_inicial && this.fecha_final && this.hora_inicial && this.hora_final) {
      setTimeout(() => {
        this.calculaGastoActualizado();
      }, 567);
    } else {
      return;
    }

  }
  calculaGastoActualizado() {
    // const horaSalida = parseInt(this.hora_inicial.split(':')[0], 10);
    // const horaLlegada = parseInt(this.hora_final.split(':')[0], 10);

    this.gasto_comidas = 0;
    this.gasto_hospedaje = 0;

    const [h1, m1] = this.hora_inicial.split(":").map(Number);
    const [h2, m2] = this.hora_final.split(":").map(Number);

    console.log(this.ajustes); // para ver hora_desayuno

    const [h3, m3] = this.ajustes.hora_desayuno.split(":").map(Number);
    const [h4, m4] = this.ajustes.hora_comida.split(":").map(Number);

    const horaSalida = h1 * 60 + m1;
    const horaLlegada = h2 * 60 + m2;

    const horaDesayuno = h3 * 60 + m3;
    const horaComida = h4 * 60 + m4;

    // console.log(horaDesayuno);
    // console.log(horaComida);
    // console.log(horaSalida);
    // console.log(horaLlegada);

    let personas = this.involucradoEnPantalla().length + 1;
    console.log(personas);

    // console.log('Hora de llegada:', horaLlegada);

    const dias = this.diffDias();
    for (let i = 1; i <= dias; i++) {
      if (i === 1) {
        if (horaSalida < horaDesayuno) { // Si sale antes de las 8, se le da desayuno, comida y cena
          this.gasto_comidas += parseInt(this.ajustes.gasto_desayuno);
        }

        if (horaSalida < horaComida) {
          this.gasto_comidas += parseInt(this.ajustes.gasto_comida);
        }

        if (i != dias) {
          this.gasto_comidas += parseInt(this.ajustes.gasto_cena);
        }
      } else {
        if (i === dias) {
          if (horaLlegada > horaDesayuno) { // Si sale antes de las 8, se le da desayuno, comida y cena
            this.gasto_comidas += parseInt(this.ajustes.gasto_desayuno);
          }

          if (horaLlegada > horaComida) {
            this.gasto_comidas += parseInt(this.ajustes.gasto_comida);
          }
        } else {
          this.gasto_comidas += parseInt(this.ajustes.gasto_desayuno);
          this.gasto_comidas += parseInt(this.ajustes.gasto_comida);
          this.gasto_comidas += parseInt(this.ajustes.gasto_cena);
          this.gasto_hospedaje += parseInt(this.ajustes.gasto_hospedaje)

        }
      }
    }

    this.gasto_comidas = personas * this.gasto_comidas;
    this.gasto_hospedaje = personas * this.gasto_hospedaje;

    // const primerUltimoDia = () => { // CALCULA LAS COMIDAS DEL PRIMER Y ULTIMO DÍA, PORQUE ESOS DÍAS NUNCA SERÁN COMPLETOS
    //   let comidas = 0;
    //   if (horaSalida < horaDesayuno) { // Si sale antes de las 8, se le da desayuno, comida y cena
    //     comidas += 3;
    //     this.gasto_comidas = parseInt(this.ajustes.gasto_desayuno) + parseInt(this.ajustes.gasto_comida) + parseInt(this.ajustes.gasto_cena);
    //     // this.gasto_comidas = parseInt(this.ajustes.gasto_desayuno);
    //     console.log(comidas);
    //   }
    //   else if (horaSalida < horaComida) { // Si sale antes de las 15, se le da comida y cena
    //     comidas += 2;
    //     // this.gasto_comidas = parseInt(this.ajustes.gasto_comida) + parseInt(this.ajustes.gasto_cena);
    //     this.gasto_comidas = parseInt(this.ajustes.gasto_comida) + parseInt(this.ajustes.gasto_cena);
    //     console.log(comidas);
    //   }

    //   else if (horaSalida < 21) { // Solo cena
    //     comidas += 1;
    //     this.gasto_comidas = parseInt(this.ajustes.gasto_cena);
    //     console.log(comidas);
    //   }


    //   if (horaLlegada >= 22) { // Si llega después de las 10, se le da desayuno, comida y cena
    //     comidas += 3
    //     this.gasto_comidas += parseInt(this.ajustes.gasto_desayuno) + parseInt(this.ajustes.gasto_comida) + parseInt(this.ajustes.gasto_cena);
    //   }
    //   else if (horaLlegada > 17) {
    //     comidas += 2
    //     this.gasto_comidas += parseInt(this.ajustes.gasto_comida) + parseInt(this.ajustes.gasto_desayuno);
    //   }
    //   else if (horaLlegada >= 12) {
    //     comidas += 1
    //     this.gasto_comidas += parseInt(this.ajustes.gasto_desayuno);
    //   }
    //   // console.log("Comidas del primer y último día: ", comidas);
    //   return comidas;
    // }

    // if (this.diffDias() === 0) { // ESE MISMO DIA SALE Y REGRESA
    //   if (horaLlegada - horaSalida >= 9) {
    //     if (horaSalida > 9) {
    //       this.gasto_comidas = parseInt(this.ajustes.gasto_comida) + parseInt(this.ajustes.gasto_cena); // Incluye dos comidas
    //     } else {
    //       this.gasto_comidas = parseInt(this.ajustes.gasto_comida) + parseInt(this.ajustes.gasto_desayuno); // Incluye dos comidas
    //     }
    //   } else if (horaLlegada - horaSalida >= 5) {
    //     if (horaSalida > 15) { // sale a las 3, entonces ya comió, se le dará para la cena
    //       this.gasto_comidas = parseInt(this.ajustes.gasto_cena);
    //     } else if (horaSalida > 9) {
    //       this.gasto_comidas = parseInt(this.ajustes.gasto_comida);
    //     } else {
    //       this.gasto_comidas = parseInt(this.ajustes.gasto_desayuno);
    //     }
    //   } else {
    //     this.gasto_comidas = 0; // No incluye comida
    //   }
    // }
    // else if (this.diffDias() === 1) { // ejemplo: sale hoy y regresa mañana
    //   comidas = primerUltimoDia();
    //   // this.gasto_comidas = parseInt(this.ajustes.gasto_comida) * comidas; // Incluye las comidas calculadas

    // } else {
    //   comidas = primerUltimoDia(); // Comidas del primer y último día
    //   let diasIntermedios = this.diffDias() - 1; // Días intermedios
    //   // comidas += (diasIntermedios * 3); // Comidas de los días intermedios
    //   // this.gasto_comidas += parseInt(this.ajustes.gasto_comida) * comidas; // Incluye las comidas calculadas
    //   let desayunosIntermedios = diasIntermedios * parseInt(this.ajustes.gasto_desayuno);
    //   let comidasIntermedias = diasIntermedios * parseInt(this.ajustes.gasto_comida);
    //   let cenasIntermedias = diasIntermedios * parseInt(this.ajustes.gasto_cena);
    //   this.gasto_comidas += desayunosIntermedios + comidasIntermedias + cenasIntermedias; // Incluye las comidas calculadas

    // }
    // console.log(this.gasto_comidas);


    // // CALCULA EL GASTO DE HOSPEDAJE

    // this.gasto_hospedaje = (this.diffDias() * parseInt(this.ajustes.gasto_hospedaje)).toString(); // Asumiendo 700 por noche de hospedaje

  }
  // gastosXinvolucrados() {  // Multiplica los gastos por el número de involucrados
  //   if (this.involucradoEnPantalla().length > 0) {
  //     this.gasto_comidas = this.gasto_comidas * (this.involucradoEnPantalla().length + 1);
  //     this.gasto_hospedaje = (parseInt(this.gasto_hospedaje) * (this.involucradoEnPantalla().length + 1)).toString();
  //   }
  // }
  diffDias() { // numero de dias que dura la diligencia -1 (el primero)
    if (this.fecha_inicial && this.fecha_final) {
      const fechaInicio = new Date(this.fecha_inicial);
      const fechaFin = new Date(this.fecha_final);

      if (!isNaN(fechaInicio.getTime()) && !isNaN(fechaFin.getTime())) {
        const diffTime = Math.abs(fechaFin.getTime() - fechaInicio.getTime());
        const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24));
        console.log(`Días de diferencia: ${diffDays}`);
        return diffDays + 1;
      } else {
        console.log('Fechas inválidas');
        return 0;
      }
    } else {
      console.log('Debe ingresar ambas fechas');
      return 1;
    }

  }

  removeInvolucrado(i: number) {
    this.involucradosFront.splice(i, 1);
    this.involucrados.splice(i, 1);
    this.control.splice(i, 1);
    console.log("borrado para la vista: ", this.involucrados);

    setTimeout(() => {
      this.involucrados = this.involucradoEnPantalla();
      this.involucrados.unshift("");
      this.selectedId = 'g';

      this.calculaGastoActualizado();
    }, 100);


  }

  addInvolucradoFront(i: number) {
    if (this.selectedId || this.involucradosFront.length == 0) {
      // this.primerInvolucradoVacio = this.selectedUser
      this.selectAgregar = true;

      // if (this.selectedId == '') {
      //   this.involucradosFront.push((this.selectedId).toString())
      // }

      this.involucradosFront = this.involucradoEnPantalla();
      this.involucradosFront.unshift("");

      // console.log(this.involucradosFront);

      this.control.push(new FormControl());
      this.selectedId = '';
    }
    else {
      console.log('issecedUr');
    }
    // console.log(this.involucrados);

  }
  onOptionSelected(event: any) {
    this.selectedUser = event.option.value;
    this.selectedId = event.option.value[0];
    // this.selectedId = '';
    this.involucrados.push((this.selectedId).toString())
    // console.log(this.involucrados);

    this.involucrados = this.involucradoEnPantalla();
    this.involucrados.unshift("");
    // console.log(this.selectedUser);
    // this.addInvolucrado();
    this.calculaGastoActualizado();
    // this.reEnlistaInvolucrados();


  }

  private _filter(val: string): { id: number, name: string, app_paterno: string, app_materno: string, puesto: string }[] {
    // console.log(this.filcountries);
    const formatval = val.toLowerCase();
    return this.usuarios.filter((usuario: any) => (usuario.name.toLowerCase().indexOf(formatval) === 0
      || usuario.app_paterno.toLowerCase().indexOf(formatval) === 0
      || usuario.app_materno.toLowerCase().indexOf(formatval) === 0
      || usuario.puesto.toLowerCase().indexOf(formatval) === 0));
  }

  save() {

    this.x = (parseFloat(this.gasto_gasolina) + this.gasto_comidas + this.gasto_hospedaje).toString();

    this.calculaGastoActualizado();
    this.observaciones = [];
    const observacionesElements = document.getElementsByClassName('observaciones');
    Array.from(observacionesElements).forEach((element: any) => {
      console.log(element.value);
      this.observaciones.push(element.value);
    });
    this.involucradosEnviar = this.involucradoEnPantalla();

    if (this.beneficiario == "") {
      this.beneficiario = "N/A";
    }

    if (this.rfc == "") {
      this.rfc = "N/A";
    }

    if (this.banco == "") {
      this.banco = "N/A";
    }

    if (this.cuenta == "") {
      this.cuenta = "N/A";
    }

    if (this.clabe == "") {
      this.clabe = "N/A";
    }

    if (this.factura_a == "") {
      this.factura_a = "N/A";
    }

    console.log(this.observaciones.join(","));

    // this.gastosXinvolucrados();

    // unir coordenadas de las rutas
    // var coord_rutas = this.rutas.map((ruta) => {
    //   return Object.entries(ruta).map(([key, punto]) => {
    //     return Object.entries(punto).map(([key, coordenada]) => {
    //       return coordenada;
    //       // ({ [key]: value })
    //     }).join(",");
    //   }).join("/");
    // }).join("|");


    console.log(this.data_rutas);


    let formdata = new FormData();
    formdata.append("fecha_inicial", this.fecha_inicial);
    formdata.append("fecha_final", this.fecha_final);
    formdata.append("hora_inicial", this.hora_inicial);
    formdata.append("hora_final", this.hora_final);
    formdata.append("tipo_diligencia", this.tipo_diligencia);
    formdata.append("otros", this.otros);
    formdata.append("motivo", this.motivo);
    formdata.append("data_rutas", this.data_rutas.length > 0 ? JSON.stringify(this.data_rutas) : '[]');
    formdata.append("gasolina", this.gasto_gasolina);
    formdata.append("comida", this.gasto_comidas + '');
    formdata.append("hospedaje", this.gasto_hospedaje + '');
    formdata.append("involucrados", this.involucradosEnviar.join(","));
    formdata.append("observaciones", this.observaciones.join(',')); // de observaciones

    formdata.append("forma_pago_gasto", this.datos_tipo_pago?.formas_pago_select || "");
    formdata.append("factura", this.datos_tipo_pago?.factura || "");
    formdata.append("rfc", this.datos_tipo_pago?.rfc || "N/A");
    formdata.append("beneficiario", this.datos_tipo_pago?.beneficiario || "N/A");
    formdata.append("banco", this.datos_tipo_pago?.banco || "N/A");
    formdata.append("cuenta", this.datos_tipo_pago?.cuenta || "N/A");
    formdata.append("clabe", this.datos_tipo_pago?.clabe || "N/A");
    formdata.append("numero_tarjeta", this.datos_tipo_pago?.numero_tarjeta || "N/A");
    formdata.append("anticipo", this.datos_tipo_pago?._anticipo || "");
    formdata.append("id_usuario", this.id_usuario);

    this.valid_form = false;
    // console.log(formdata.get("involucrados"));
    // console.log(formdata.get("observaciones"));

    //descomentar cuando ya este el maps y la relación, condición para 'otros'
    formdata.forEach((value, key) => {
      if (!value && key !== "involucrados" && key !== "observaciones" && key !== "anticipo"
        && !(key === "otros" && this.tipo_diligencia != "5")
      ) {
        this.valid_form = true;
        console.log(`${key} está vacío`);
      }
    });

    if (this.valid_form) return;


    this.valid_form_success = false;
    this.text_validation = null;
    this.DiligenciaService.storeDiligencia(formdata).subscribe((resp: any) => {
      console.log(resp);
      if (resp.message == 403) {
        this.text_validation = resp.message_text;
      }
      this.valid_form_success = true;
      this.tipo_diligencia = "";
      this.otros = "";
      this.motivo = "";
      // this.observaciones = "";
      this.url_maps = "";
      this.fecha_inicial = "";
      this.fecha_final = "";
      this.hora_inicial = "";
      this.hora_final = "";
      this.gasto_gasolina = "";
      this.gasto_comidas = 0;
      this.gasto_hospedaje = 0;
      // this.id_usuario = "";

    });
  }



  disabled() {
    this.valid_form = false;
    this.valid_form_success = false;
    this.text_validation = null;
  }


  involucradoEnPantalla(callback?: (...args: any) => void): any[] {
    const listInvolucrados: any[] = [];

    const involucradosElements = document.getElementsByClassName('involucrados');
    Array.from(involucradosElements).forEach((element: any) => {
      console.log(element.value);
      if (element.value != "") {

        listInvolucrados.push(element.value[0]);
      }

      if (typeof callback === 'function') {
        callback(element);
      }

    });


    return listInvolucrados;
  }

  validarHora() {
    // const [horas, minutos] = this.hora_inicial.split(':').map(Number);
    // if (horas < 9 || horas > 18 || (horas === 18 && minutos > 0)) {
    //   // Si la hora está fuera del rango, puedes restablecerla o mostrar un mensaje
    //   // alert('Por favor, selecciona una hora entre las 9:00 y las 18:00.');
    //   this.text_validation = 'Por favor, selecciona una hora entre las 9:00 y las 18:00.';
    //   this.hora_inicial = '';  // Opcionalmente, restablece la hora
    // }
  }


  // PAL MAPS

  onMapClick(event: google.maps.MapMouseEvent) {
    const clicked = event.latLng?.toJSON();
    if (!clicked) return;
    console.log(clicked.lat, clicked.lng);

    if (!this.origin) {
      this.origin = clicked;

      this.marcadores[0] = { lat: clicked.lat, lng: clicked.lng };
    } else if (!this.destination) {
      this.destination = clicked;
      // this.destinationMarker = new google.maps.Marker({
      //   position: clicked,
      //   map: this.map,
      //   draggable: true,
      //   label: "B"
      // });
      // this.destinationMarker.addListener('dragend', () => {
      //   this.destination = this.destinationMarker.getPosition()?.toJSON()!;
      //   this.calculateRoute();

      // });
      this.calculateRoute();

      this.marcadores[1] = { lat: clicked.lat, lng: clicked.lng };
      this.rutas.push({ puntoA: this.marcadores[0], puntoB: this.marcadores[1] });

      this.i = this.rutas.length - 1;
    } else {
      this.origin = null;
      this.destination = null;
      this.directionsResults = null;
    }
  }

  calculateRoute(i: any = null) {
    // console.log('antes del if');

    if (!this.origin || !this.destination) return;

    const directionsService = new google.maps.DirectionsService();
    directionsService.route(
      {
        origin: this.origin,
        destination: this.destination,
        travelMode: google.maps.TravelMode.DRIVING
      },
      (result, status) => {
        if (status === 'OK' && result) {
          this.directionsResults = result;

          !i ? this.data_rutas.push(result)
            : this.data_rutas[this.i] = result;

          const leg = result.routes[0].legs[0];

          // console.log((result.request.destination as any).location.lat());

          // // esto devuelve la coordenada latitud del destino :) (result.request.destination as any).location.lat()
          // console.log(leg);

          !i ? this.routeInfo?.push({
            distance: leg.distance?.text || '',
            duration: leg.duration?.text || '',
            start: leg.start_address || '',
            end: leg.end_address || ''
          })
            : this.routeInfo[this.i] = {
              distance: leg.distance?.text || '',
              duration: leg.duration?.text || '',
              start: leg.start_address || '',
              end: leg.end_address || ''
            };


          this.calculaGastoGasolina();
        } else {
          console.error('Error al calcular ruta:', status);
        }
      }
    );

  }

  calculaGastoGasolina() {
    // if (this.routeInfo.length == 0) return;

    var distancia = 0;
    this.routeInfo.forEach((ruta) => {
      distancia += parseFloat(ruta.distance.replace(/ km/, ''))

    });

    this.gasto_gasolina = (distancia * parseFloat(this.ajustes.gasto_gasolina)).toFixed(2);

  }

  marcadorDragEnd(event: google.maps.MapMouseEvent, marker: string) {

    marker == "origin" ? this.origin = event.latLng?.toJSON() || null : this.destination = event.latLng?.toJSON() || null;
    // console.log(marker, this.origin, this.destination);
    if (this.origin && this.destination) {
      // console.log(marker, this.origin, this.destination);
      // console.log("calculará ruta");
      // console.log(this.marcadores);
      // this.marcadores[0] = { lat: this.origin.lat, lng: this.origin.lng };
      // this.marcadores[1] = { lat: this.destination.lat, lng: this.destination.lng };
      // console.log(this.marcadores);
      this.calculateRoute(this.i + 1);
      // this.rutas[this.i] = { puntoA: this.marcadores[0], puntoB: this.marcadores[1] };

    }

  }

  // onDirectionsChanged(event: any) {
  //   console.log(event);
  // }

  modificarRuta(i: number) {
    this.directionsResults = this.data_rutas[i];
    this.origin = this.data_rutas[i].routes[0].legs[0].start_location; // this.rutas[i].puntoA;
    this.destination = this.data_rutas[i].routes[0].legs[0].end_location; // this.rutas[i].puntoB;

    // this.i = i;

    // this.directionsResults = null;
    // this.calculateRoute(this.i + 1);

  }

  quitarRuta(i: number) {
    const quitado = this.routeInfo.splice(i, 1);
    this.rutas.splice(i, 1);
    this.data_rutas.splice(i, 1);

    this.calculaGastoGasolina();
  }

  agregarRuta() {
    this.origin = null;
    this.destination = null;
    this.directionsResults = null;
  }

  reset() {
    this.agregarRuta();
    this.routeInfo = [];
    this.marcadores = [];
    this.rutas = [];
    this.data_rutas = [];
    this.gasto_gasolina = '0';
  }

}
