<p align="center">
  <img src="web/public/favicon.svg" width="72" height="72" alt="">
</p>

<h1 align="center">Vinovim Windows Format</h1>

<p align="center">Formatea y reinstala Windows 10 y 11 <b>sin pendrive</b>, o repara un "Restablecer este PC" averiado.</p>

<p align="center">
  <a href="https://vinovimwindows.vercel.app/?lang=es">Sitio web y descarga</a> ·
  <a href="../../releases/latest">Última versión</a> ·
  <a href="#cómo-funciona">Cómo funciona</a>
</p>

<p align="center"><a href="README.md">Português (Portugal)</a> · <a href="README.en.md">English</a> · <b>Español</b> · <a href="README.pt-BR.md">Português (Brasil)</a></p>

---

## Qué hace

Un asistente de 4 pasos que se ejecuta con privilegios de administrador:

| Paso | Qué ocurre |
| --- | --- |
| 1. Diagnóstico | Espacio libre (mín. 15 GB), energía, arquitectura x64/ARM64, clave y activación de Windows, estado del disco, BitLocker |
| 2. Modo | **Modo 1** partición temporal y arranque en el instalador · **Modo 2** setup.exe (limpia o conservar archivos) · **Modo 3** reparar (DISM, SFC, reagentc) |
| 3. ISO | ISO oficial de Microsoft, comprobación SHA-256, compatibilidad de arquitectura, idioma y edición |
| 4. Confirmación | Escribir FORMATEAR, punto de restauración, copia de controladores, Wi-Fi y clave de BitLocker, registro en tiempo real, modo de prueba |

## Novedades de la versión 4.0.0

- **Barra lateral nueva**, plegable (`Ctrl+B`), con resaltado elástico, consejos con atajos y solo información de la app.
- **Centro de notificaciones** (`Ctrl+N`): nueva versión, avisos del diagnóstico, ISO lista y operación terminada. Cada tipo se activa o desactiva en Ajustes.
- **Medidor de almacenamiento** en el diagnóstico, con acceso directo al Liberador de espacio en disco.
- **Suelte la ISO** en la ventana, con anillo de progreso y marca verde. Las descargas muestran sus pasos como un asistente.
- **Mantener para eliminar** la ISO elegida, sin clics accidentales.
- **Texto animado** mientras la app prepara o ejecuta cada paso.
- **4 idiomas** en la app, el sitio web y el instalador: portugués (Portugal), inglés, español y portugués (Brasil). Se cambia en Ajustes, sin reiniciar.
- **Pantalla completa real** (`F11`), cubriendo la barra de tareas, y botones planos sin contornos de foco.

## Cómo funciona

El Modo 1 sustituye el pendrive por una partición en el propio disco:

1. Reduce `C:` en unos 8 GB y crea la partición `VINOVIM_BOOT` (NTFS, sin letra).
2. Copia allí el contenido de la ISO.
3. Crea una entrada en el BCD que arranca `boot.wim` en ramdisk, solo en el próximo reinicio (`bcdedit /bootsequence`).
4. En el Windows nuevo, `SetupComplete.cmd` borra la partición, devuelve el espacio a `C:` y elimina la entrada de arranque.

Si algo falla antes de reiniciar, la app deshace la partición sola.

## Idiomas

El texto original es portugués de Portugal. Cada idioma es un diccionario (`app/VinovimFormat/Idiomas/` en la app, `web/lib/traducoes.ts` en el sitio). Un texto sin traducción aparece en portugués de Portugal, nunca en blanco. El registro técnico detallado (comandos y salida de Windows) se mantiene en portugués de Portugal para facilitar el soporte. En el sitio use el selector del menú o `?lang=en`, `?lang=es`, `?lang=pt-BR`.

## Estructura

```
vinovim-windows-format/
├── app/                          Aplicaciones de Windows (C#)
│   ├── VinovimFormat/            App principal (.NET 10, WPF)
│   │   ├── Controls/             Barra lateral, notificaciones, medidor, soltar ISO, mantener para eliminar
│   │   ├── Idiomas/              Traducciones (en, es, pt-BR)
│   │   ├── Models/               Datos del diagnóstico, ISO, fases y notificaciones
│   │   ├── Services/             Diagnóstico, partición + BCD, setup, reparación, ISO, copia, idiomas
│   │   ├── MainWindow*.cs        Ventana principal por partes (barra, diagnóstico, ISO, ejecución, notificaciones)
│   │   └── App.xaml              Tema (colores, botones, iconos Lucide)
│   └── VinovimSetup/             Instalador (.NET Framework 4.8, ya incluido en Windows)
├── web/                          Sitio oficial (Next.js, en Vercel)
│   ├── app/                      Páginas y rutas /api
│   ├── components/               Hero, vista previa de la app, cómo funciona, selector de idioma
│   ├── lib/                      GitHub Releases, Supabase (servidor), traducciones
│   └── middleware.ts             Mantenimiento fail-closed
├── supabase/migrations/          Esquema "winformat" (mantenimiento y contador de descargas)
└── .github/workflows/
    ├── ci.yml                    Compila la app y el sitio en cada push
    └── release.yml               Genera los instaladores y SHA256SUMS.txt en cada tag vX.Y.Z
```

## Publicar una versión

Actualice `<Version>` en los dos `.csproj` y ejecute el flujo **Release** con la etiqueta (por ejemplo `v4.0.0`), o envíe la etiqueta:

```bash
git tag v4.0.0
git push origin v4.0.0
```

GitHub Actions compila los instaladores x64 y ARM64 (un solo archivo, sin dependencias), genera `SHA256SUMS.txt` y crea la release. El sitio muestra la versión nueva solo (consulta la API de GitHub Releases).

**Firma digital (opcional):** añada los secrets `AZURE_TENANT_ID`, `AZURE_CLIENT_ID`, `AZURE_CLIENT_SECRET`, `AZURE_SIGNING_ENDPOINT`, `AZURE_SIGNING_ACCOUNT` y `AZURE_SIGNING_PROFILE` (Azure Trusted Signing). Sin ellos, los .exe salen sin firmar y Windows muestra el aviso de SmartScreen.

## Desarrollo

**App** (Windows, .NET 10 SDK):

```powershell
dotnet run --project app/VinovimFormat
```

Pruebe siempre primero en una máquina virtual (Hyper-V o VirtualBox) y con el "Modo de prueba" activado en el paso 4.

**Sitio web** (Node 20+):

```bash
cd web
npm install
npm run dev
```

Variables en Vercel: `ADMIN_PATH` (dirección secreta del acceso de administrador, obligatoria para entrar). Las demás tienen valores por defecto (vea `web/.env.example`).

## Datos (Supabase)

El sitio usa un esquema propio, `winformat`, separado de todo lo demás:

| Objeto | Para qué |
| --- | --- |
| `winformat.definicoes` | Interruptor de mantenimiento de este sitio |
| `winformat.downloads` | Contador de descargas por arquitectura |
| `winformat_manutencao_ativa()` | Pública. Sin respuesta = mantenimiento (fail-closed) |
| `winformat_contar(arquitetura)` | Pública. Suma una descarga |
| `winformat_definir_manutencao(ativa)` | Solo el propietario |
| `winformat_downloads()` | Solo el propietario |

## Licencia

MIT. Usa iconos [Lucide](https://lucide.dev) (ISC).
