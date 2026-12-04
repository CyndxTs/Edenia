Imágenes locales. Si un proyecto tiene `cover`, se usa en vez de la captura automática.
- assets/avatar.png            -> foto de perfil (campo `avatar` del usuario)
- assets/projects/<id>/cover.png -> portada del proyecto (campo `cover`), ej: "/assets/projects/reserbus/cover.png"
Al migrar a Supabase, estas rutas pasan a ser URLs de Storage (solo cambia services/users.service.ts).
