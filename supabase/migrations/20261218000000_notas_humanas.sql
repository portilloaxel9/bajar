-- Las notas de la casa (de quieto) pasan a una voz más de persona: en minúscula, sin frases de póster.
-- Siguen firmadas por quieto (author = 'bajar'); nunca se presentan como de personas reales.
update public.notes set body = 'no hace falta estar bien todo el tiempo. en serio' where author = 'bajar' and topic is null and body = 'Nadie tiene que estar bien todo el tiempo.';
update public.notes set body = 'si no podés dormir, quedate un rato acá tranqui. no hay apuro' where author = 'bajar' and topic is null and body = 'Si estás despierto a esta hora, no sos el único.';
update public.notes set body = 'respirar ya es hacer algo, aunque no parezca' where author = 'bajar' and topic is null and body = 'Respirar ya cuenta como hacer algo.';
update public.notes set body = 'lo de hoy pesa mucho, ya sé. no siempre va a pesar igual' where author = 'bajar' and topic is null and body = 'Lo que hoy pesa tanto no siempre va a pesar igual.';
update public.notes set body = 'que algo se termine no dice nada malo de vos. aunque ahora cueste creerlo' where author = 'bajar' and topic = 'separacion' and body = 'Que algo termine no dice nada malo de vos.';
update public.notes set body = 'pelearse no siempre es perderse… a veces es buscarse, medio torpe' where author = 'bajar' and topic = 'pareja' and body = 'Discutir no siempre es perderse. A veces es buscarse.';
update public.notes set body = 'si extrañás así es porque quisiste mucho. no hay apuro para nada' where author = 'bajar' and topic = 'duelo' and body = 'Lo que extrañás habla de lo que quisiste.';
update public.notes set body = 'no hace falta entender por qué estás triste para dejarlo pasar' where author = 'bajar' and topic = 'tristeza' and body = 'No hace falta encontrarle el porqué a la tristeza para dejarla pasar.';
update public.notes set body = 'esta noche hay más gente mirando el techo de lo que pensás' where author = 'bajar' and topic = 'soledad' and body = 'Ahora mismo alguien más está mirando esta misma noche.';
update public.notes set body = 'lo que te asusta ahora no es todo lo que va a pasar. respirá un toque' where author = 'bajar' and topic = 'ansiedad' and body = 'Lo que te asusta ahora no es todo lo que va a pasar.';
update public.notes set body = 'descansar cuenta aunque no te duermas. cerrá los ojos un rato' where author = 'bajar' and topic = 'insomnio' and body = 'Descansar también cuenta, aunque no te duermas.';
update public.notes set body = 'valés lo mismo con todo hecho o con todo pendiente, posta' where author = 'bajar' and topic = 'presion' and body = 'Valés lo mismo con todo hecho o con todo pendiente.';
update public.notes set body = 'podés poner distancia y seguir queriendo. las dos cosas a la vez' where author = 'bajar' and topic = 'familia' and body = 'Podés poner distancia y seguir queriendo.';
