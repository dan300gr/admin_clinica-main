import { Injectable } from '@angular/core';
import { URL_SERVICIOS } from 'src/app/config/config';
import { AuthService } from 'src/app/shared/auth/auth.service';
import { HttpClient, HttpHeaders } from '@angular/common/http';


@Injectable({
  providedIn: 'root'
})
export class EstadoreporteService {

  constructor(
    public http: HttpClient,
    public authservice: AuthService
  ) { }

  // listestado() {
  //   let headers = new HttpHeaders({ 'Authorization': 'Bearer ' + this.authservice.token });
  //   let URL = URL_SERVICIOS + "/estadoreporte";
  //   return this.http.get(URL, { headers: headers });
  // }

  showEstado(estado_id: string) {
    let headers = new HttpHeaders({ 'Authorization': 'Bearer ' + this.authservice.token });
    let URL = URL_SERVICIOS + "/estadoreporte/" + estado_id;
    return this.http.get(URL, { headers: headers });
  }

  storeEstado(data: any) {
    let headers = new HttpHeaders({ 'Authorization': 'Bearer ' + this.authservice.token });
    let URL = URL_SERVICIOS + "/estadoreporte";
    return this.http.post(URL, data, { headers: headers });
  }

  editEstado(data: any, estado_id: any) {
    let headers = new HttpHeaders({ 'Authorization': 'Bearer ' + this.authservice.token });
    let URL = URL_SERVICIOS + "/estadoreporte/" + estado_id;
    return this.http.put(URL, data, { headers: headers });
  }

  deleteEstado(estado_id: string) {
    let headers = new HttpHeaders({ 'Authorization': 'Bearer ' + this.authservice.token });
    let URL = URL_SERVICIOS + "/estadoreporte/" + estado_id;
    return this.http.delete(URL, { headers: headers });
  }

  // autoriazacion
  allow(password: any) {
    let headers = new HttpHeaders({ 'Authorization': 'Bearer ' + this.authservice.token });
    let URL = URL_SERVICIOS + "/verificar-password";
    return this.http.post(URL, password, { headers: headers });
  }
}
