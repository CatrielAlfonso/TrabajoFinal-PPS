-- Permite actualizar una reserva después de su horario.
-- Sin esto, marcar que el cliente llegó o liberar la mesa a los 45 minutos
-- falla porque la fila ya no es "futura".
-- Ejecutar una vez en el SQL Editor de Supabase.

ALTER TABLE reservas DROP CONSTRAINT IF EXISTS fecha_futura;

CREATE OR REPLACE FUNCTION validar_reserva_futura()
RETURNS TRIGGER AS $$
BEGIN
  IF TG_OP = 'INSERT' THEN
    IF NEW.fecha_reserva < CURRENT_DATE OR
       (NEW.fecha_reserva = CURRENT_DATE AND NEW.hora_reserva <= CURRENT_TIME) THEN
      RAISE EXCEPTION 'La reserva debe ser en una fecha y hora futuras';
    END IF;
  END IF;
  RETURN NEW;
END;
$$ LANGUAGE plpgsql;
