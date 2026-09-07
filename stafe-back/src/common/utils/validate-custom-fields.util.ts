import { BadRequestException } from '@nestjs/common';
import { CategoryField } from '../../categories/schemas/category.schema';

/**
 * Valida que los customFields enviados por el cliente:
 * 1. Solo usen keys definidas en la categoría (no acepta campos "inventados").
 * 2. Incluyan todos los campos marcados como required.
 * 3. Respeten el tipo básico esperado (number/boolean) cuando aplica.
 *
 * Lanza BadRequestException con un mensaje claro si algo no cumple.
 * Retorna el objeto ya filtrado (solo las keys válidas).
 */
export function validateCustomFields(
  fieldDefs: CategoryField[] = [],
  customFields: Record<string, any> = {},
): Record<string, any> {
  const defsByKey = new Map(fieldDefs.map((f) => [f.key, f]));

  // 1. Rechazar keys que no existan en la categoría
  for (const key of Object.keys(customFields)) {
    if (!defsByKey.has(key)) {
      throw new BadRequestException(
        `El campo "${key}" no está definido para esta categoría`,
      );
    }
  }

  // 2. Validar requeridos y tipos
  const result: Record<string, any> = {};

  for (const def of fieldDefs) {
    const value = customFields[def.key];

    if (value === undefined || value === null || value === '') {
      if (def.required) {
        throw new BadRequestException(
          `El campo "${def.label}" es obligatorio`,
        );
      }
      continue;
    }

    if (def.type === 'number' && typeof value !== 'number') {
      throw new BadRequestException(
        `El campo "${def.label}" debe ser numérico`,
      );
    }

    if (def.type === 'boolean' && typeof value !== 'boolean') {
      throw new BadRequestException(
        `El campo "${def.label}" debe ser verdadero/falso`,
      );
    }

    if (
      def.type === 'select' &&
      def.options?.length &&
      !def.options.includes(value)
    ) {
      throw new BadRequestException(
        `El campo "${def.label}" debe ser una de: ${def.options.join(', ')}`,
      );
    }

    result[def.key] = value;
  }

  return result;
}
