
import { Injectable, Logger } from '@nestjs/common';
import { CategoriesService } from '../categories/category.service';

@Injectable()
export class CategoriesSeed {
  private readonly logger = new Logger(CategoriesSeed.name);

  constructor(
    private readonly categoriesService: CategoriesService,
  ) {}

  async run(): Promise<void> {
    const categories = [
      {
        name: 'Tiendas y productos',
        description:
          'Tiendas, boutiques y comercios que venden productos variados.',
        itemLabel: 'Productos',
        modules: ['CATALOG', 'PROMOTIONS'],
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
            key: 'brand',
            label: 'Marca',
            type: 'text',
            required: false,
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
        description:
          'Celulares, computadores, equipos, accesorios y repuestos tecnológicos.',
        itemLabel: 'Productos',
        modules: ['CATALOG', 'PROMOTIONS'],
        businessFields: [
          {
            key: 'openingHours',
            label: 'Horario de atención',
            type: 'text',
            required: false,
          },
          {
            key: 'technicalService',
            label: 'Ofrece servicio técnico',
            type: 'boolean',
            required: false,
          },
        ],
        itemFields: [
          {
            key: 'brand',
            label: 'Marca',
            type: 'text',
            required: false,
          },
          {
            key: 'model',
            label: 'Modelo o referencia',
            type: 'text',
            required: false,
          },
          {
            key: 'warranty',
            label: 'Garantía',
            type: 'text',
            required: false,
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
        name: 'Restaurantes',
        description:
          'Restaurantes y establecimientos que ofrecen comidas y bebidas.',
        itemLabel: 'Platos y bebidas',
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
          {
            key: 'reservations',
            label: 'Acepta reservas',
            type: 'boolean',
            required: false,
          },
        ],
        itemFields: [
          {
            key: 'available',
            label: 'Disponible',
            type: 'boolean',
            required: false,
          },
          {
            key: 'category',
            label: 'Tipo de plato o bebida',
            type: 'select',
            options: [
              'Entradas',
              'Platos principales',
              'Acompañamientos',
              'Postres',
              'Bebidas',
              'Otros',
            ],
            required: false,
          },
          {
            key: 'isVegetarian',
            label: 'Opción vegetariana',
            type: 'boolean',
            required: false,
          },
        ],
      },
      {
        name: 'Bares y cafeterías',
        description:
          'Bares, cafeterías y establecimientos de bebidas y comidas ligeras.',
        itemLabel: 'Productos del menú',
        modules: ['MENU', 'PROMOTIONS'],
        businessFields: [
          {
            key: 'openingHours',
            label: 'Horario de atención',
            type: 'text',
            required: false,
          },
          {
            key: 'reservations',
            label: 'Acepta reservas',
            type: 'boolean',
            required: false,
          },
          {
            key: 'outdoorSeating',
            label: 'Tiene mesas al aire libre',
            type: 'boolean',
            required: false,
          },
        ],
        itemFields: [
          {
            key: 'available',
            label: 'Disponible',
            type: 'boolean',
            required: false,
          },
          {
            key: 'category',
            label: 'Tipo de producto',
            type: 'select',
            options: [
              'Cafés',
              'Bebidas frías',
              'Bebidas calientes',
              'Cocteles',
              'Comidas',
              'Postres',
              'Otros',
            ],
            required: false,
          },
          {
            key: 'size',
            label: 'Tamaño o presentación',
            type: 'text',
            required: false,
          },
        ],
      },
      {
        name: 'Hoteles y hosterías',
        description:
          'Hoteles, hosterías y alojamientos con habitaciones y servicios para huéspedes.',
        itemLabel: 'Habitaciones y servicios',
        modules: [
          'ROOMS',
          'SERVICES',
          'EXPERIENCES',
          'PROMOTIONS',
        ],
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
          {
            key: 'hasPool',
            label: 'Tiene piscina',
            type: 'boolean',
            required: false,
          },
          {
            key: 'acceptsReservations',
            label: 'Acepta reservas',
            type: 'boolean',
            required: false,
          },
        ],
        itemFields: [
          {
            key: 'capacity',
            label: 'Capacidad de personas',
            type: 'number',
            required: false,
          },
          {
            key: 'bedType',
            label: 'Tipo de cama',
            type: 'text',
            required: false,
          },
          {
            key: 'hasPrivateBathroom',
            label: 'Baño privado',
            type: 'boolean',
            required: false,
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
        name: 'Talleres y repuestos',
        description:
          'Talleres de reparación y mantenimiento, comercios de repuestos y accesorios.',
        itemLabel: 'Productos y servicios',
        modules: [
          'CATALOG',
          'SERVICES',
          'PROMOTIONS',
        ],
        businessFields: [
          {
            key: 'openingHours',
            label: 'Horario de atención',
            type: 'text',
            required: false,
          },
          {
            key: 'appointmentRequired',
            label: 'Requiere cita previa',
            type: 'boolean',
            required: false,
          },
        ],
        itemFields: [
          {
            key: 'brand',
            label: 'Marca compatible',
            type: 'text',
            required: false,
          },
          {
            key: 'reference',
            label: 'Referencia o código',
            type: 'text',
            required: false,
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
        name: 'Turismo',
        description:
          'Operadores turísticos, recorridos guiados, planes y experiencias para visitantes.',
        itemLabel: 'Experiencias y servicios',
        modules: [
          'EXPERIENCES',
          'SERVICES',
          'PROMOTIONS',
        ],
        businessFields: [
          {
            key: 'openingHours',
            label: 'Horario de atención',
            type: 'text',
            required: false,
          },
          {
            key: 'requiresReservation',
            label: 'Requiere reserva previa',
            type: 'boolean',
            required: false,
          },
        ],
        itemFields: [
          {
            key: 'duration',
            label: 'Duración de la experiencia',
            type: 'text',
            required: false,
          },
          {
            key: 'capacity',
            label: 'Capacidad de participantes',
            type: 'number',
            required: false,
          },
          {
            key: 'includesTransport',
            label: 'Incluye transporte',
            type: 'boolean',
            required: false,
          },
        ],
      },
    ];

    for (const category of categories) {
      await this.categoriesService.upsertByName(
        category.name,
        {
          ...category,
          active: true,
        },
      );

      this.logger.log(`Categoría sincronizada: ${category.name}`);
    }

    this.logger.log(
      `Sincronización completada: ${categories.length} categorías.`,
    );
  }
}
