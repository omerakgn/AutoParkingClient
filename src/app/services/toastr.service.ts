import { ComponentFactoryResolver, ComponentRef, Injectable, ViewContainerRef } from "@angular/core";
import { ToastrMessage } from "../models/toastr-message";
import { ToastrComponent } from "../components/toastr/toastr.component";

@Injectable({
  providedIn: 'root'
})
export class ToastrService {
  private toasts: ToastrMessage[] = [];
  private containerRef?: ViewContainerRef;
  private componentRefs: Map<string, ComponentRef<ToastrComponent>> = new Map();

  constructor(private componentFactoryResolver: ComponentFactoryResolver) {}

  setRootViewContainerRef(containerRef: ViewContainerRef) {
    this.containerRef = containerRef;
     
  }

  success(message: string, title?: string, options?: Partial<ToastrMessage>) {
    this.show({
      type: 'success',
      message,
      title,
      ...options
    });
  } 

  error(message: string, title?: string, options?: Partial<ToastrMessage>) {
    this.show({
      type: 'error',
      message,
      title,
      duration: 0, // Error mesajları otomatik kapanmasın
      ...options
    });
  }

  warning(message: string, title?: string, options?: Partial<ToastrMessage>) {
    this.show({
      type: 'warning',
      message,
      title,
      ...options
    });
  }

  info(message: string, title?: string, options?: Partial<ToastrMessage>) {
    this.show({
      type: 'info',
      message,
      title,
      ...options
    });
  }

  private show(config: Partial<ToastrMessage>) {
 
  
  if (!this.containerRef) {
 
    return;
  }
  

  
  const toast: ToastrMessage = {
    id: this.generateId(),
    type: 'info',
    message: '',
    duration: 5000,
    showCloseButton: true,
    ...config
  };

 
  this.toasts.push(toast);
  this.createToastComponent(toast);
}

 private createToastComponent(toast: ToastrMessage) {

  
  try {
    const componentFactory = this.componentFactoryResolver.resolveComponentFactory(ToastrComponent);
   
    const componentRef = this.containerRef!.createComponent(componentFactory);
   
    componentRef.instance.toast = toast;
    componentRef.instance.onClose = (id: string) => this.remove(id);
    
    this.componentRefs.set(toast.id, componentRef);
    

  } catch (error) {
    console.error('Error creating toast component:', error);
  }
}

  remove(id: string) {
    const componentRef = this.componentRefs.get(id);
    if (componentRef) {
      componentRef.destroy();
      this.componentRefs.delete(id);
    }
    
    this.toasts = this.toasts.filter(t => t.id !== id);
  }

  clear() {
    this.toasts.forEach(toast => this.remove(toast.id));
  }

  private generateId(): string {
    return Math.random().toString(36).substr(2, 9);
  }
}
