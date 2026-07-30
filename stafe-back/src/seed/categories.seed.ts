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
        description: 'Comida y bebidas',
      },
      {
        name: 'Hoteles',
        description: 'Hospedaje y alojamiento',
      },
      {
        name: 'Transporte',
        description: 'Servicios de movilidad',
      },
      {
        name: 'Supermercados',
        description: 'Mercados y productos básicos',
      },
      {
        name: 'Tecnología',
        description: 'Equipos electrónicos y servicios',
      },
      {
        name: 'Ferreterías',
        description: 'Herramientas y materiales',
      },
      {
        name: 'Turismo',
        description: 'Experiencias y actividades',
      },
      {
        name: 'Servicios',
        description: 'Servicios generales',
      },
    ];

    for (const category of categories) {
      const exists = await this.categoriesService.findByName(category.name);

      if (!exists) {
        await this.categoriesService.create(category);
      }
    }
  }
}