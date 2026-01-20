import { Injectable } from '@angular/core';
import { AuthService } from 'src/app/shared/auth/auth.service';
import { HttpClient, HttpHeaders } from '@angular/common/http';
import { URL_SERVICIOS } from 'src/app/config/config';


@Injectable({
  providedIn: 'root'
})
export class ListInventarioService {

  constructor(
    public http: HttpClient,
    public authservice: AuthService
  ) { }

  // mobiliario 
  listMobiliario() {
    let headers = new HttpHeaders({ 'Authorization': 'Bearer ' + this.authservice.token });
    let URL = URL_SERVICIOS + "/reporteresguardo/mobiliario";
    return this.http.get(URL, { headers: headers });
  }

  editIMobiliario(data: any, inventario_id: any) {
    let headers = new HttpHeaders({ 'Authorization': 'Bearer ' + this.authservice.token });
    let URL = URL_SERVICIOS + "/reporteresguardo/" + inventario_id;
    return this.http.post(URL, data, { headers: headers });
  }

  deleteMobiliario(inventario_id: string) {
    let headers = new HttpHeaders({ 'Authorization': 'Bearer ' + this.authservice.token });
    let URL = URL_SERVICIOS + "/reporteresguardo/" + inventario_id;
    return this.http.delete(URL, { headers: headers });
  }
  showID(data: any, inventario_id: string) {
      let headers = new HttpHeaders({ 'Authorization': 'Bearer ' + this.authservice.token });
      let URL = URL_SERVICIOS + "/reporteresguardo/showID/" + inventario_id;
      return this.http.post(URL, data, { headers: headers });
  }
  // insumos

  listInsumo() {
    let headers = new HttpHeaders({ 'Authorization': 'Bearer ' + this.authservice.token });
    let URL = URL_SERVICIOS + "/reporteresguardo/insumos";
    return this.http.get(URL, { headers: headers });
  }

  editInsumo(data: any, inventario_id: any) {
    let headers = new HttpHeaders({ 'Authorization': 'Bearer ' + this.authservice.token });
    let URL = URL_SERVICIOS + "/reporteresguardo/" + inventario_id;
    return this.http.post(URL, data, { headers: headers });
  }

  deleteInsumo(inventario_id: string) {
    let headers = new HttpHeaders({ 'Authorization': 'Bearer ' + this.authservice.token });
    let URL = URL_SERVICIOS + "/reporteresguardo/" + inventario_id;
    return this.http.delete(URL, { headers: headers });
  }

  // archivo
  listaAchivo() {
    let headers = new HttpHeaders({ 'Authorization': 'Bearer ' + this.authservice.token });
    let URL = URL_SERVICIOS + "/reporteresguardo/archivo";
    return this.http.get(URL, { headers: headers });
  }

  editArchivo(data: any, inventario_id: any) {
    let headers = new HttpHeaders({ 'Authorization': 'Bearer ' + this.authservice.token });
    let URL = URL_SERVICIOS + "/reporteresguardo/" + inventario_id;
    return this.http.post(URL, data, { headers: headers });
  }

  deleteArchivo(inventario_id: string) {
    let headers = new HttpHeaders({ 'Authorization': 'Bearer ' + this.authservice.token });
    let URL = URL_SERVICIOS + "/reporteresguardo/" + inventario_id;
    return this.http.delete(URL, { headers: headers });
  }

  // computo 
  listEquipo() {
    let headers = new HttpHeaders({ 'Authorization': 'Bearer ' + this.authservice.token });
    let URL = URL_SERVICIOS + "/reporteresguardo/computo";
    return this.http.get(URL, { headers: headers });
  }
  editEquipo(data: any, inventario_id: any) {
    let headers = new HttpHeaders({ 'Authorization': 'Bearer ' + this.authservice.token });
    let URL = URL_SERVICIOS + "/reporteresguardo/" + inventario_id;
    return this.http.post(URL, data, { headers: headers });
  }

  deleteEquipo(inventario_id: string) {
    let headers = new HttpHeaders({ 'Authorization': 'Bearer ' + this.authservice.token });
    let URL = URL_SERVICIOS + "/reporteresguardo/" + inventario_id;
    return this.http.delete(URL, { headers: headers });
  }

}
