# Parcial 3 - Desarrollo de Plataformas Móviles

Aplicación Ionic + React para reportar puntos del campus que necesitan atención, como un sendero bloqueado, una zona inundada o una luminaria dañada. Usa Supabase (Authentication y base de datos), Leaflet para el mapa y la API pública de Open-Meteo para el clima.

## Funcionalidades

1. **Login y registro:** con Supabase Authentication. El mapa solo se ve con la sesión iniciada.
2. **Mapa con reportes:** al entrar, el mapa (Leaflet) carga desde Supabase todos los reportes guardados. Cada uno tiene un marcador del color de su categoría. Al tocarlo muestra la categoría, la descripción, la fecha y la temperatura guardada.
3. **Ubicarme:** obtiene el GPS del dispositivo, centra el mapa, pone un marcador temporal y consulta el clima y la elevación del punto. Si se toca de nuevo, consulta otra vez para el nuevo punto.
4. **Crear un reporte (3 pasos):**
   * **Ubicación (paso 1):** usa las coordenadas obtenidas con Ubicarme y muestra temperatura (°C), humedad relativa (%) y elevación (m).
   * **Movimiento (paso 2):** al tocar Capturar movimiento, muestra durante 3 segundos los valores x, y, z del acelerómetro. Guarda la última muestra válida y detiene la escucha al terminar.
   * **Descripción (paso 3):** se elige una categoría (Obstáculo, Infraestructura u Otro) y se escribe una descripción breve.
5. **Guardado:** el reporte solo se guarda cuando los datos están completos. Al guardar se muestra una confirmación y el marcador aparece en el mapa.
6. **Errores:** si se niega el permiso de ubicación, o falla la consulta del clima o el guardado, se muestra un mensaje con el botón Reintentar.

## Datos que guarda cada reporte

| Datos | Campos |
| --- | --- |
| Identificación | id, created_at, user_id |
| Reporte | categoria, descripcion |
| Ubicación | latitud, longitud |
| Acelerómetro | accel_x, accel_y, accel_z |
| Clima | temperatura_c, humedad_pct |
| Extra | elevacion_m |

## API externa

Open-Meteo, sin clave:

* Clima: `https://api.open-meteo.com/v1/forecast` (temperature_2m y relative_humidity_2m)
* Elevación: `https://api.open-meteo.com/v1/elevation`

## Acceso

Los usuarios son reales. Para entrar:

* Crear una cuenta en la pantalla Crear cuenta con cualquier correo y una contraseña de mínimo 6 caracteres.
* Luego iniciar sesión en la pantalla Iniciar sesión.

## Configuración de Supabase

1. Crear un proyecto en Supabase.
2. En **Authentication → Providers → Email** dejar activo el correo y contraseña. Para probar rápido se puede desactivar "Confirm email".
3. En **SQL Editor** ejecutar:

```sql
create table reportes (
  id bigint generated always as identity primary key,
  created_at timestamptz default now(),
  user_id uuid not null default auth.uid() references auth.users(id),
  categoria text not null check (categoria in ('Obstáculo', 'Infraestructura', 'Otro')),
  descripcion text not null,
  latitud double precision not null,
  longitud double precision not null,
  accel_x double precision not null,
  accel_y double precision not null,
  accel_z double precision not null,
  temperatura_c double precision not null,
  humedad_pct double precision not null,
  elevacion_m double precision
);

alter table reportes enable row level security;

create policy "ver reportes" on reportes
  for select to authenticated using (true);

create policy "crear mis reportes" on reportes
  for insert to authenticated with check ((select auth.uid()) = user_id);

create policy "editar mis reportes" on reportes
  for update to authenticated using ((select auth.uid()) = user_id);

create policy "borrar mis reportes" on reportes
  for delete to authenticated using ((select auth.uid()) = user_id);
```

4. En la raíz del proyecto crear el archivo `.env` con los datos del proyecto:

```
VITE_SUPABASE_URL=https://xxxx.supabase.co
VITE_SUPABASE_KEY=sb_publishable_xxxxxxxx
```

## Como correr

```
npm install
npm run dev
```

La aplicación se abre en http://localhost:5173

Para correr en un dispositivo o emulador Android:

```
npm run build
npx cap sync android
npx cap run android
```

Permisos necesarios en `android/app/src/main/AndroidManifest.xml`:

```xml
<uses-permission android:name="android.permission.INTERNET" />
<uses-permission android:name="android.permission.ACCESS_FINE_LOCATION" />
<uses-permission android:name="android.permission.ACCESS_COARSE_LOCATION" />
```

El acelerómetro funciona en el celular, no en el navegador del computador. La ubicación sí funciona en el navegador. En un emulador hay que simular ambos desde Extended controls.

## Diseño

El diseño de la interfaz fue realizado con **Lovable** y adaptado a Ionic + React. Usa la identidad visual de AlertaU: azul marino y turquesa, tipografía Poppins, tarjetas redondeadas y pines de color por categoría. Los estilos están en `src/theme.css`.

Repositorio del diseño en Lovable: https://github.com/Michelburgos/modo-claro-sunlit-canvas.git 

## Evidencias

Capturas de pantalla en la carpeta /EVIDENCIAS

Michel Dahiana Burgos Santos
