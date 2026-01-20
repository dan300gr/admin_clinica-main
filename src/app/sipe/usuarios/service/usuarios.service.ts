import { HttpClient, HttpHeaders } from '@angular/common/http';
import { Injectable } from '@angular/core';
import { URL_SERVICIOS } from 'src/app/config/config';
import { AuthService } from 'src/app/shared/auth/auth.service';

@Injectable({
  providedIn: 'root'
})
export class UsuariosService {

  constructor(
    public http: HttpClient,
    public authservice: AuthService
  ) { }

  // ================== EXISTENTES ==================
  listUsers() {
    let headers = new HttpHeaders({ 'Authorization': 'Bearer ' + this.authservice.token });
    let URL = URL_SERVICIOS + "/usuarios";
    return this.http.get(URL, { headers: headers });
  }

  listGraficoCommon(id_usuario: string) {
    let headers = new HttpHeaders({ 'Authorization': 'Bearer ' + this.authservice.token });
    let URL = URL_SERVICIOS + "/usuarios/byCommonId/" + id_usuario;
    return this.http.get(URL, { headers: headers });
  }

  listConfig() {
    let headers = new HttpHeaders({ 'Authorization': 'Bearer ' + this.authservice.token });
    let URL = URL_SERVICIOS + "/usuarios/config";
    return this.http.get(URL, { headers: headers });
  }

  showUsuario(usuario_id: string) {
    let headers = new HttpHeaders({ 'Authorization': 'Bearer ' + this.authservice.token });
    let URL = URL_SERVICIOS + "/usuarios/" + usuario_id;
    return this.http.get(URL, { headers: headers });
  }

  storeUsuario(data: any) {
    let headers = new HttpHeaders({ 'Authorization': 'Bearer ' + this.authservice.token });
    let URL = URL_SERVICIOS + "/usuarios";
    return this.http.post(URL, data, { headers: headers });
  }

  editUsuario(data: any, id_usuario: any) {
    let headers = new HttpHeaders({ 'Authorization': 'Bearer ' + this.authservice.token });
    let URL = URL_SERVICIOS + "/usuarios/" + id_usuario;
    return this.http.post(URL, data, { headers: headers });
  }

  deleteUsuario(id_usuario: string) {
    let headers = new HttpHeaders({ 'Authorization': 'Bearer ' + this.authservice.token });
    let URL = URL_SERVICIOS + "/usuarios/" + id_usuario;
    return this.http.delete(URL, { headers: headers });
  }

// ================== NUEVOS (Renovación de contrato) ==================

listRenovaciones() {
  let headers = new HttpHeaders({ 'Authorization': 'Bearer ' + this.authservice.token });
  let URL = URL_SERVICIOS + "/renovacioncontrato";
  return this.http.get(URL, { headers: headers });
}

getRenovacion(id: number | string) {
  let headers = new HttpHeaders({ 'Authorization': 'Bearer ' + this.authservice.token });
  let URL = URL_SERVICIOS + "/renovacioncontrato/" + id;
  return this.http.get(URL, { headers: headers });
}

getRenovacionesByUsuario(idUsuario: number | string) {
  let headers = new HttpHeaders({ 'Authorization': 'Bearer ' + this.authservice.token });
  let URL = URL_SERVICIOS + "/renovacioncontrato/byCommonId/" + idUsuario;
  return this.http.get(URL, { headers: headers });
}

createRenovacion(payload: any) {
  let headers = new HttpHeaders({
    'Authorization': 'Bearer ' + this.authservice.token,
    'Content-Type': 'application/json'
  });
  let URL = URL_SERVICIOS + "/renovacioncontrato";
  return this.http.post(URL, payload, { headers: headers });
}

updateRenovacion(id: number | string, payload: any) {
  // update
  let headers = new HttpHeaders({
    'Authorization': 'Bearer ' + this.authservice.token,
    'Content-Type': 'application/json'
  });
  let URL = URL_SERVICIOS + "/renovacioncontrato/" + id;
  return this.http.post(URL, payload, { headers: headers });
}

deleteRenovacion(id: number | string) {
  let headers = new HttpHeaders({ 'Authorization': 'Bearer ' + this.authservice.token });
  let URL = URL_SERVICIOS + "/renovacioncontrato/" + id;
  return this.http.delete(URL, { headers: headers });
}

aprobarMovimiento(id: number | string, payload: any) {
  // Ruta según tus routes: POST renovacionmovimientos/{id}/aprobar
  let headers = new HttpHeaders({
    'Authorization': 'Bearer ' + this.authservice.token,
    'Content-Type': 'application/json'
  });
  let URL = URL_SERVICIOS + "/renovacionmovimientos/" + id + "/aprobar";
  return this.http.post(URL, payload, { headers: headers });
}


}
