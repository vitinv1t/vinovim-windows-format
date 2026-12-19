using System.Diagnostics;
using System.Windows;
using System.Windows.Controls;
using System.Windows.Media;
using Microsoft.Win32;
using VinovimFormat.Models;
using VinovimFormat.Services;
using IOPath = System.IO.Path;

namespace VinovimFormat;

/// <summary>Passos 1 (diagnóstico do PC) e 2 (modo).</summary>
public partial class MainWindow
{
    private List<CheckResult> _verificacoes = new();
    private List<FaseExecucao> _fasesDiag = new();

    private void MostrarEstado(string tituloPt, string detalhe, string? icone, string corIcone, string corFundo, params object?[] args)
    {
        var analisar = icone is null;
        OndaDiag.Visibility = analisar ? Visibility.Visible : Visibility.Collapsed;
        TxtEstadoTitulo.Visibility = analisar ? Visibility.Collapsed : Visibility.Visible;
        if (analisar) OndaDiag.Iniciar("A analisar o PC", "A verificar o disco", "A medir o espaço", "A ler a licença", "A confirmar tudo");
        else OndaDiag.Parar();

        TxtEstadoTitulo.Text = Loc.F(tituloPt, args);
        TxtResumo.Text = detalhe;
        var conv = new BrushConverter();
        CirculoEstado.Background = (Brush)conv.ConvertFrom(corFundo)!;
        IcAnalisar.Visibility = analisar ? Visibility.Visible : Visibility.Collapsed;
        IcEstado.Visibility = analisar ? Visibility.Collapsed : Visibility.Visible;
        if (icone is not null)
        {
            IcEstado.Data = (Geometry)FindResource(icone);
            IcEstado.SetResourceReference(System.Windows.Shapes.Shape.StrokeProperty,corIcone);
            if (SystemParameters.ClientAreaAnimation && icone=="IcCheck")
            {
                IcEstado.StrokeDashArray=new DoubleCollection{32,32};
                IcEstado.BeginAnimation(System.Windows.Shapes.Shape.StrokeDashOffsetProperty,
                    new System.Windows.Media.Animation.DoubleAnimation(32,0,TimeSpan.FromMilliseconds(370)));
            }
        }
    }

    private void BtnVerTestes_Click(object sender, RoutedEventArgs e)
    {
        var mostrar = PainelListaDiag.Visibility != Visibility.Visible;
        PainelListaDiag.Visibility = mostrar ? Visibility.Visible : Visibility.Collapsed;
        BtnVerTestes.Content = Loc.T(mostrar ? "Ocultar os testes" : "Ver os testes");
        if (mostrar) Animar(PainelListaDiag);
    }

    private async Task DiagnosticarAsync()
    {
        Ocupado(true);
        _diagnosticoOk = false;
        ListaDiagnostico.ItemsSource = null;
        BtnVerTestes.Visibility = Visibility.Collapsed;
        PainelListaDiag.Visibility = Visibility.Collapsed;
        Medidor.Visibility = Visibility.Collapsed;

        // Lista de passos "estilo agente" enquanto o PC é analisado.
        _fasesDiag = SystemChecks.Etapas.Select(e => new FaseExecucao(e)).ToList();
        AgenteDiag.Fases = _fasesDiag;
        PainelAgenteDiag.Visibility = Visibility.Visible;
        Animar(PainelAgenteDiag);
        MostrarEstado("A analisar o computador…", Loc.T("Isto demora poucos segundos."), null, "DestaqueTexto", "#1F0078D4");

        var inicio = DateTime.UtcNow;
        try
        {
            var relatar = new Progress<int>(AoMudarEtapaDiagnostico);
            var (info, verificacoes) = await SystemChecks.ExecutarAsync(relatar);
            _sistema = info;
            _verificacoes = verificacoes;
            foreach (var v in verificacoes) _log.Info($"[{v.Status}] {v.Titulo}: {v.Detalhe}");
            foreach (var f in _fasesDiag) f.Estado = EstadoFase.Feito;
            await Task.Delay(260); // deixa ver o último passo concluído
            ApresentarDiagnostico(true);
            _log.Info($"Diagnóstico concluído em {(DateTime.UtcNow - inicio).TotalSeconds:0.0} s.");
        }
        catch (Exception ex)
        {
            foreach (var f in _fasesDiag.Where(f => f.Estado == EstadoFase.EmCurso)) f.Estado = EstadoFase.Erro;
            MostrarEstado("Não foi possível analisar o PC", ex.Message, "IcX", "Erro", "#24F87171");
            _log.Info("Erro no diagnóstico: " + ex);
        }
        finally
        {
            PainelAgenteDiag.Visibility = Visibility.Collapsed;
            Ocupado(false);
        }
    }

    private void AoMudarEtapaDiagnostico(int indice)
    {
        for (var i = 0; i < _fasesDiag.Count; i++)
        {
            if (i < indice && _fasesDiag[i].Estado != EstadoFase.Feito) _fasesDiag[i].Estado = EstadoFase.Feito;
            else if (i == indice) _fasesDiag[i].Estado = EstadoFase.EmCurso;
        }
    }

    /// <summary>Mostra o resultado do diagnóstico no idioma atual (também se chama ao mudar de idioma).</summary>
    private void ApresentarDiagnostico(bool novo)
    {
        var info = _sistema;
        if (info is null) return;

        _verificacoes = SystemChecks.Avaliar(info);
        var verificacoes = _verificacoes;
        ListaDiagnostico.ItemsSource = verificacoes;
        _diagnosticoOk = verificacoes.All(v => v.Status != CheckStatus.Erro);

        var erros = verificacoes.Count(v => v.Status == CheckStatus.Erro);
        var avisos = verificacoes.Count(v => v.Status == CheckStatus.Aviso);
        if (erros > 0)
            MostrarEstado(erros == 1 ? "É preciso resolver 1 problema" : "É preciso resolver {0} problemas", info.Resumo, "IcX", "Erro", "#24F87171", erros);
        else if (avisos > 0)
            MostrarEstado(avisos == 1 ? "Tudo pronto, com 1 aviso" : "Tudo pronto, com {0} avisos", info.Resumo, "IcAlert", "Aviso", "#24FBBF24", avisos);
        else
            MostrarEstado("O seu PC está pronto", info.Resumo, "IcCheck", "Ok", "#244ADE80");

        BtnVerTestes.Visibility = Visibility.Visible;
        var abrir = erros > 0 || avisos > 0;
        if (novo) PainelListaDiag.Visibility = abrir ? Visibility.Visible : Visibility.Collapsed;
        BtnVerTestes.Content = Loc.T(PainelListaDiag.Visibility == Visibility.Visible ? "Ocultar os testes" : "Ver os testes");

        var chave = info.ChaveFirmware ?? (info.ChaveParcial is null ? null : $"XXXXX-XXXXX-XXXXX-XXXXX-{info.ChaveParcial}");
        PainelChave.Visibility = chave is null ? Visibility.Collapsed : Visibility.Visible;
        TxtChave.Text = chave ?? "";

        var bitlocker = info.BitLocker == BitLockerEstado.Ligado;
        BtnBitLocker.Visibility = bitlocker ? Visibility.Visible : Visibility.Collapsed;
        ChkBitLocker.Visibility = bitlocker ? Visibility.Visible : Visibility.Collapsed;
        PainelParticaoExistente.Visibility = info.ParticaoTemporariaExiste ? Visibility.Visible : Visibility.Collapsed;

        MostrarMedidor(info);

        if (novo) NotificarDiagnostico(erros, avisos);
        AtualizarBotoes();
    }

    private void NotificarDiagnostico(int erros, int avisos)
    {
        if (erros > 0)
            Notificar(TipoNotificacao.Diagnostico, "Diagnóstico: há problemas a resolver", "Foram encontrados {0} problema(s) e {1} aviso(s). Veja a lista de testes no passo 1.", "IcX", "#F87171", erros, avisos);
        else if (avisos > 0)
            Notificar(TipoNotificacao.Diagnostico, "Diagnóstico: tudo pronto, com avisos", "Foram encontrados {0} aviso(s). Leia-os antes de continuar.", "IcAlert", "#FBBF24", avisos);
    }

    private void MostrarMedidor(SystemInfo info)
    {
        try
        {
            var raiz = IOPath.GetPathRoot(Environment.SystemDirectory) ?? @"C:\";
            var disco = new DriveInfo(raiz);
            var outros = DriveInfo.GetDrives()
                .Where(d => d.IsReady && d.DriveType == DriveType.Fixed && !string.Equals(d.RootDirectory.FullName, raiz, StringComparison.OrdinalIgnoreCase))
                .Select(d => ($"{d.Name.TrimEnd('\\')}  {(string.IsNullOrWhiteSpace(d.VolumeLabel) ? "" : d.VolumeLabel)}".Trim(), d.TotalSize, d.AvailableFreeSpace))
                .ToList();
            Medidor.Visibility = Visibility.Visible;
            Medidor.Mostrar(info.UnidadeSistema, disco.TotalSize, disco.AvailableFreeSpace, SystemChecks.EspacoMinimoBytes, outros);
        }
        catch { Medidor.Visibility = Visibility.Collapsed; }
    }

    private void AbrirLimpezaDeDisco()
    {
        try
        {
            var letra = (_sistema?.UnidadeSistema ?? "C:").TrimEnd(':', '\\');
            Process.Start(new ProcessStartInfo("cleanmgr.exe", $"/d {letra}") { UseShellExecute = true });
        }
        catch
        {
            Caixa("Não foi possível abrir a Limpeza do disco. Procure \"Limpeza do disco\" no menu Iniciar.", MessageBoxButton.OK, MessageBoxImage.Information);
        }
    }

    private async void BtnDiagnostico_Click(object sender, RoutedEventArgs e) => await DiagnosticarAsync();

    private void BtnCopiarChave_Click(object sender, RoutedEventArgs e)
    {
        try { Clipboard.SetText(TxtChave.Text); } catch { }
    }

    private void BtnGuardarChave_Click(object sender, RoutedEventArgs e)
    {
        var dlg = new SaveFileDialog { FileName = "Chave-Windows.txt", Filter = Loc.T("Texto") + " (*.txt)|*.txt" };
        if (dlg.ShowDialog(this) != true) return;
        File.WriteAllText(dlg.FileName,
            $"Vinovim Windows Format · {DateTime.Now:g}\r\n{_sistema?.NomeSistema}\r\n{Loc.T("Chave")}: {TxtChave.Text}\r\n" +
            Loc.T("Se a chave aparece com X, é uma licença digital: volta a ativar sozinha com a mesma conta/hardware.") + "\r\n");
        if (BackupService.EstaNoDiscoDoSistema(dlg.FileName))
            Caixa("Guardou no disco do Windows, que vai ser apagado. Copie o ficheiro para o telemóvel, a nuvem ou outro disco.", MessageBoxButton.OK, MessageBoxImage.Warning);
    }

    // ───────────────────────── 2. Modo ─────────────────────────

    private void Modo_Changed(object sender, RoutedEventArgs e)
    {
        if (!IsLoaded) return; // eventos disparados durante InitializeComponent
        PainelTipoModo2.Visibility = RbModo2.IsChecked == true ? Visibility.Visible : Visibility.Collapsed;
        AtualizarBotoes();
    }

    private async void BtnLimparParticao_Click(object sender, RoutedEventArgs e)
    {
        var r = Caixa("Remover a partição VINOVIM_BOOT e devolver o espaço ao disco do Windows?", MessageBoxButton.YesNo, MessageBoxImage.Question);
        if (r != MessageBoxResult.Yes) return;
        Ocupado(true);
        var ok = await PartitionBootService.LimparAsync(_log.Info);
        Ocupado(false);
        Caixa(ok ? "Partição temporária removida." : "Não foi possível remover tudo. Veja o ficheiro de registo.",
            MessageBoxButton.OK, ok ? MessageBoxImage.Information : MessageBoxImage.Warning);
        await DiagnosticarAsync();
    }

    private async void BtnRearmar_Click(object sender, RoutedEventArgs e)
    {
        Ocupado(true);
        var ok = await PartitionBootService.RearmarArranqueAsync(_log.Info);
        Ocupado(false);
        if (!ok)
        {
            Caixa("Não encontrei a entrada de arranque. Remova a partição e prepare o Modo 1 de novo.", MessageBoxButton.OK, MessageBoxImage.Warning);
            return;
        }
        PerguntarReiniciar();
    }

    private void PerguntarReiniciar()
    {
        var r = Caixa("Guardar o trabalho aberto e reiniciar o PC agora?", MessageBoxButton.YesNo, MessageBoxImage.Question);
        if (r == MessageBoxResult.Yes)
            Process.Start(new ProcessStartInfo(IOPath.Combine(Environment.SystemDirectory, "shutdown.exe"), "/r /t 5") { CreateNoWindow = true, UseShellExecute = false });
    }

    private void BtnReiniciar_Click(object sender, RoutedEventArgs e) => PerguntarReiniciar();
}
