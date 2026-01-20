import { HttpClient, HttpHeaders } from '@angular/common/http';
import { Injectable } from '@angular/core';
import { URL_SERVICIOS } from 'src/app/config/config';
import { AuthService } from 'src/app/shared/auth/auth.service';

@Injectable({
  providedIn: 'root'
})
export class NominasService {

  constructor(
    public http: HttpClient,
    public authservice: AuthService
  ) { }

  
  listNominas(){
    let headers = new HttpHeaders({'Authorization': 'Bearer '+this.authservice.token});
    let URL = URL_SERVICIOS+"/nominas";
    return this.http.get(URL,{headers: headers});
  }

  listConfig(){
    let headers = new HttpHeaders({'Authorization': 'Bearer '+this.authservice.token});
    let URL = URL_SERVICIOS+"/nominas/config";
    return this.http.get(URL,{headers: headers});
  }

  showNomina(nomina_id:string){
    let headers = new HttpHeaders({'Authorization': 'Bearer ' + this.authservice.token});
    let URL = URL_SERVICIOS+"/nominas/"+nomina_id;
    return this.http.get(URL,{headers: headers});
  }

  storeNomina(data:any){
    let headers = new HttpHeaders({'Authorization': 'Bearer ' + this.authservice.token});
    let URL = URL_SERVICIOS+"/nominas";
    return this.http.post(URL,data,{headers: headers});
  }

  editNomina(data:any,id_nomina:any){
    let headers = new HttpHeaders({'Authorization': 'Bearer ' + this.authservice.token});
    let URL = URL_SERVICIOS+"/nominas/"+id_nomina;
    return this.http.post(URL,data,{headers: headers});
  }

  deleteNomina(id_nomina:string){
    let headers = new HttpHeaders({'Authorization': 'Bearer ' + this.authservice.token});
    let URL = URL_SERVICIOS+"/nominas/"+id_nomina;
    return this.http.delete(URL,{headers: headers});
  }
}
