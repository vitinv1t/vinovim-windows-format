using System;
using System.Collections.Generic;
using System.Globalization;
using System.IO;
using System.Text.RegularExpressions;
using System.Windows;
using System.Windows.Controls;

namespace VinovimSetup
{
    /// <summary>
    /// Idioma do instalador. O texto original é português de Portugal e serve de chave.
    /// Usa o idioma escolhido na app (definicoes.json) e, se não existir, o idioma do Windows.
    /// </summary>
    internal static class L
    {
        public static readonly string Codigo = Detetar();
        private static readonly Dictionary<string, string> Mapa = Carregar(Codigo);

        private static string Detetar()
        {
            try
            {
                var f = Path.Combine(Environment.GetFolderPath(Environment.SpecialFolder.ApplicationData), "Vinovim Windows Format", "definicoes.json");
                if (File.Exists(f))
                {
                    var m = Regex.Match(File.ReadAllText(f), "\"CodigoIdioma\"\\s*:\\s*\"([^\"]+)\"");
                    if (m.Success) return Normalizar(m.Groups[1].Value);
                }
            }
            catch { /* usa o idioma do Windows */ }
            return Normalizar(CultureInfo.CurrentUICulture.Name);
        }

        private static string Normalizar(string c)
        {
            c = (c ?? "").ToLowerInvariant();
            if (c == "pt-br") return "pt-BR";
            if (c.StartsWith("pt")) return "pt-PT";
            if (c.StartsWith("es")) return "es";
            if (c.StartsWith("en")) return "en";
            return "pt-PT";
        }

        public static string T(string pt)
        {
            string r;
            return Mapa.TryGetValue(pt, out r) ? r : pt;
        }

        public static string F(string pt, params object[] args)
        {
            return string.Format(T(pt), args);
        }

        /// <summary>Traduz os textos fixos da janela (TextBlock e Button).</summary>
        public static void Aplicar(DependencyObject o)
        {
            if (o == null) return;
            var tb = o as TextBlock;
            if (tb != null && !string.IsNullOrEmpty(tb.Text)) tb.Text = T(tb.Text);
            var bt = o as Button;
            if (bt != null)
            {
                var s = bt.Content as string;
                if (s != null) bt.Content = T(s);
            }
            foreach (var filho in LogicalTreeHelper.GetChildren(o))
            {
                var d = filho as DependencyObject;
                if (d != null) Aplicar(d);
            }
        }

        private static Dictionary<string, string> Carregar(string codigo)
        {
            var d = new Dictionary<string, string>();
            if (codigo == "pt-PT") return d;
            int i = codigo == "en" ? 0 : codigo == "es" ? 1 : 2;
            foreach (var e in Dados)
            {
                var v = e[1 + i];
                if (!string.IsNullOrEmpty(v)) d[e[0]] = v;
            }
            return d;
        }

        // pt-PT | en | es | pt-BR (vazio = igual ao pt-PT)
        private static readonly string[][] Dados =
        {
            new[] { "Vinovim Windows Format", "", "", "" },
            new[] { "Versão ", "Version ", "Versión ", "Versão " },
            new[] { "Desinstalar", "Uninstall", "Desinstalar", "Desinstalar" },
            new[] { "Formate o Windows.", "Format Windows.", "Formatee Windows.", "Formate o Windows." },
            new[] { "Sem pen-drive.", "No USB stick.", "Sin pendrive.", "Sem pen drive." },
            new[] { "Fechar", "Close", "Cerrar", "Fechar" },
            new[] { "Instalar o Vinovim Windows Format", "Install Vinovim Windows Format", "Instalar Vinovim Windows Format", "Instalar o Vinovim Windows Format" },
            new[] { "Formata e reinstala o Windows 10 e 11 sem pen-drive, ou repara o Repor este PC avariado.", "Formats and reinstalls Windows 10 and 11 without a USB stick, or repairs a broken Reset this PC.", "Formatea y reinstala Windows 10 y 11 sin pendrive, o repara un Restablecer este PC averiado.", "Formata e reinstala o Windows 10 e 11 sem pen drive, ou repara o Redefinir este PC com defeito." },
            new[] { "Instala só para si, sem pedir administrador", "Installs for you only, no administrator needed", "Se instala solo para usted, sin pedir administrador", "Instala só para você, sem pedir administrador" },
            new[] { "Cria atalhos e aparece em Aplicações instaladas", "Creates shortcuts and appears in Installed apps", "Crea accesos directos y aparece en Aplicaciones instaladas", "Cria atalhos e aparece em Aplicativos instalados" },
            new[] { "Remove-se por completo, quando quiser", "Removes itself completely, whenever you like", "Se elimina por completo, cuando quiera", "Remove-se por completo, quando quiser" },
            new[] { "Instalar", "Install", "Instalar", "Instalar" },
            new[] { "Personalizar", "Customise", "Personalizar", "Personalizar" },
            new[] { "Onde instalar", "Where to install", "Dónde instalar", "Onde instalar" },
            new[] { "A pasta por omissão não precisa de permissões especiais.", "The default folder needs no special permissions.", "La carpeta predeterminada no necesita permisos especiales.", "A pasta padrão não precisa de permissões especiais." },
            new[] { "Procurar", "Browse", "Examinar", "Procurar" },
            new[] { "Atalho no ambiente de trabalho", "Desktop shortcut", "Acceso directo en el escritorio", "Atalho na área de trabalho" },
            new[] { "Atalho no menu Iniciar", "Start menu shortcut", "Acceso directo en el menú Inicio", "Atalho no menu Iniciar" },
            new[] { "Voltar", "Back", "Atrás", "Voltar" },
            new[] { "A instalar…", "Installing…", "Instalando…", "Instalando…" },
            new[] { "A preparar a pasta…", "Preparing the folder…", "Preparando la carpeta…", "Preparando a pasta…" },
            new[] { "Pronto.", "Done.", "Listo.", "Pronto." },
            new[] { "Abrir a aplicação", "Open the app", "Abrir la aplicación", "Abrir o aplicativo" },
            new[] { "Remover o Vinovim Windows Format", "Remove Vinovim Windows Format", "Eliminar Vinovim Windows Format", "Remover o Vinovim Windows Format" },
            new[] { "A aplicação, os atalhos e a entrada em Aplicações instaladas vão ser removidos. Não altera o Windows nem os seus ficheiros.", "The app, the shortcuts and the entry in Installed apps will be removed. This does not change Windows or your files.", "La aplicación, los accesos directos y la entrada en Aplicaciones instaladas se eliminarán. No modifica Windows ni sus archivos.", "O aplicativo, os atalhos e a entrada em Aplicativos instalados serão removidos. Isso não altera o Windows nem seus arquivos." },
            new[] { "Remover", "Remove", "Eliminar", "Remover" },
            new[] { "Atualizar o Vinovim Windows Format", "Update Vinovim Windows Format", "Actualizar Vinovim Windows Format", "Atualizar o Vinovim Windows Format" },
            new[] { "Já está instalado neste computador. A atualização mantém a pasta e os atalhos.", "It is already installed on this computer. The update keeps the folder and the shortcuts.", "Ya está instalado en este equipo. La actualización conserva la carpeta y los accesos directos.", "Já está instalado neste computador. A atualização mantém a pasta e os atalhos." },
            new[] { "Atualizar", "Update", "Actualizar", "Atualizar" },
            new[] { "Escolha a pasta onde instalar", "Choose the folder to install to", "Elija la carpeta donde instalar", "Escolha a pasta onde instalar" },
            new[] { "Instalado.", "Installed.", "Instalado.", "Instalado." },
            new[] { "O Vinovim Windows Format está pronto. Encontra-o no menu Iniciar", "Vinovim Windows Format is ready. You can find it in the Start menu", "Vinovim Windows Format está listo. Lo encuentra en el menú Inicio", "O Vinovim Windows Format está pronto. Você o encontra no menu Iniciar" },
            new[] { " e no ambiente de trabalho", " and on the desktop", " y en el escritorio", " e na área de trabalho" },
            new[] { ". Para desinstalar, use Aplicações instaladas ou o atalho \"{0}\" no menu Iniciar.", ". To uninstall, use Installed apps or the \"{0}\" shortcut in the Start menu.", ". Para desinstalar, use Aplicaciones instaladas o el acceso directo \"{0}\" en el menú Inicio.", ". Para desinstalar, use Aplicativos instalados ou o atalho \"{0}\" no menu Iniciar." },
            new[] { "Não foi possível instalar.", "Could not install.", "No se pudo instalar.", "Não foi possível instalar." },
            new[] { "Se a aplicação estiver aberta, feche-a e tente outra vez.", "If the app is open, close it and try again.", "Si la aplicación está abierta, ciérrela e inténtelo de nuevo.", "Se o aplicativo estiver aberto, feche-o e tente novamente." },
            new[] { "Indique uma pasta completa, por exemplo C:\\Programas\\Vinovim.", "Enter a full folder path, for example C:\\Programs\\Vinovim.", "Indique una carpeta completa, por ejemplo C:\\Programas\\Vinovim.", "Informe uma pasta completa, por exemplo C:\\Programas\\Vinovim." },
            new[] { "Escolha uma pasta, não a raiz do disco.", "Choose a folder, not the root of the disk.", "Elija una carpeta, no la raíz del disco.", "Escolha uma pasta, não a raiz do disco." },
            new[] { "O caminho indicado não é válido.", "The path entered is not valid.", "La ruta indicada no es válida.", "O caminho informado não é válido." },
            new[] { "A fechar a aplicação, se estiver aberta…", "Closing the app, if it is open…", "Cerrando la aplicación, si está abierta…", "Fechando o aplicativo, se estiver aberto…" },
            new[] { "A preparar a pasta…", "Preparing the folder…", "Preparando la carpeta…", "Preparando a pasta…" },
            new[] { "A copiar a aplicação…", "Copying the app…", "Copiando la aplicación…", "Copiando o aplicativo…" },
            new[] { "Este instalador não contém a aplicação (compilação de desenvolvimento).", "This installer does not contain the app (development build).", "Este instalador no contiene la aplicación (compilación de desarrollo).", "Este instalador não contém o aplicativo (build de desenvolvimento)." },
            new[] { "A preparar a remoção…", "Preparing the removal…", "Preparando la eliminación…", "Preparando a remoção…" },
            new[] { "A criar atalhos…", "Creating shortcuts…", "Creando accesos directos…", "Criando atalhos…" },
            new[] { "A registar no Windows…", "Registering with Windows…", "Registrando en Windows…", "Registrando no Windows…" },
            new[] { "Concluído.", "Done.", "Completado.", "Concluído." },
            new[] { "A remover…", "Removing…", "Eliminando…", "Removendo…" },
            new[] { "A remover os atalhos…", "Removing the shortcuts…", "Eliminando los accesos directos…", "Removendo os atalhos…" },
            new[] { "A remover o registo…", "Removing the registration…", "Eliminando el registro…", "Removendo o registro…" },
            new[] { "A remover os ficheiros…", "Removing the files…", "Eliminando los archivos…", "Removendo os arquivos…" },
            new[] { "Removido.", "Removed.", "Eliminado.", "Removido." },
            new[] { "O Vinovim Windows Format foi removido deste computador.", "Vinovim Windows Format was removed from this computer.", "Vinovim Windows Format se eliminó de este equipo.", "O Vinovim Windows Format foi removido deste computador." },
            new[] { "Não foi possível remover.", "Could not remove.", "No se pudo eliminar.", "Não foi possível remover." },
        };
    }
}
