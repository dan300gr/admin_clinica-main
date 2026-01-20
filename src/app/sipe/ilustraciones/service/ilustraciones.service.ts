import { Injectable } from '@angular/core';
import { URL_SERVICIOS } from 'src/app/config/config';
import { AuthService } from 'src/app/shared/auth/auth.service';
import { HttpClient, HttpHeaders } from '@angular/common/http';

@Injectable({
  providedIn: 'root'
})
export class IlustracionesService {

  constructor(
    public http: HttpClient,
    public authservice: AuthService
  ) { 
  }

  listGrafico(){
    let headers = new HttpHeaders({'Authorization': 'Bearer '+this.authservice.token});
    let URL = URL_SERVICIOS+"/reportegrafico";
    return this.http.get(URL,{headers: headers});
  }

  listGraficoCommon(id_usuario: string){
    let headers = new HttpHeaders({'Authorization': 'Bearer '+this.authservice.token});
    let URL = URL_SERVICIOS+"/reportegrafico/byCommonId/" + id_usuario;
    return this.http.get(URL,{headers: headers});
  }

  listConfig(){
    let headers = new HttpHeaders({'Authorization': 'Bearer '+this.authservice.token});
    let URL = URL_SERVICIOS+"/reportegrafico/config";
    return this.http.get(URL,{headers: headers});
  }

  showGrafico(grafico_id:string){
    let headers = new HttpHeaders({'Authorization': 'Bearer ' + this.authservice.token});
    let URL = URL_SERVICIOS+"/reportegrafico/"+grafico_id;
    return this.http.get(URL,{headers: headers});
  }

  storeGrafico(data:any){
    let headers = new HttpHeaders({'Authorization': 'Bearer ' + this.authservice.token});
    let URL = URL_SERVICIOS+"/reportegrafico";
    return this.http.post(URL,data,{headers: headers});
  }

  editGrafico(data:any,grafico_id:any){
    let headers = new HttpHeaders({'Authorization': 'Bearer ' + this.authservice.token});
    let URL = URL_SERVICIOS+"/reportegrafico/"+grafico_id;
    return this.http.post(URL,data,{headers: headers});
  }

  deleteGrafico(grafico_id:string){
    let headers = new HttpHeaders({'Authorization': 'Bearer ' + this.authservice.token});
    let URL = URL_SERVICIOS+"/reportegrafico/"+grafico_id;
    return this.http.delete(URL,{headers: headers});
  }
}
