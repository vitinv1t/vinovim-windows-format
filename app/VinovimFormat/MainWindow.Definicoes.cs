using System.Globalization;
using System.Windows;
using System.Windows.Controls;
using System.Windows.Input;
using System.Windows.Media;
using Microsoft.Win32;
using VinovimFormat.Services;
using IOPath = System.IO.Path;

namespace VinovimFormat;

/// <summary>Ecrã inteiro, escala, página de definições e idioma.</summary>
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
        BtnEcra.ToolTip = Loc.T(inteiro ? "Sair do ecrã inteiro (F11)" : "Ecrã inteiro (F11)");
    }

    private void AplicarEscala(double escala)
    {
        Raiz.LayoutTransform = Math.Abs(escala - 1.0) < 0.001 ? Transform.Identity : new ScaleTransform(escala, escala);
        // Depois do novo layout, volta a recortar o conteúdo e a posicionar os destaques da barra.
        Dispatcher.BeginInvoke(new Action(() =>
        {
            UpdateLayout();
            ArredondarConteudo();
            if (_barraIniciada) { PosicionarDestaques(true); Quadros.Adicionar(PassoBarra); }
        }), System.Windows.Threading.DispatcherPriority.Loaded);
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
        if (CommandKey(e)) { e.Handled = true; return; }
        if (Palette.IsVisible) return;
        if (e.Key == Key.F11) { AlternarEcra(); e.Handled = true; }
        else if (e.Key == Key.Escape && _centroAberto) { MostrarCentro(false); e.Handled = true; }
        else if (e.Key == Key.Escape && RolagemDefinicoes.Visibility == Visibility.Visible) { MostrarDefinicoes(false); e.Handled = true; }
        else if (e.Key == Key.V && Keyboard.Modifiers == ModifierKeys.Control && ColarIso()) e.Handled = true;
        else if (TratarAtalhos(e)) e.Handled = true;
    }

    /// <summary>
    /// Ctrl+V no passo da ISO: usa uma ISO copiada no Explorador. O Windows não deixa arrastar ficheiros de um
    /// Explorador normal para uma app de administrador, mas a área de transferência funciona sempre.
    /// </summary>
    private bool ColarIso()
    {
        if (_passo != 2 || _ocupado || _execucaoIniciada || Zona.Estado == EstadoZona.Processando) return false;
        if (e_TextoFocado()) return false;
        try
        {
            if (!Clipboard.ContainsFileDropList()) return false;
            var iso = Clipboard.GetFileDropList().Cast<string>().FirstOrDefault(f => f.EndsWith(".iso", StringComparison.OrdinalIgnoreCase));
            if (iso is null) return false;
            _ = CarregarIsoAsync(iso);
            return true;
        }
        catch { return false; }
    }

    private static bool e_TextoFocado() => Keyboard.FocusedElement is System.Windows.Controls.Primitives.TextBoxBase or TextBox;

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
        DesenharPassos();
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
            foreach (ComboBoxItem item in CmbIdioma.Items)
                if ((string)item.Tag == Loc.Codigo(Loc.Atual)) CmbIdioma.SelectedItem = item;

            var pasta = PastaIsosValida();
            TxtPastaIsos.Text = pasta is null ? Loc.T("A app pergunta onde guardar de cada vez.") : pasta;
            BtnPastaIsosAbrir.IsEnabled = pasta is not null;
            BtnPastaIsosLimpar.IsEnabled = _def.PastaIsos is not null;
            var v3 = UpdateService.VersaoAtual;
            var versao = $"{v3.Major}.{v3.Minor}.{Math.Max(0, v3.Build)}";
            TxtVersaoDef.Text = $"Vinovim Windows Format {versao}" + (_sistema is null ? "" : $"  ·  {_sistema.NomeSistema}");
            BtnDesinstalarDef.IsEnabled = UpdateService.CaminhoDesinstalador() is not null;
            TxtEstadoAtualizacaoDef.Text = _atualizacao is null
                ? Loc.F("Está a usar a versão {0}.", versao)
                : Loc.F("A versão {0} está disponível: use \"Atualizar agora\" na barra lateral.", _atualizacao.Etiqueta);
            CartaoNotif.Ligar(_def);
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
        var dlg = new OpenFolderDialog { Title = Loc.T("Pasta onde guardar as ISOs do Windows") };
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
        TxtEstadoAtualizacaoDef.Text = Loc.T("A procurar…");
        try
        {
            await VerificarAtualizacaoAsync();
            var v = UpdateService.VersaoAtual;
            TxtEstadoAtualizacaoDef.Text = _atualizacao is null
                ? Loc.T("Já tem a versão mais recente (ou não há ligação à internet).")
                : Loc.F("A versão {0} está disponível: use \"Atualizar agora\" na barra lateral.", _atualizacao.Etiqueta);
        }
        finally { BtnProcurarAtualizacoes.IsEnabled = true; }
    }

    private void BtnSite_Click(object sender, RoutedEventArgs e) => Abrir(UpdateService.Site + "/?lang=" + Loc.Codigo(Loc.Atual));
    private void BtnGithub_Click(object sender, RoutedEventArgs e) => Abrir("https://github.com/" + UpdateService.Repositorio);

    private void BtnReporDef_Click(object sender, RoutedEventArgs e)
    {
        _def = new Definicoes();
        _def.Guardar();
        AplicarEscala(_def.Escala);
        AplicarEcra(_def.EcraInteiro);
        if (Loc.Atual != Idioma.PtPT) AplicarIdioma(Idioma.PtPT);
        else PreencherDefinicoes();
        _recolhida = _def.BarraRecolhida;
        _largura.Alvo = _recolhida ? LarguraRecolhida : LarguraAberta;
        Quadros.Adicionar(PassoBarra);
    }

    // ───────────────────────── Idioma ─────────────────────────

    private void CmbIdioma_SelectionChanged(object sender, SelectionChangedEventArgs e)
    {
        if (_aPreencher || CmbIdioma.SelectedItem is not ComboBoxItem item) return;
        var novo = Loc.DeCodigo((string)item.Tag);
        if (novo == Loc.Atual) return;
        if (_ocupado)
        {
            Caixa("Aguarde que a operação em curso termine para mudar o idioma.");
            _aPreencher = true;
            foreach (ComboBoxItem i in CmbIdioma.Items)
                if ((string)i.Tag == Loc.Codigo(Loc.Atual)) CmbIdioma.SelectedItem = i;
            _aPreencher = false;
            return;
        }
        AplicarIdioma(novo);
    }

    /// <summary>Muda o idioma de toda a app já, sem reiniciar, e guarda a escolha.</summary>
    private void AplicarIdioma(Idioma novo)
    {
        _def.CodigoIdioma = Loc.Codigo(novo);
        _def.Guardar();
        Loc.Definir(novo);
        RefrescarIdioma();
    }

    /// <summary>Retraduz o que está escrito no XAML e volta a desenhar os textos criados pelo código.</summary>
    private void RefrescarIdioma()
    {
        Loc.Aplicar(this);

        AtualizarTextoVersao();
        BtnEcra.ToolTip = Loc.T(_ecraInteiro ? "Sair do ecrã inteiro (F11)" : "Ecrã inteiro (F11)");
        DesenharPassos();
        AtualizarBotoes();
        AtualizarIntroIso();
        if (CmbVersao.SelectedIndex >= 0 && _download is null) CmbVersao_SelectionChanged(CmbVersao, null!);
        if (_atualizacao is not null && BarraAtualizacao.Visibility != Visibility.Visible)
            TxtAtualizacao.Text = Loc.F("A versão {0} já está disponível", _atualizacao.Etiqueta);

        // Diagnóstico e ISO voltam a ser avaliados com os textos do novo idioma (sem repetir a análise do PC).
        if (_sistema is not null && PainelAgenteDiag.Visibility != Visibility.Visible) ApresentarDiagnostico(false);
        if (_iso is not null && _sistema is not null) { MostrarCompatibilidade(); AtualizarTextoIso(); }
        if (_isoPronta && _caminhoIso is not null)
        {
            var nome = IOPath.GetFileName(_caminhoIso);
            var gb = $"{new FileInfo(_caminhoIso).Length / 1024d / 1024 / 1024:0.0}";
            if (_isoOk && !_hashDivergente) Zona.Definir(EstadoZona.Pronto, "ISO pronta", "{0} · {1} GB", nome, gb);
            else Zona.Definir(EstadoZona.Erro, "Esta ISO precisa de atenção", "{0} · veja os avisos abaixo ou escolha outra ISO.", nome);
        }
        else Zona.RefrescarIdioma();
        if (!string.IsNullOrEmpty(TxtHash.Text) && TxtHash.Text.Length != 64 && _ctsHash is { IsCancellationRequested: false } && ProgressoHash.Visibility == Visibility.Visible)
            TxtHash.Text = Loc.T("A calcular SHA-256…");
        CompararHash();

        AgenteDiag.RefrescarIdioma();
        AgenteIso.RefrescarIdioma();
        AgenteExec.RefrescarIdioma();
        BtnApagarIso.RefrescarIdioma();
        BtnConfFormatar.RefrescarIdioma();
        BtnConfCancelar.RefrescarIdioma();
        Medidor.RefrescarIdioma();
        CartaoNotif.RefrescarIdioma();

        if (_passo == 3 && !_execucaoIniciada && _sistema is not null) PrepararConfirmacao();
        if (_execucaoIniciada)
        {
            TxtTituloExec.Text = Loc.F(_tituloExec.Pt, _tituloExec.Args);
            TxtStatusExec.Text = _statusExec.Pt.Length == 0 ? "" : Loc.F(_statusExec.Pt, _statusExec.Args);
            RenderConclusao();
            BtnMostrarLog.Content = Loc.T(TxtLog.Visibility == Visibility.Visible ? "Ocultar registo detalhado" : "Mostrar registo detalhado");
        }

        ListaNotif.ItemsSource = null;
        ListaNotif.ItemsSource = _notificacoes;
        AtualizarMarcaNotif();
        PreencherDefinicoes();
        if (_sistema is not null) _log.Info($"Idioma: {Loc.Nome(Loc.Atual)}");
    }
}
