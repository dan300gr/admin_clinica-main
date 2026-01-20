import { Directive, Input, TemplateRef, ViewContainerRef } from '@angular/core';

@Directive({
  selector: '[hasPermiso]'
})
export class HasPermisoDirective {
  private _permission: string = '';
  private _user: any;

  constructor(
    private templateRef: TemplateRef<any>,
    private viewContainer: ViewContainerRef
  ) { }

  @Input()
  set hasPermiso(value: [string, any]) {
    const [permission, user] = value;
    this._permission = permission;
    this._user = user;
    this.updateView();
  }

  private updateView() {
    const hasAccess =
      this._user?.roles?.includes('Super-Admin') ||
      this._user?.permissions?.includes(this._permission);

    this.viewContainer.clear();
    if (hasAccess) {
      this.viewContainer.createEmbeddedView(this.templateRef);
    }
  }
}
