import { Component, inject, signal, OnInit, Output, EventEmitter } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormBuilder, FormGroup, ReactiveFormsModule, Validators, AbstractControl, ValidationErrors, ValidatorFn } from '@angular/forms';
import { EventRepository } from '../../infrastructure/repositories/event.repository';
import { VenueRepository } from '../../infrastructure/repositories/venue.repository';
import { VenueDto } from '../../core/domain/models/venue.model';
import { ToastrService } from 'ngx-toastr';

export function dateRangeValidator(): ValidatorFn {
  return (group: AbstractControl): ValidationErrors | null => {
    const start = group.get('startDate')?.value;
    const end = group.get('endDate')?.value;
    if (start && end) {
      const startDate = new Date(start);
      const endDate = new Date(end);
      if (endDate <= startDate) {
        return { invalidDateRange: true };
      }
    }
    return null;
  };
}

@Component({
  selector: 'app-create-event',
  standalone: true,
  imports: [CommonModule, ReactiveFormsModule],
  templateUrl: './create-event.html',
  host: {
    class: 'fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-sm p-4'
  }
})
export class CreateEventComponent implements OnInit {
  @Output() close = new EventEmitter<boolean>();
  
  private fb = inject(FormBuilder);
  private eventRepository = inject(EventRepository);
  private venueRepository = inject(VenueRepository);
  private toastr = inject(ToastrService);

  public eventForm: FormGroup;
  public maxCapacity = signal<number>(0);
  public isSubmitting = signal<boolean>(false);
  public minDate = signal<string>('');
  
  public venues = signal<VenueDto[]>([]);

  constructor() {
    this.eventForm = this.fb.group({
      title: ['', [Validators.required, Validators.minLength(5), Validators.maxLength(100)]],
      type: ['', Validators.required],
      description: ['', [Validators.required, Validators.minLength(10), Validators.maxLength(500)]],
      venueId: ['', Validators.required],
      maxCapacity: [{ value: '', disabled: true }, [Validators.required, Validators.min(1)]],
      startDate: ['', Validators.required],
      endDate: ['', Validators.required],
      price: ['', [Validators.required, Validators.min(0)]]
    }, { validators: dateRangeValidator() });

    const now = new Date();
    const offsetMs = now.getTimezoneOffset() * 60 * 1000;
    const localNow = new Date(now.getTime() - offsetMs);
    this.minDate.set(localNow.toISOString().slice(0, 16));

    // Listen to venue changes to update max capacity
    this.eventForm.get('venueId')?.valueChanges.subscribe(venueId => {
      const selectedVenue = this.venues().find(v => v.id === Number(venueId));
      if (selectedVenue) {
        this.maxCapacity.set(selectedVenue.capacity);
        this.eventForm.get('maxCapacity')?.enable();
        this.eventForm.get('maxCapacity')?.setValidators([
          Validators.required, 
          Validators.min(1), 
          Validators.max(selectedVenue.capacity)
        ]);
        this.eventForm.get('maxCapacity')?.updateValueAndValidity();
      }
    });
  }

  ngOnInit() {
    this.venueRepository.getVenues().subscribe({
      next: (newVenues) => {
        this.venues.update(prev => [...prev, ...newVenues]);
      },
      error: () => {
        this.toastr.error('No se pudieron cargar los lugares (venues).', 'Error');
      }
    });
  }

  get capacityPercentage(): number {
    const val = this.eventForm.get('maxCapacity')?.value || 0;
    const max = this.maxCapacity();
    if (!max) return 0;
    return Math.min((val / max) * 100, 100);
  }

  get capacityExceeded(): boolean {
    const val = this.eventForm.get('maxCapacity')?.value || 0;
    return val > this.maxCapacity();
  }

  formatPrice(event: any) {
    let inputVal = event.target.value;
    // Remove all non-numeric characters except for a single decimal point
    inputVal = inputVal.replace(/[^0-9.]/g, '');
    
    // Handle multiple decimal points
    const parts = inputVal.split('.');
    if (parts.length > 2) {
      inputVal = parts[0] + '.' + parts.slice(1).join('');
    }

    if (inputVal) {
      const split = inputVal.split('.');
      split[0] = split[0].replace(/\B(?=(\d{3})+(?!\d))/g, ",");
      inputVal = split.join('.');
    }

    // Set the formatted string to the form control to display it
    this.eventForm.patchValue({ price: inputVal }, { emitEvent: false });
  }

  onSubmit() {
    if (this.eventForm.invalid) {
      this.eventForm.markAllAsTouched();
      this.toastr.warning('Por favor completa todos los campos requeridos correctamente.', 'Formulario Inválido');
      return;
    }

    if (this.capacityExceeded) {
      this.toastr.error('La capacidad seleccionada excede el límite del Venue.', 'Error de Capacidad');
      return;
    }

    this.isSubmitting.set(true);
    
    // Map form values to Dto
    const formValue = this.eventForm.getRawValue();
      
    // Remove commas before sending to backend
    let rawPrice = 0;
    if (typeof formValue.price === 'string') {
      rawPrice = Number(formValue.price.replace(/,/g, ''));
    } else {
      rawPrice = Number(formValue.price);
    }

    const dto = {
      title: formValue.title ? formValue.title.toUpperCase() : '',
      description: formValue.description,
      venueId: Number(formValue.venueId),
      maxCapacity: Number(formValue.maxCapacity),
      startDate: new Date(formValue.startDate).toISOString(),
      endDate: new Date(formValue.endDate).toISOString(),
      price: rawPrice,
      type: Number(formValue.type === 'conferencia' ? 1 : formValue.type === 'taller' ? 2 : 3)
    };

    this.eventRepository.createEvent(dto).subscribe({
      next: () => {
        this.toastr.success('El evento ha sido publicado exitosamente.', '¡Evento Creado!');
        this.close.emit(true);
      },
      error: (err) => {
        this.isSubmitting.set(false);
        const errorMessage = err.error?.error || 'No se pudo crear el evento debido a un error de validación.';
        this.toastr.error(errorMessage, 'Error de Validación');
      }
    });
  }

  cancel() {
    this.close.emit(false);
  }
}
