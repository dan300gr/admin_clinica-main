import { Component, OnInit } from '@angular/core';
import { FormControl, FormGroup, Validators } from '@angular/forms';
import { Router } from '@angular/router';
import { AuthService } from 'src/app/shared/auth/auth.service';
import { routes } from 'src/app/shared/routes/routes';

@Component({
  selector: 'app-login',
  templateUrl: './login.component.html',
  styleUrls: ['./login.component.scss'],
})
export class LoginComponent implements OnInit {
  public routes = routes;
  public passwordClass = false;
  public ERROR = false;
  form = new FormGroup({
    email: new FormControl('admin@hworkplace.mx', [
      Validators.required,
      Validators.email,
    ]),
    password: new FormControl('123456789', [Validators.required]),
  });

  get f() {
    return this.form.controls;
  }

  constructor(public auth: AuthService, public router: Router) { }
  ngOnInit(): void {
    if (localStorage.getItem('authenticated')) {
      localStorage.removeItem('authenticated');
    }

    // console.log(localStorage.getItem("user"));
    
  }

  loginFormSubmit() {
    if (this.form.valid) {
      this.ERROR = false;
      this.auth.login(this.form.value.email ? this.form.value.email : '', this.form.value.password ? this.form.value.password : '')
        .subscribe((resp: any) => {
          console.log(resp);
          if (resp) {
            //el login es exitoso 
            this.auth.getLocalStorage();
            this.router.navigate([routes.adminDashboard]);
          } else {
            //el login no es exitoso
            // alert("EL USUARIO O CONTRASEÑA SON INCORRECTOS, NO EXISTEN")
            this.ERROR = true;
          }
        }, error => {
          console.log(error);
        })
        ;
    }
  }
  togglePassword() {
    this.passwordClass = !this.passwordClass;
  }
}
