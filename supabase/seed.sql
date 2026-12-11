-- Notas de la casa: firmadas por Bajar, nunca presentadas como de personas reales.
insert into public.notes (body, author) values
  ('Nadie tiene que estar bien todo el tiempo.', 'bajar'),
  ('Si estás despierto a esta hora, no sos el único.', 'bajar'),
  ('Respirar ya cuenta como hacer algo.', 'bajar'),
  ('Lo que hoy pesa tanto no siempre va a pesar igual.', 'bajar');

-- Para hacerte moderador, después de entrar una vez a la app:
-- insert into public.moderators (user_id) values ('<tu auth.uid()>');
