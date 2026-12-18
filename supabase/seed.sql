-- Notas de la casa: firmadas por quieto, nunca presentadas como de personas reales. Escritas como las escribiría alguien.
insert into public.notes (body, author) values
  ('no hace falta estar bien todo el tiempo. en serio', 'bajar'),
  ('si no podés dormir, quedate un rato acá tranqui. no hay apuro', 'bajar'),
  ('respirar ya es hacer algo, aunque no parezca', 'bajar'),
  ('lo de hoy pesa mucho, ya sé. no siempre va a pesar igual', 'bajar');

-- Para hacerte moderador, después de entrar una vez a la app:
-- insert into public.moderators (user_id) values ('<tu auth.uid()>');
