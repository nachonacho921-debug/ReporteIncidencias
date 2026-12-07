import { ESTADOS, FLUJO_ESTADOS } from '../config/constants.js';
import { AppError } from '../utils/AppError.js';

/**
 * Regla de negocio central. Función pura (sin BD) para poder probarla de forma aislada.
 *
 * Flujo único permitido: Reportada → Asignada → En proceso → Resuelta
 *  - no se puede quedar en el mismo estado
 *  - no se puede retroceder
 *  - no se pueden saltar estados (esto cubre "Resuelta" sin pasar por "En proceso")
 *  - no se puede pasar a Asignada sin técnico
 */
export function validarTransicion({ estado: actual, tecnico_id: tecnicoId }, nuevo) {
  const iActual = FLUJO_ESTADOS.indexOf(actual);
  const iNuevo = FLUJO_ESTADOS.indexOf(nuevo);

  if (iNuevo === -1) {
    throw new AppError(400, `Estado inválido: ${nuevo}`, { code: 'ESTADO_INVALIDO' });
  }
  if (iNuevo === iActual) {
    throw new AppError(409, `La incidencia ya se encuentra en estado "${actual}"`, {
      code: 'ESTADO_SIN_CAMBIO',
    });
  }
  if (iNuevo < iActual) {
    throw new AppError(409, `No se puede retroceder de "${actual}" a "${nuevo}"`, {
      code: 'RETROCESO_NO_PERMITIDO',
    });
  }
  if (iNuevo > iActual + 1) {
    const siguiente = FLUJO_ESTADOS[iActual + 1];
    const msg =
      nuevo === ESTADOS.RESUELTA
        ? `No se puede marcar como "Resuelta" sin haber pasado por "En proceso". El siguiente estado permitido es "${siguiente}"`
        : `No se pueden saltar estados. El siguiente estado permitido desde "${actual}" es "${siguiente}"`;
    throw new AppError(409, msg, { code: 'SALTO_NO_PERMITIDO' });
  }
  if (nuevo === ESTADOS.ASIGNADA && !tecnicoId) {
    throw new AppError(409, 'No se puede pasar a "Asignada" sin un técnico asignado', {
      code: 'TECNICO_REQUERIDO',
    });
  }
}
