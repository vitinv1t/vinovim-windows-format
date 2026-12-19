using System.ComponentModel;
using System.Diagnostics;
using System.Runtime.InteropServices;
using System.Windows;
using System.Windows.Controls;
using System.Windows.Interop;
using System.Windows.Media;
using System.Windows.Media.Animation;
using Microsoft.Web.WebView2.Core;
using VinovimFormat.Models;
using VinovimFormat.Services;

namespace VinovimFormat;

/// <summary>Núcleo da janela: arranque, navegação entre passos, atualizações da app e desinstalação.</summary>
public partial class MainWindow : Window
{
    private const string Titulo = "Vinovim Windows Format";

    private readonly Logger _log = new();
    private readonly string[] _nomesPassos = { "Diagnóstico", "Modo", "Imagem ISO", "Confirmação" };
    private readonly string[] _iconesPassos = { "IcScan", "IcLayers", "IcDisc", "IcShield" };

    private SystemInfo? _sistema;
    private IsoInfo? _iso;
    private string? _caminhoIso;
    private string? _raizIso;
    private int _passo;
    private bool _diagnosticoOk;
    private bool _isoOk;
    private bool _hashDivergente;
    private bool _ocupado;
    private bool _execucaoIniciada;
    private bool _setupIniciado;
    private bool _fechar;
    private CancellationTokenSource? _ctsHash;
    private CoreWebView2DownloadOperation? _download;
    private DownloadIsoWindow? _janelaDownload;
    private DateTime _ultimaAmostra;
    private long _bytesUltimaAmostra;
    private double _velocidade;
    private Atualizacao? _atualizacao;
    private bool _procurouIso;
    private string? _isoEncontrada;
    private List<FaseExecucao> _fases = new();
    private FaseExecucao? _faseAtual;

    public MainWindow()
    {
        Loc.Definir(Loc.DeCodigo(_def.CodigoIdioma), false);
        InitializeComponent();
        InitMotion();
        BtnConfFormatar.Confirmado += ConfFormatar_Confirmado;
        BtnConfCancelar.Confirmado += ConfCancelar_Confirmado;
        AplicarEscala(_def.Escala);
        AplicarEcra(_def.EcraInteiro);
        AtualizarTextoVersao();
        ItemDesinstalar.Visibility = UpdateService.CaminhoDesinstalador() is null ? Visibility.Collapsed : Visibility.Visible;
        _log.NovaLinha += linha => Dispatcher.InvokeAsync(() =>
        {
            TxtLog.AppendText(linha + Environment.NewLine);
            TxtLog.ScrollToEnd();
            // A última linha do registo aparece por baixo do passo em curso.
            if (_faseAtual is { Estado: EstadoFase.EmCurso } f) f.Linha = linha.Length > 11 ? linha[11..] : linha;
        });
    }

    private void AtualizarTextoVersao()
    {
        var v = UpdateService.VersaoAtual;
        TxtVersao.Text = Loc.F("Versão {0}", $"{v.Major}.{v.Minor}.{Math.Max(0, v.Build)}");
    }

    private Panel[] Paineis => new Panel[] { PainelDiagnostico, PainelModo, PainelIso, PainelConfirmacao };

    private ModoFormatacao Modo =>
        RbModo1.IsChecked == true ? ModoFormatacao.ParticaoTemporaria :
        RbModo2.IsChecked == true ? ModoFormatacao.ReinstalacaoDireta : ModoFormatacao.Reparar;

    private TipoReinstalacao Tipo => RbManter.IsChecked == true ? TipoReinstalacao.ManterFicheiros : TipoReinstalacao.Limpa;

    private bool ApagaTudo => Modo == ModoFormatacao.ParticaoTemporaria ||
                              (Modo == ModoFormatacao.ReinstalacaoDireta && Tipo == TipoReinstalacao.Limpa);

    /// <summary>A pessoa carregou em "Formatar" no botão de confirmação.</summary>
    private bool _formatarConfirmado;

    private static MessageBoxResult Caixa(string textoPt, MessageBoxButton botoes = MessageBoxButton.OK,
        MessageBoxImage icone = MessageBoxImage.Information, params object?[] args) =>
        MessageBox.Show(Loc.F(textoPt, args), Titulo, botoes, icone);

    // ───────────────────────── Janela ─────────────────────────

    [DllImport("dwmapi.dll")]
    private static extern int DwmSetWindowAttribute(IntPtr hwnd, int atributo, ref int valor, int tamanho);

    [DllImport("user32.dll", SetLastError = true)]
    private static extern bool ChangeWindowMessageFilterEx(IntPtr hwnd, uint mensagem, uint acao, IntPtr info);
    [DllImport("ole32.dll")]
    private static extern int RevokeDragDrop(IntPtr hwnd);
    [DllImport("shell32.dll")]
    private static extern void DragAcceptFiles(IntPtr hwnd, bool aceitar);
    [DllImport("shell32.dll", CharSet = CharSet.Unicode)]
    private static extern uint DragQueryFile(IntPtr hDrop, uint indice, System.Text.StringBuilder? ficheiro, uint tamanho);
    [DllImport("shell32.dll")]
    private static extern void DragFinish(IntPtr hDrop);

    private const int WmDropFiles = 0x0233;

    /// <summary>
    /// A app corre como administrador e o Explorador não: o Windows bloqueia o arrastar "moderno" (OLE) para uma
    /// janela elevada. O arrastar antigo (WM_DROPFILES) pode ser permitido, por isso a janela deixa o OLE e passa a
    /// aceitar ficheiros pelo método antigo, que funciona a partir de um Explorador normal.
    /// </summary>
    private void PermitirArrastarFicheiros()
    {
        try
        {
            var hwnd = new WindowInteropHelper(this).Handle;
            const uint permitir = 1; // MSGFLT_ALLOW
            foreach (var m in new uint[] { WmDropFiles, 0x004A /* WM_COPYDATA */, 0x0049 /* WM_COPYGLOBALDATA */ })
                ChangeWindowMessageFilterEx(hwnd, m, permitir, IntPtr.Zero);
            RevokeDragDrop(hwnd);
            DragAcceptFiles(hwnd, true);
            HwndSource.FromHwnd(hwnd)?.AddHook(GancharArrastar);
        }
        catch { /* sem isto só se perde o arrastar: clicar na zona e Ctrl+V continuam a funcionar */ }
    }

    private IntPtr GancharArrastar(IntPtr hwnd, int mensagem, IntPtr wParam, IntPtr lParam, ref bool tratado)
    {
        if (mensagem != WmDropFiles) return IntPtr.Zero;
        tratado = true;
        try
        {
            var n = DragQueryFile(wParam, 0xFFFFFFFF, null, 0);
            for (uint i = 0; i < n; i++)
            {
                var sb = new System.Text.StringBuilder(1024);
                DragQueryFile(wParam, i, sb, (uint)sb.Capacity);
                var caminho = sb.ToString();
                if (!caminho.EndsWith(".iso", StringComparison.OrdinalIgnoreCase)) continue;
                if (_passo == 2 && !_ocupado && !_execucaoIniciada && Zona.Estado != EstadoZona.Processando)
                    _ = CarregarIsoAsync(caminho);
                break;
            }
        }
        catch { /* ignorado */ }
        finally { DragFinish(wParam); }
        return IntPtr.Zero;
    }

    private void Window_SourceInitialized(object? sender, EventArgs e)
    {
        PermitirArrastarFicheiros();
        try
        {
            var hwnd = new WindowInteropHelper(this).Handle;
            var escuro = 1;
            DwmSetWindowAttribute(hwnd, 20, ref escuro, sizeof(int));      // DWMWA_USE_IMMERSIVE_DARK_MODE
            var cor = 0x000B0909;                                          // #09090B em COLORREF (BGR)
            DwmSetWindowAttribute(hwnd, 35, ref cor, sizeof(int));         // DWMWA_CAPTION_COLOR (Windows 11)
        }
        catch { /* Windows 10 antigo: mantém a barra padrão */ }
    }

    private async void Window_Loaded(object sender, RoutedEventArgs e)
    {
        IniciarBarra();
        IniciarNotificacoes();
        IniciarControlos();
        Loc.Aplicar(this);
        ArredondarConteudo();
        _log.Info($"Vinovim Windows Format {UpdateService.VersaoAtual} iniciado.");
        IrPara(0);
        _ = Dispatcher.BeginInvoke(new Action(() => PosicionarDestaques(true)), System.Windows.Threading.DispatcherPriority.Loaded);
        if (_def.VerificarAtualizacoes) _ = VerificarAtualizacaoAsync();
        await DiagnosticarAsync();
    }

    /// <summary>Liga os eventos dos controlos novos (zona da ISO, botão de segurar, medidor).</summary>
    private void IniciarControlos()
    {
        Zona.Largado += async caminho => await CarregarIsoAsync(caminho);
        Zona.Clique += () => _ = EscolherIsoAsync();
        BtnApagarIso.Concluido += () => _ = ApagarIsoAsync();
        Medidor.LibertarEspaco += AbrirLimpezaDeDisco;
    }

    private async void Window_Closing(object? sender, CancelEventArgs e)
    {
        if (_fechar) return;
        if (_download is not null)
        {
            var d = Caixa("A ISO ainda está a ser descarregada. Fechar agora cancela o download. Fechar mesmo assim?", MessageBoxButton.YesNo, MessageBoxImage.Question);
            if (d != MessageBoxResult.Yes) { e.Cancel = true; return; }
            try { _download.Cancel(); } catch { }
        }
        _janelaDownload?.Close();
        if (_ocupado && _execucaoIniciada)
        {
            var r = Caixa("Há uma operação em curso. Fechar agora pode deixar o processo a meio. Fechar mesmo assim?", MessageBoxButton.YesNo, MessageBoxImage.Warning);
            if (r != MessageBoxResult.Yes) { e.Cancel = true; return; }
        }
        if (_caminhoIso is not null && !_setupIniciado)
        {
            e.Cancel = true;
            _fechar = true;
            try { await IsoService.DesmontarAsync(_caminhoIso); } catch { }
            Close();
        }
    }

    // ───────────────────────── Navegação ─────────────────────────

    private void IrPara(int passo)
    {
        _passo = passo;
        MoveLens(passo);
        for (var i = 0; i < Paineis.Length; i++)
            Paineis[i].Visibility = i == passo ? Visibility.Visible : Visibility.Collapsed;

        if (passo == 2) PrepararPassoIso();
        if (passo == 3) PrepararConfirmacao();

        Animar(Paineis[passo]);
        Rolagem.ScrollToTop();
        DesenharPassos();
        AtualizarBotoes();
    }

    /// <summary>Transição suave: o painel entra com fade e um pequeno deslize.</summary>
    private static void Animar(UIElement elemento)
    {
        var duracao = TimeSpan.FromMilliseconds(280);
        var curva = new CubicEase { EasingMode = EasingMode.EaseOut };
        var deslize = new TranslateTransform(16, 0);
        elemento.RenderTransform = deslize;
        elemento.BeginAnimation(OpacityProperty, new DoubleAnimation(0, 1, duracao) { EasingFunction = curva });
        deslize.BeginAnimation(TranslateTransform.XProperty, new DoubleAnimation(16, 0, duracao) { EasingFunction = curva });
    }

    private bool PodeAvancar() => _passo switch
    {
        0 => _diagnosticoOk,
        1 => true,
        2 => Modo == ModoFormatacao.Reparar ? _iso is null || _isoOk : _isoOk && !_hashDivergente,
        3 => ConfirmacaoValida(),
        _ => false,
    };

    private bool ConfirmacaoValida()
    {
        if (_execucaoIniciada) return false;
        if (Modo == ModoFormatacao.Reparar) return true;
        var bitlockerOk = _sistema?.BitLocker != BitLockerEstado.Ligado || ChkBitLocker.IsChecked == true;
        return ChkBackup.IsChecked == true && bitlockerOk && _formatarConfirmado;
    }

    private void AtualizarBotoes()
    {
        var bitlockerLivre = _sistema?.BitLocker != BitLockerEstado.Ligado || ChkBitLocker.IsChecked == true;
        var verificacoesOk = ChkBackup.IsChecked == true && bitlockerLivre;
        if (!verificacoesOk && _formatarConfirmado) { _formatarConfirmado = false; BtnConfFormatar.Reiniciar(); }
        BtnConfFormatar.IsEnabled = verificacoesOk && !_execucaoIniciada && !_ocupado;
        BtnConfCancelar.IsEnabled = !_execucaoIniciada && !_ocupado;
        BtnVoltar.IsEnabled = _passo > 0 && !_ocupado && !_execucaoIniciada;
        BtnAvancar.IsEnabled = !_ocupado && PodeAvancar();
        BtnAvancar.Visibility = _execucaoIniciada ? Visibility.Collapsed : Visibility.Visible;
        BtnAvancar.Content = Loc.T(_passo switch
        {
            2 when Modo == ModoFormatacao.Reparar && _iso is null => "Continuar sem ISO",
            3 => Modo switch
            {
                ModoFormatacao.ParticaoTemporaria => "Preparar partição e arranque",
                ModoFormatacao.ReinstalacaoDireta => "Iniciar reinstalação",
                _ => "Iniciar reparação",
            },
            _ => "Continuar",
        });
        BtnDiagnostico.IsEnabled = !_ocupado;
        BtnEscolherIso.IsEnabled = !_ocupado;
        BtnApagarIso.IsEnabled = !_ocupado;
        Zona.IsEnabled = !_ocupado;
        Cursor = _ocupado ? System.Windows.Input.Cursors.AppStarting : null;
    }

    private void Ocupado(bool valor)
    {
        _ocupado = valor;
        AtualizarBotoes();
    }

    private async void BtnAvancar_Click(object sender, RoutedEventArgs e)
    {
        if (!PodeAvancar()) return;
        if (_passo < 3) { IrPara(_passo + 1); return; }
        await ExecutarAsync();
    }

    private void BtnVoltar_Click(object sender, RoutedEventArgs e) { if (_passo > 0) IrPara(_passo - 1); }

    private void BtnSair_Click(object sender, RoutedEventArgs e) => Close();

    private void Opcao_Changed(object sender, RoutedEventArgs e) { if (IsLoaded) AtualizarBotoes(); }

    /// <summary>"Formatar" confirmado: avança logo para a execução, se tudo estiver em ordem.</summary>
    private async void ConfFormatar_Confirmado()
    {
        _formatarConfirmado = true;
        AtualizarBotoes();
        if (PodeAvancar()) await ExecutarAsync();
    }

    /// <summary>"Cancelar" confirmado: volta ao passo da ISO (que continua escolhida e pronta) sem alterar nada.</summary>
    private void ConfCancelar_Confirmado() => IrPara(2);

    // ───────────────────────── Atualizações da app ─────────────────────────

    private async Task VerificarAtualizacaoAsync()
    {
        _atualizacao = await UpdateService.VerificarAsync();
        if (_atualizacao is null) return;
        TxtAtualizacao.Text = Loc.F("A versão {0} já está disponível", _atualizacao.Etiqueta);
        AplicarLarguraBarra();
        if (PainelAtualizacao.Visibility == Visibility.Visible) Animar(PainelAtualizacao);
        ItemAtualizar.MostrarPonto = true;
        _log.Info($"Há uma versão nova: {_atualizacao.Etiqueta}.");
        Notificar(TipoNotificacao.Versao, "Nova versão disponível", "A versão {0} já pode ser instalada. Abra a barra lateral e carregue em \"Atualizar agora\".",
            "IcDownload", "#4CA3EB", _atualizacao.Etiqueta);
    }

    /// <summary>Descarrega o instalador da versão nova, abre-o em modo de atualização e fecha esta app.</summary>
    private async void BtnAtualizar_Click(object sender, RoutedEventArgs e)
    {
        var nova = _atualizacao;
        if (nova is null) return;
        if (_ocupado || _execucaoIniciada)
        {
            Caixa("Há uma operação em curso. Atualize quando terminar.");
            return;
        }
        if (nova.InstaladorUrl is null)
        {
            Abrir(nova.Pagina);
            return;
        }

        if (_recolhida) AlternarBarra();
        BtnAtualizar.IsEnabled = false;
        BarraAtualizacao.Value = 0;
        BarraAtualizacao.Visibility = Visibility.Visible;
        TxtAtualizacao.Text = Loc.T("A descarregar a atualização…");
        try
        {
            var progresso = new Progress<double>(p => BarraAtualizacao.Value = p);
            var instalador = await UpdateService.BaixarInstaladorAsync(nova, progresso);
            _log.Info("Atualização descarregada: " + instalador);
            TxtAtualizacao.Text = Loc.T("A abrir o instalador…");
            Process.Start(new ProcessStartInfo(instalador, "/update") { UseShellExecute = true });
            _fechar = true;
            if (_caminhoIso is not null && !_setupIniciado)
            {
                try { await IsoService.DesmontarAsync(_caminhoIso); } catch { }
            }
            Close();
        }
        catch (Exception ex)
        {
            _log.Info("Falha na atualização: " + ex.Message);
            BarraAtualizacao.Visibility = Visibility.Collapsed;
            BtnAtualizar.IsEnabled = true;
            TxtAtualizacao.Text = Loc.T("Não foi possível atualizar. Tente outra vez ou use o site.");
        }
    }

    private void BtnDesinstalar_Click(object sender, RoutedEventArgs e)
    {
        var desinstalador = UpdateService.CaminhoDesinstalador();
        if (desinstalador is null) return;
        if (_ocupado || _execucaoIniciada)
        {
            Caixa("Há uma operação em curso. Desinstale quando terminar.");
            return;
        }
        var r = Caixa("Remover o Vinovim Windows Format deste computador?\n\nNão altera o Windows nem os seus ficheiros.", MessageBoxButton.YesNo, MessageBoxImage.Question);
        if (r != MessageBoxResult.Yes) return;
        try
        {
            Process.Start(new ProcessStartInfo(desinstalador, "/uninstall") { UseShellExecute = true });
            _fechar = true;
            Close();
        }
        catch (Exception ex)
        {
            Caixa("Não foi possível abrir o desinstalador: {0}", MessageBoxButton.OK, MessageBoxImage.Warning, ex.Message);
        }
    }

    private static void Abrir(string url) => Process.Start(new ProcessStartInfo(url) { UseShellExecute = true });

    private void BtnMostrarLog_Click(object sender, RoutedEventArgs e)
    {
        var mostrar = TxtLog.Visibility != Visibility.Visible;
        TxtLog.Visibility = mostrar ? Visibility.Visible : Visibility.Collapsed;
        BtnMostrarLog.Content = Loc.T(mostrar ? "Ocultar registo detalhado" : "Mostrar registo detalhado");
        if (mostrar) { Animar(TxtLog); TxtLog.ScrollToEnd(); }
    }

    private void BtnAbrirLog_Click(object sender, RoutedEventArgs e) =>
        Process.Start(new ProcessStartInfo(_log.Arquivo) { UseShellExecute = true });

    private void BtnCopiarRelatorio_Click(object sender, RoutedEventArgs e)
    {
        var modo = RolagemDefinicoes.Visibility == Visibility.Visible ? null : Modo.ToString();
        var texto = RelatorioService.Gerar(_sistema, _verificacoes, _iso, modo, _log.Arquivo);
        try
        {
            Clipboard.SetText(texto);
            Notificar(TipoNotificacao.Concluido, "Relatório copiado", "Cole-o numa mensagem ou numa issue do GitHub. Não inclui a chave do Windows.", "IcCheck", "#4ADE80");
        }
        catch
        {
            Caixa("Não foi possível copiar o relatório. Abra o ficheiro de registo e copie de lá.", MessageBoxButton.OK, MessageBoxImage.Warning);
        }
    }
}
