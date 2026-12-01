using System;
using System.Diagnostics;
using System.IO;
using System.IO.Compression;
using System.Reflection;
using System.Threading.Tasks;
using System.Windows;
using System.Windows.Input;
using System.Runtime.InteropServices;
using Microsoft.Win32;

namespace VinovimSetup
{
    public partial class MainWindow : Window
    {
        private const string NomeApp = "Vinovim Windows Format";
        private const string ExeApp = "VinovimWindowsFormat.exe";
        private const string ExeRemocao = "Desinstalar.exe";
        private const string ChaveRegisto = @"Software\Microsoft\Windows\CurrentVersion\Uninstall\VinovimWindowsFormat";

        private readonly bool _remover;
        private readonly bool _atualizar;
        private static readonly string NomeRemocao = L.T("Desinstalar") + " " + NomeApp;
        private readonly string _versao;
        private string _pastaInstalada;
        private bool _ocupado;

        public MainWindow()
        {
            InitializeComponent();
            L.Aplicar(this);

            var v = Assembly.GetExecutingAssembly().GetName().Version;
            _versao = v == null ? "" : v.Major + "." + v.Minor + "." + v.Build;
            TxtVersao.Text = L.T("Versão ") + _versao;

            _remover = Array.Exists(Environment.GetCommandLineArgs(), a => a.Equals("/uninstall", StringComparison.OrdinalIgnoreCase));
            _atualizar = Array.Exists(Environment.GetCommandLineArgs(), a => a.Equals("/update", StringComparison.OrdinalIgnoreCase));
            TxtPasta.Text = Path.Combine(Environment.GetFolderPath(Environment.SpecialFolder.LocalApplicationData), "Programs", NomeApp);

            if (_remover)
            {
                Mostrar(PaginaRemover);
                return;
            }

            // Se já estiver instalado, passa a ser uma atualização.
            var existente = LerPastaInstalada();
            if (existente != null)
            {
                TxtPasta.Text = existente;
                TxtTituloBoasVindas.Text = L.T("Atualizar o Vinovim Windows Format");
                TxtTextoBoasVindas.Text = L.T("Já está instalado neste computador. A atualização mantém a pasta e os atalhos.");
                BtnInstalar.Content = L.T("Atualizar");
                BtnDesinstalarExistente.Visibility = Visibility.Visible;
                if (_atualizar) Loaded += (s, e) => _ = Instalar(true);
            }
        }

        // Já instalado: o utilizador pode desinstalar a qualquer momento, a partir deste mesmo instalador.
        private void DesinstalarExistente_Click(object sender, RoutedEventArgs e)
        {
            Mostrar(PaginaRemover);
        }

        private void Arrastar(object sender, MouseButtonEventArgs e)
        {
            if (e.ButtonState == MouseButtonState.Pressed) DragMove();
        }

        private void Mostrar(UIElement pagina)
        {
            PaginaBoasVindas.Visibility = Visibility.Collapsed;
            PaginaOpcoes.Visibility = Visibility.Collapsed;
            PaginaProgresso.Visibility = Visibility.Collapsed;
            PaginaConcluido.Visibility = Visibility.Collapsed;
            PaginaRemover.Visibility = Visibility.Collapsed;
            pagina.Visibility = Visibility.Visible;
            BtnFecharTopo.Visibility = pagina == PaginaProgresso ? Visibility.Collapsed : Visibility.Visible;
        }

        private static string LerPastaInstalada()
        {
            try
            {
                using (var k = Registry.CurrentUser.OpenSubKey(ChaveRegisto))
                {
                    var p = k == null ? null : k.GetValue("InstallLocation") as string;
                    return string.IsNullOrWhiteSpace(p) ? null : p;
                }
            }
            catch { return null; }
        }

        private void Fechar_Click(object sender, RoutedEventArgs e)
        {
            if (!_ocupado) Close();
        }

        private void Personalizar_Click(object sender, RoutedEventArgs e) => Mostrar(PaginaOpcoes);

        private void Voltar_Click(object sender, RoutedEventArgs e) => Mostrar(PaginaBoasVindas);

        private void Procurar_Click(object sender, RoutedEventArgs e)
        {
            using (var d = new System.Windows.Forms.FolderBrowserDialog())
            {
                d.Description = L.T("Escolha a pasta onde instalar");
                d.ShowNewFolderButton = true;
                if (d.ShowDialog() == System.Windows.Forms.DialogResult.OK)
                    TxtPasta.Text = Path.Combine(d.SelectedPath, NomeApp);
            }
        }

        private void Instalar_Click(object sender, RoutedEventArgs e) => _ = Instalar();

        private void InstalarOpcoes_Click(object sender, RoutedEventArgs e) => _ = Instalar();

        private async Task Instalar(bool abrirNoFim = false)
        {
            var pasta = TxtPasta.Text.Trim();
            string erro = ValidarPasta(pasta);
            if (erro != null)
            {
                Mostrar(PaginaOpcoes);
                TxtErroPasta.Text = erro;
                TxtErroPasta.Visibility = Visibility.Visible;
                return;
            }
            TxtErroPasta.Visibility = Visibility.Collapsed;

            var ambiente = ChkAmbiente.IsChecked == true;
            if (abrirNoFim) ambiente = File.Exists(Path.Combine(Environment.GetFolderPath(Environment.SpecialFolder.DesktopDirectory), NomeApp + ".lnk"));
            var iniciar = ChkIniciar.IsChecked == true;
            Mostrar(PaginaProgresso);
            _ocupado = true;

            try
            {
                await Task.Run(() => Executar(pasta, ambiente, iniciar));
                _pastaInstalada = pasta;
                if (abrirNoFim) { Abrir_Click(null, null); return; }
                MostrarFim(true, L.T("Instalado."), L.T("O Vinovim Windows Format está pronto. Encontra-o no menu Iniciar") + (ambiente ? L.T(" e no ambiente de trabalho") : "") + L.F(". Para desinstalar, use Aplicações instaladas ou o atalho \"{0}\" no menu Iniciar.", NomeRemocao));
            }
            catch (Exception ex)
            {
                MostrarFim(false, L.T("Não foi possível instalar."), ex.Message + "\n\n" + L.T("Se a aplicação estiver aberta, feche-a e tente outra vez."));
            }
            finally
            {
                _ocupado = false;
            }
        }

        private static string ValidarPasta(string pasta)
        {
            if (string.IsNullOrWhiteSpace(pasta) || !Path.IsPathRooted(pasta)) return L.T("Indique uma pasta completa, por exemplo C:\\Programas\\Vinovim.");
            try
            {
                var completo = Path.GetFullPath(pasta);
                if (Path.GetPathRoot(completo).Equals(completo, StringComparison.OrdinalIgnoreCase)) return L.T("Escolha uma pasta, não a raiz do disco.");
            }
            catch { return L.T("O caminho indicado não é válido."); }
            return null;
        }

        private void Progresso(double valor, string texto)
        {
            Dispatcher.Invoke(() =>
            {
                Barra.Value = valor;
                TxtPercentagem.Text = (int)valor + "%";
                if (texto != null) TxtPassoProgresso.Text = texto;
            });
        }

        private void Executar(string pasta, bool ambiente, bool iniciar)
        {
            Progresso(2, L.T("A fechar a aplicação, se estiver aberta…"));
            FecharAppAberta();
            Progresso(4, L.T("A preparar a pasta…"));
            Directory.CreateDirectory(pasta);

            Progresso(8, L.T("A copiar a aplicação…"));
            var destino = Path.Combine(pasta, ExeApp);
            using (var recurso = Assembly.GetExecutingAssembly().GetManifestResourceStream("app.gz"))
            {
                if (recurso == null) throw new InvalidOperationException(L.T("Este instalador não contém a aplicação (compilação de desenvolvimento)."));
                var temporario = destino + ".novo";
                using (var gz = new GZipStream(recurso, CompressionMode.Decompress))
                using (var saida = new FileStream(temporario, FileMode.Create, FileAccess.Write, FileShare.None))
                {
                    var buffer = new byte[1024 * 256];
                    int n;
                    while ((n = gz.Read(buffer, 0, buffer.Length)) > 0)
                    {
                        saida.Write(buffer, 0, n);
                        Progresso(8 + 72.0 * recurso.Position / Math.Max(1, recurso.Length), null);
                    }
                }
                if (File.Exists(destino)) File.Delete(destino);
                File.Move(temporario, destino);
            }

            Progresso(82, L.T("A preparar a remoção…"));
            File.Copy(Assembly.GetExecutingAssembly().Location, Path.Combine(pasta, ExeRemocao), true);

            Progresso(88, L.T("A criar atalhos…"));
            var inicio = Path.Combine(Environment.GetFolderPath(Environment.SpecialFolder.Programs), NomeApp + ".lnk");
            var trabalho = Path.Combine(Environment.GetFolderPath(Environment.SpecialFolder.DesktopDirectory), NomeApp + ".lnk");
            var removerLnk = Path.Combine(Environment.GetFolderPath(Environment.SpecialFolder.Programs), NomeRemocao + ".lnk");
            if (iniciar) CriarAtalho(inicio, destino, pasta); else ApagarSeExistir(inicio);
            CriarAtalho(removerLnk, Path.Combine(pasta, ExeRemocao), pasta, "/uninstall", NomeRemocao);
            if (ambiente) CriarAtalho(trabalho, destino, pasta); else ApagarSeExistir(trabalho);

            AtualizarIcones();
            Progresso(95, L.T("A registar no Windows…"));
            using (var k = Registry.CurrentUser.CreateSubKey(ChaveRegisto))
            {
                k.SetValue("DisplayName", NomeApp);
                k.SetValue("DisplayVersion", _versao);
                k.SetValue("Publisher", "Vinovim");
                k.SetValue("InstallLocation", pasta);
                k.SetValue("DisplayIcon", destino + ",0");
                k.SetValue("UninstallString", "\"" + Path.Combine(pasta, ExeRemocao) + "\" /uninstall");
                k.SetValue("URLInfoAbout", "https://vinovimwindows.vercel.app");
                k.SetValue("NoModify", 1, RegistryValueKind.DWord);
                k.SetValue("NoRepair", 1, RegistryValueKind.DWord);
                k.SetValue("EstimatedSize", (int)(new FileInfo(destino).Length / 1024), RegistryValueKind.DWord);
            }

            Progresso(100, L.T("Concluído."));
        }

        private static void ApagarSeExistir(string ficheiro)
        {
            try { if (File.Exists(ficheiro)) File.Delete(ficheiro); } catch { }
        }

        [DllImport("shell32.dll")]
        private static extern void SHChangeNotify(int evento, uint flags, IntPtr a, IntPtr b);

        // Faz o Windows esquecer ícones antigos (atalhos, barra de tarefas) da versão anterior.
        private static void AtualizarIcones()
        {
            try { SHChangeNotify(0x08000000, 0, IntPtr.Zero, IntPtr.Zero); } catch { }
            foreach (var arg in new[] { "-ClearIconCache", "-show" })
            {
                try
                {
                    var p = Process.Start(new ProcessStartInfo("ie4uinit.exe", arg) { CreateNoWindow = true, UseShellExecute = false });
                    if (p != null) p.WaitForExit(4000);
                }
                catch { }
            }
        }

        private static void FecharAppAberta()
        {
            try
            {
                foreach (var p in Process.GetProcessesByName(Path.GetFileNameWithoutExtension(ExeApp)))
                {
                    try { if (!p.WaitForExit(8000)) { p.Kill(); p.WaitForExit(4000); } } catch { }
                }
            }
            catch { }
        }

        private static void CriarAtalho(string atalho, string alvo, string pasta, string argumentos = null, string descricao = null)
        {
            var tipo = Type.GetTypeFromProgID("WScript.Shell");
            if (tipo == null) return;
            dynamic shell = Activator.CreateInstance(tipo);
            dynamic l = shell.CreateShortcut(atalho);
            l.TargetPath = alvo;
            l.WorkingDirectory = pasta;
            l.IconLocation = alvo + ",0";
            l.Description = descricao ?? NomeApp;
            if (argumentos != null) l.Arguments = argumentos;
            l.Save();
        }

        private void MostrarFim(bool sucesso, string titulo, string texto)
        {
            TxtTituloConcluido.Text = titulo;
            TxtTextoConcluido.Text = texto;
            BtnAbrir.Visibility = sucesso ? Visibility.Visible : Visibility.Collapsed;
            if (!sucesso)
            {
                SeloConcluido.Background = (System.Windows.Media.Brush)FindResource("Erro");
                IcConcluido.Data = (System.Windows.Media.Geometry)FindResource("IcX");
            }
            Mostrar(PaginaConcluido);
        }

        private void Abrir_Click(object sender, RoutedEventArgs e)
        {
            try
            {
                if (_pastaInstalada != null)
                    Process.Start(new ProcessStartInfo(Path.Combine(_pastaInstalada, ExeApp)) { UseShellExecute = true, WorkingDirectory = _pastaInstalada });
            }
            catch { }
            Close();
        }

        private async void Remover_Click(object sender, RoutedEventArgs e)
        {
            Mostrar(PaginaProgresso);
            TxtTituloProgresso.Text = L.T("A remover…");
            _ocupado = true;
            var pasta = LerPastaInstalada() ?? AppDomain.CurrentDomain.BaseDirectory.TrimEnd('\\');
            try
            {
                await Task.Run(() =>
                {
                    Progresso(20, L.T("A remover os atalhos…"));
                    ApagarSeExistir(Path.Combine(Environment.GetFolderPath(Environment.SpecialFolder.Programs), NomeApp + ".lnk"));
                    ApagarSeExistir(Path.Combine(Environment.GetFolderPath(Environment.SpecialFolder.DesktopDirectory), NomeApp + ".lnk"));
                    ApagarSeExistir(Path.Combine(Environment.GetFolderPath(Environment.SpecialFolder.Programs), NomeRemocao + ".lnk"));
                    FecharAppAberta();
                    Progresso(55, L.T("A remover o registo…"));
                    Registry.CurrentUser.DeleteSubKey(ChaveRegisto, false);
                    Progresso(80, L.T("A remover os ficheiros…"));
                    var exe = Path.Combine(pasta, ExeApp);
                    ApagarSeExistir(exe);
                    Progresso(100, L.T("Concluído."));
                });

                // O desinstalador está dentro da pasta: um processo à parte apaga-a quando este terminar.
                var cmd = "/c ping 127.0.0.1 -n 3 >nul & rd /s /q \"" + pasta + "\"";
                Process.Start(new ProcessStartInfo("cmd.exe", cmd) { CreateNoWindow = true, UseShellExecute = false, WindowStyle = ProcessWindowStyle.Hidden });
                MostrarFim(true, L.T("Removido."), L.T("O Vinovim Windows Format foi removido deste computador."));
                BtnAbrir.Visibility = Visibility.Collapsed;
            }
            catch (Exception ex)
            {
                MostrarFim(false, L.T("Não foi possível remover."), ex.Message + "\n\n" + L.T("Se a aplicação estiver aberta, feche-a e tente outra vez."));
            }
            finally
            {
                _ocupado = false;
            }
        }
    }
}
