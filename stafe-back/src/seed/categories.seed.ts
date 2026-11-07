
import { Injectable } from '@nestjs/common';
import { CategoriesService } from '../categories/category.service';

@Injectable()
export class CategoriesSeed {
  constructor(
    private readonly categoriesService: CategoriesService,
  ) {}

  async run() {
    const categories = [
      {
        name: 'Restaurantes',
        description: 'Restaurantes, cafeterías y establecimientos de comida.',
        itemLabel: 'Platos',
        modules: ['MENU', 'PROMOTIONS'],
        businessFields: [
          {
            key: 'openingHours',
            label: 'Horario de atención',
            type: 'text',
            required: false,
          },
          {
            key: 'delivery',
            label: 'Domicilios disponibles',
            type: 'boolean',
            required: false,
          },
        ],
        itemFields: [
          {
            key: 'price',
            label: 'Precio',
            type: 'number',
            required: true,
          },
          {
            key: 'available',
            label: 'Disponible',
            type: 'boolean',
            required: false,
          },
        ],
      },
      {
        name: 'Tiendas y productos',
        description: 'Tiendas locales y comercios de productos variados.',
        itemLabel: 'Productos',
        modules: ['CATALOG', 'PROMOTIONS'],
        businessFields: [],
        itemFields: [
          {
            key: 'price',
            label: 'Precio',
            type: 'number',
            required: true,
          },
          {
            key: 'stock',
            label: 'Cantidad disponible',
            type: 'number',
            required: false,
          },
        ],
      },
      {
        name: 'Tecnología y celulares',
        description: 'Celulares, computadores, accesorios y tecnología.',
        itemLabel: 'Productos',
        modules: ['CATALOG', 'PROMOTIONS'],
        businessFields: [],
        itemFields: [
          {
            key: 'price',
            label: 'Precio',
            type: 'number',
            required: true,
          },
          {
            key: 'brand',
            label: 'Marca',
            type: 'text',
            required: false,
          },
          {
            key: 'warranty',
            label: 'Garantía',
            type: 'text',
            required: false,
          },
        ],
      },
      {
        name: 'Ropa y calzado',
        description: 'Tiendas de ropa, zapatos y accesorios de moda.',
        itemLabel: 'Productos',
        modules: ['CATALOG', 'PROMOTIONS'],
        businessFields: [],
        itemFields: [
          {
            key: 'price',
            label: 'Precio',
            type: 'number',
            required: true,
          },
          {
            key: 'size',
            label: 'Talla',
            type: 'text',
            required: false,
          },
          {
            key: 'color',
            label: 'Color',
            type: 'text',
            required: false,
          },
        ],
      },
      {
        name: 'Talleres y repuestos',
        description: 'Talleres mecánicos, repuestos y servicios de reparación.',
        itemLabel: 'Productos y servicios',
        modules: ['CATALOG', 'SERVICES', 'PROMOTIONS'],
        businessFields: [],
        itemFields: [
          {
            key: 'price',
            label: 'Precio',
            type: 'number',
            required: false,
          },
          {
            key: 'serviceType',
            label: 'Tipo de servicio',
            type: 'text',
            required: false,
          },
        ],
      },
      {
        name: 'Hoteles y turismo',
        description: 'Hospedajes, alojamientos, recorridos y experiencias turísticas.',
        itemLabel: 'Habitaciones y experiencias',
        modules: ['ROOMS', 'EXPERIENCES', 'PROMOTIONS'],
        businessFields: [
          {
            key: 'checkInTime',
            label: 'Hora de entrada',
            type: 'text',
            required: false,
          },
          {
            key: 'checkOutTime',
            label: 'Hora de salida',
            type: 'text',
            required: false,
          },
          {
            key: 'hasParking',
            label: 'Tiene parqueadero',
            type: 'boolean',
            required: false,
          },
        ],
        itemFields: [
          {
            key: 'price',
            label: 'Precio por noche o experiencia',
            type: 'number',
            required: false,
          },
          {
            key: 'capacity',
            label: 'Capacidad de personas',
            type: 'number',
            required: false,
          },
        ],
      },
      {
        name: 'Transporte',
        description: 'Servicios de transporte y movilidad.',
        itemLabel: 'Servicios',
        modules: ['SERVICES', 'PROMOTIONS'],
        businessFields: [],
        itemFields: [],
      },
      {
        name: 'Supermercados',
        description: 'Mercados, alimentos y productos básicos.',
        itemLabel: 'Productos',
        modules: ['CATALOG', 'PROMOTIONS'],
        businessFields: [],
        itemFields: [
          {
            key: 'price',
            label: 'Precio',
            type: 'number',
            required: true,
          },
        ],
      },
      {
        name: 'Ferreterías',
        description: 'Herramientas, materiales y suministros.',
        itemLabel: 'Productos',
        modules: ['CATALOG', 'PROMOTIONS'],
        businessFields: [],
        itemFields: [
          {
            key: 'price',
            label: 'Precio',
            type: 'number',
            required: true,
          },
        ],
      },
      {
        name: 'Servicios',
        description: 'Servicios profesionales y generales.',
        itemLabel: 'Servicios',
        modules: ['SERVICES', 'PROMOTIONS'],
        businessFields: [],
        itemFields: [
          {
            key: 'price',
            label: 'Precio',
            type: 'number',
            required: false,
          },
          {
            key: 'duration',
            label: 'Duración estimada',
            type: 'text',
            required: false,
          },
        ],
      },
    ];

    for (const category of categories) {
      await this.categoriesService.upsertByName(
        category.name,
        category,
      );
    }
  }
}
