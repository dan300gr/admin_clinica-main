import { Injectable } from '@angular/core';
import { URL_SERVICIOS } from 'src/app/config/config';
import { AuthService } from 'src/app/shared/auth/auth.service';
import { HttpClient, HttpHeaders } from '@angular/common/http';

@Injectable({
  providedIn: 'root'
})
export class ServehicularService {

  constructor(
    public http: HttpClient,
    public authservice: AuthService
  ) { }

  /** Registro vehicular */
  listVehicular(){
    let headers = new HttpHeaders({'Authorization': 'Bearer '+this.authservice.token});
    let URL = URL_SERVICIOS+"/registrovehicular";
    return this.http.get(URL,{headers: headers});
  }

  listConfig(){
    let headers = new HttpHeaders({'Authorization': 'Bearer '+this.authservice.token});
    let URL = URL_SERVICIOS+"/registrovehicular/config";
    return this.http.get(URL,{headers: headers});
  }

  showVehicular(vehicular_id:string){
    let headers = new HttpHeaders({'Authorization': 'Bearer ' + this.authservice.token});
    let URL = URL_SERVICIOS+"/registrovehicular/"+vehicular_id;
    return this.http.get(URL,{headers: headers});
  }

  storeVehicular(data:any){
    let headers = new HttpHeaders({'Authorization': 'Bearer ' + this.authservice.token});
    let URL = URL_SERVICIOS+"/registrovehicular";
    return this.http.post(URL,data,{headers: headers});
  }

  editVehicular(data:any,vehicular_id:any){
    let headers = new HttpHeaders({'Authorization': 'Bearer ' + this.authservice.token});
    let URL = URL_SERVICIOS+"/registrovehicular/"+vehicular_id;
    return this.http.post(URL,data,{headers: headers});
  }

  deleteVehicular(vehicular_id:string){
    let headers = new HttpHeaders({'Authorization': 'Bearer ' + this.authservice.token});
    let URL = URL_SERVICIOS+"/registrovehicular/"+vehicular_id;
    return this.http.delete(URL,{headers: headers});
  }
  
  /** Servicio de llantas o motor */
  
  listServicio(){
    let headers = new HttpHeaders({'Authorization': 'Bearer '+this.authservice.token});
    let URL = URL_SERVICIOS+"/serviciovehicular";
    return this.http.get(URL,{headers: headers});
  }

  showServicio(vehicular_id:string){
    let headers = new HttpHeaders({'Authorization': 'Bearer ' + this.authservice.token});
    let URL = URL_SERVICIOS+"/serviciovehicular/"+vehicular_id;
    return this.http.get(URL,{headers: headers});
  }

  storeServicio(data:any){
    let headers = new HttpHeaders({'Authorization': 'Bearer ' + this.authservice.token});
    let URL = URL_SERVICIOS+"/serviciovehicular";
    return this.http.post(URL,data,{headers: headers});
  }

  deleteServicio(vehicular_id:string){
    let headers = new HttpHeaders({'Authorization': 'Bearer ' + this.authservice.token});
    let URL = URL_SERVICIOS+"/serviciovehicular/"+vehicular_id;
    return this.http.delete(URL,{headers: headers});
  }
}
