using System.Diagnostics;
using System.Globalization;
using System.Windows;
using System.Windows.Controls;
using System.Windows.Input;
using System.Windows.Media;
using Microsoft.Win32;
using VinovimFormat.Services;
using IOPath = System.IO.Path;
using Directory = System.IO.Directory;

namespace VinovimFormat;

public partial class MainWindow
{
    private Definicoes _def = Definicoes.Carregar();
    private bool _aPreencher;
    private bool _ecraInteiro = true;

    // ───────────────────────── Ecrã inteiro ─────────────────────────

    private void AplicarEcra(bool inteiro)
    {
        _ecraInteiro = inteiro;
        WindowState = WindowState.Normal;
        if (inteiro)
        {
            // Sem moldura e sem redimensionar, a janela maximizada cobre tudo, incluindo a barra de tarefas.
            ResizeMode = ResizeMode.NoResize;
            WindowState = WindowState.Maximized;
        }
        else
        {
            // Modo janela: ocupa a área de trabalho e deixa a barra de tarefas à vista.
            WindowStartupLocation = WindowStartupLocation.Manual;
            ResizeMode = ResizeMode.CanResize;
            var area = SystemParameters.WorkArea;
            Left = area.Left; Top = area.Top; Width = area.Width; Height = area.Height;
        }
        IcEcra.Data = (Geometry)FindResource(inteiro ? "IcExitFull" : "IcFull");
        BtnEcra.ToolTip = inteiro ? "Sair do ecrã inteiro (F11)" : "Ecrã inteiro (F11)";
    }

    private void AplicarEscala(double escala)
    {
        Raiz.LayoutTransform = Math.Abs(escala - 1.0) < 0.001 ? Transform.Identity : new ScaleTransform(escala, escala);
    }

    private void AlternarEcra()
    {
        _def.EcraInteiro = !_ecraInteiro;
        _def.Guardar();
        AplicarEcra(_def.EcraInteiro);
        if (RolagemDefinicoes.Visibility == Visibility.Visible) PreencherDefinicoes();
    }

    private void Window_PreviewKeyDown(object sender, KeyEventArgs e)
    {
        if (e.Key == Key.F11) { AlternarEcra(); e.Handled = true; }
        else if (e.Key == Key.Escape && RolagemDefinicoes.Visibility == Visibility.Visible) { MostrarDefinicoes(false); e.Handled = true; }
    }

    private void BarraTopo_MouseDown(object sender, MouseButtonEventArgs e)
    {
        if (e.ClickCount == 2) AlternarEcra();
    }

    private void BtnMinimizar_Click(object sender, RoutedEventArgs e) => WindowState = WindowState.Minimized;
    private void BtnEcra_Click(object sender, RoutedEventArgs e) => AlternarEcra();
    private void BtnFecharTopo_Click(object sender, RoutedEventArgs e) => Close();

    // ───────────────────────── Página de definições ─────────────────────────

    private void BtnDefinicoes_Click(object sender, RoutedEventArgs e)
        => MostrarDefinicoes(RolagemDefinicoes.Visibility != Visibility.Visible);

    private void MostrarDefinicoes(bool mostrar)
    {
        if (mostrar) PreencherDefinicoes();
        RolagemDefinicoes.Visibility = mostrar ? Visibility.Visible : Visibility.Collapsed;
        Rolagem.Visibility = mostrar ? Visibility.Collapsed : Visibility.Visible;
        BarraNavegacao.Visibility = mostrar ? Visibility.Collapsed : Visibility.Visible;
        if (mostrar) { RolagemDefinicoes.ScrollToTop(); Animar(RolagemDefinicoes); }
    }

    private void PreencherDefinicoes()
    {
        _aPreencher = true;
        try
        {
            ChkEcraInteiro.IsChecked = _ecraInteiro;
            ChkAtualizacoes.IsChecked = _def.VerificarAtualizacoes;
            ChkProcurarIso.IsChecked = _def.ProcurarIsoAutomatica;
            CmbEscala.SelectedIndex = 1;
            foreach (ComboBoxItem item in CmbEscala.Items)
            {
                if (double.TryParse((string)item.Tag, NumberStyles.Float, CultureInfo.InvariantCulture, out var v) && Math.Abs(v - _def.Escala) < 0.001)
                    CmbEscala.SelectedItem = item;
            }
            var pasta = PastaIsosValida();
            TxtPastaIsos.Text = pasta is null ? "A app pergunta onde guardar de cada vez." : pasta;
            BtnPastaIsosAbrir.IsEnabled = pasta is not null;
            BtnPastaIsosLimpar.IsEnabled = _def.PastaIsos is not null;
            var v3 = UpdateService.VersaoAtual;
            TxtVersaoDef.Text = $"Vinovim Windows Format {v3.Major}.{v3.Minor}.{Math.Max(0, v3.Build)}" +
                                (_sistema is null ? "" : $"  ·  {_sistema.NomeSistema}");
            BtnDesinstalarDef.IsEnabled = UpdateService.CaminhoDesinstalador() is not null;
            TxtEstadoAtualizacaoDef.Text = _atualizacao is null
                ? $"Está a usar a versão {v3.Major}.{v3.Minor}.{Math.Max(0, v3.Build)}."
                : $"A versão {_atualizacao.Etiqueta} está disponível: use \"Atualizar agora\" na barra lateral.";
        }
        finally { _aPreencher = false; }
    }

    private string? PastaIsosValida()
    {
        var p = _def.PastaIsos;
        try { return !string.IsNullOrWhiteSpace(p) && Directory.Exists(p) ? p : null; }
        catch { return null; }
    }

    private void Definicao_Mudou(object sender, RoutedEventArgs e)
    {
        if (_aPreencher) return;
        _def.VerificarAtualizacoes = ChkAtualizacoes.IsChecked == true;
        _def.ProcurarIsoAutomatica = ChkProcurarIso.IsChecked == true;
        var inteiro = ChkEcraInteiro.IsChecked == true;
        _def.EcraInteiro = inteiro;
        _def.Guardar();
        if (inteiro != _ecraInteiro) AplicarEcra(inteiro);
    }

    private void CmbEscala_SelectionChanged(object sender, SelectionChangedEventArgs e)
    {
        if (_aPreencher || CmbEscala.SelectedItem is not ComboBoxItem item) return;
        if (!double.TryParse((string)item.Tag, NumberStyles.Float, CultureInfo.InvariantCulture, out var v)) return;
        _def.Escala = v;
        _def.Guardar();
        AplicarEscala(v);
    }

    private void BtnPastaIsos_Click(object sender, RoutedEventArgs e)
    {
        var dlg = new OpenFolderDialog { Title = "Pasta onde guardar as ISOs do Windows" };
        var atual = PastaIsosValida();
        if (atual is not null) dlg.InitialDirectory = atual;
        if (dlg.ShowDialog(this) != true) return;
        _def.PastaIsos = dlg.FolderName;
        _def.Guardar();
        PreencherDefinicoes();
    }

    private void BtnPastaIsosLimpar_Click(object sender, RoutedEventArgs e)
    {
        _def.PastaIsos = null;
        _def.Guardar();
        PreencherDefinicoes();
    }

    private void BtnPastaIsosAbrir_Click(object sender, RoutedEventArgs e)
    {
        var p = PastaIsosValida();
        if (p is not null) Abrir(p);
    }

    private void BtnAbrirPastaLogs_Click(object sender, RoutedEventArgs e)
    {
        try { var pasta = IOPath.GetDirectoryName(_log.Arquivo); if (pasta is not null && Directory.Exists(pasta)) Abrir(pasta); }
        catch { }
    }

    private async void BtnProcurarAtualizacoes_Click(object sender, RoutedEventArgs e)
    {
        BtnProcurarAtualizacoes.IsEnabled = false;
        TxtEstadoAtualizacaoDef.Text = "A procurar…";
        try
        {
            await VerificarAtualizacaoAsync();
            var v = UpdateService.VersaoAtual;
            TxtEstadoAtualizacaoDef.Text = _atualizacao is null
                ? "Já tem a versão mais recente (ou não há ligação à internet)."
                : $"A versão {_atualizacao.Etiqueta} está disponível: use \"Atualizar agora\" na barra lateral.";
        }
        finally { BtnProcurarAtualizacoes.IsEnabled = true; }
    }

    private void BtnSite_Click(object sender, RoutedEventArgs e) => Abrir("https://vinovimwindows.vercel.app");
    private void BtnGithub_Click(object sender, RoutedEventArgs e) => Abrir("https://github.com/" + UpdateService.Repositorio);

    private void BtnReporDef_Click(object sender, RoutedEventArgs e)
    {
        _def = new Definicoes();
        _def.Guardar();
        AplicarEscala(_def.Escala);
        AplicarEcra(_def.EcraInteiro);
        PreencherDefinicoes();
    }
}
