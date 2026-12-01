using System.Diagnostics;
using System.Windows;
using System.Windows.Controls;
using System.Windows.Media;
using Microsoft.Win32;
using VinovimFormat.Models;
using VinovimFormat.Services;
using IOPath = System.IO.Path;

namespace VinovimFormat;

/// <summary>Passo 4: confirmação, cópia de segurança e execução da operação escolhida.</summary>
public partial class MainWindow
{
    // Textos do ecrã de execução guardados na chave original, para se poderem retraduzir.
    private (string Pt, object?[] Args) _tituloExec = ("A preparar…", Array.Empty<object?>());
    private (string Pt, object?[] Args) _statusExec = ("", Array.Empty<object?>());
    private (bool Sucesso, string TituloPt, string TextoPt, object?[] Args)? _conclusao;
    private readonly Stopwatch _cronometroExec = new();

    // ───────────────────────── 4. Confirmação ─────────────────────────

    private void PrepararConfirmacao()
    {
        var s = _sistema!;
        var unidade = s.UnidadeSistema;
        TxtAviso.Text = Modo switch
        {
            ModoFormatacao.ParticaoTemporaria => Loc.F(
                "O {0} vai ser reduzido para criar a partição VINOVIM_BOOT e o próximo arranque vai abrir o instalador do Windows. Lá, quando apagar ou formatar a partição do Windows, TUDO o que está em {0} desaparece. Não apague a partição VINOVIM_BOOT durante a instalação.", unidade),
            ModoFormatacao.ReinstalacaoDireta when Tipo == TipoReinstalacao.Limpa => Loc.F(
                "O Windows vai ser reinstalado do zero. Programas, definições e ficheiros em {0} vão ser apagados. O PC reinicia várias vezes: não o desligue.", unidade),
            ModoFormatacao.ReinstalacaoDireta => Loc.T(
                "O Windows vai ser reinstalado mantendo os ficheiros pessoais. Programas e definições vão ser removidos. O PC reinicia várias vezes: não o desligue."),
            _ => Loc.T("A reparação não apaga ficheiros nem programas. Pode demorar 20 a 60 minutos; não desligue o PC até terminar."),
        };
        AvisoApagar.Background = (Brush)new BrushConverter().ConvertFrom(Modo == ModoFormatacao.Reparar ? "#140078D4" : "#14F87171")!;
        AvisoApagar.BorderBrush = (Brush)new BrushConverter().ConvertFrom(Modo == ModoFormatacao.Reparar ? "#400078D4" : "#40F87171")!;

        var iso = _iso is null ? Loc.T("sem ISO") : $"{_iso.NomeWindows} {_iso.Versao} ({_iso.ArquiteturaNome})";
        var modo = Modo switch
        {
            ModoFormatacao.ParticaoTemporaria => Loc.T("Modo 1 · partição temporária + arranque no instalador"),
            ModoFormatacao.ReinstalacaoDireta => Loc.F("Modo 2 · setup.exe ({0})", Loc.T(Tipo == TipoReinstalacao.Limpa ? "limpa" : "manter ficheiros")),
            _ => Loc.T("Modo 3 · reparar o sistema"),
        };
        var antes = Loc.T("Ponto de restauro do sistema") +
                    (s.BitLocker == BitLockerEstado.Ligado && Modo != ModoFormatacao.Reparar ? Loc.T(" e BitLocker suspenso") : "");
        PreencherResumo(new (string, string)[]
        {
            (Loc.T("Modo"), modo),
            (Loc.T("Este PC"), $"{s.NomeSistema} {s.VersaoExibicao} · {s.Arquitetura}"),
            (Loc.T("Imagem ISO"), iso),
            (Loc.T("Disco do Windows"), Loc.F("{0} · {1} GB livres", s.UnidadeSistema, $"{s.EspacoLivreGb:0.0}")),
            (Loc.T("Antes de começar"), antes),
        });

        var formatar = Modo != ModoFormatacao.Reparar;
        PainelPalavra.Visibility = formatar ? Visibility.Visible : Visibility.Collapsed;
        ChkBackup.Visibility = formatar ? Visibility.Visible : Visibility.Collapsed;
        ChkBitLocker.Visibility = formatar && s.BitLocker == BitLockerEstado.Ligado ? Visibility.Visible : Visibility.Collapsed;
        _formatarConfirmado = false;
        BtnConfFormatar.Reiniciar();
        BtnConfCancelar.Reiniciar();
        _ = MostrarResumoPessoalAsync(formatar);
    }

    /// <summary>Avisa quantos GB das pastas pessoais só existem no disco que vai ser apagado.</summary>
    private async Task MostrarResumoPessoalAsync(bool formatar)
    {
        TxtPessoal.Visibility = Visibility.Collapsed;
        if (!formatar || (Modo == ModoFormatacao.ReinstalacaoDireta && Tipo != TipoReinstalacao.Limpa)) return;
        try
        {
            var (bytes, pastas) = await BackupService.TamanhoPastasPessoaisAsync();
            if (bytes < 50L * 1024 * 1024) return;
            TxtPessoal.Text = Loc.F("Nas suas pastas pessoais ({0}) há {1} GB que só existem neste disco e vão ser apagados se não os copiar para fora.",
                string.Join(", ", pastas), $"{bytes / 1024d / 1024 / 1024:0.0}");
            TxtPessoal.Visibility = Visibility.Visible;
        }
        catch { /* só informativo */ }
    }

    private void PreencherResumo((string Rotulo, string Valor)[] linhas)
    {
        GradeResumo.Children.Clear();
        GradeResumo.RowDefinitions.Clear();
        GradeResumo.ColumnDefinitions.Clear();
        GradeResumo.ColumnDefinitions.Add(new ColumnDefinition { Width = new GridLength(170) });
        GradeResumo.ColumnDefinitions.Add(new ColumnDefinition());
        for (var i = 0; i < linhas.Length; i++)
        {
            GradeResumo.RowDefinitions.Add(new RowDefinition { Height = GridLength.Auto });
            var borda = new Thickness(0, 0, 0, i < linhas.Length - 1 ? 1 : 0);
            var rotulo = new Border
            {
                BorderBrush = (Brush)FindResource("Linha"), BorderThickness = borda, Padding = new Thickness(0, 11, 12, 11),
                Child = new TextBlock { Text = linhas[i].Rotulo, Foreground = (Brush)FindResource("TextoMudo"), FontSize = 13 },
            };
            var valor = new Border
            {
                BorderBrush = (Brush)FindResource("Linha"), BorderThickness = borda, Padding = new Thickness(0, 11, 0, 11),
                Child = new TextBlock { Text = linhas[i].Valor, TextWrapping = TextWrapping.Wrap, FontSize = 13.5 },
            };
            Grid.SetRow(rotulo, i);
            Grid.SetRow(valor, i);
            Grid.SetColumn(valor, 1);
            GradeResumo.Children.Add(rotulo);
            GradeResumo.Children.Add(valor);
        }
    }

    private void BtnEscolherPasta_Click(object sender, RoutedEventArgs e)
    {
        var dlg = new OpenFolderDialog { Title = Loc.T("Pasta para a cópia de segurança (de preferência fora do disco do Windows)") };
        if (dlg.ShowDialog(this) != true) return;
        var pasta = IOPath.Combine(dlg.FolderName, $"Vinovim-Backup-{DateTime.Now:yyyyMMdd-HHmm}");
        Directory.CreateDirectory(pasta);
        TxtPastaBackup.Text = pasta;
        var noSistema = BackupService.EstaNoDiscoDoSistema(pasta);
        if (noSistema) Notificar(TipoNotificacao.Diagnostico, "A cópia de segurança está no disco do Windows", "Essa pasta vai ser apagada com o resto. Escolha outro disco ou copie-a para fora depois de guardar.", "IcAlert", "#FBBF24");
        TxtAvisoPasta.Visibility = noSistema ? Visibility.Visible : Visibility.Collapsed;
        TxtAvisoPasta.Text = Loc.T("Esta pasta está no disco do Windows e vai ser apagada. Depois de guardar, copie-a para o telemóvel, a nuvem ou outro disco.");
    }

    private string? PastaBackup()
    {
        if (!string.IsNullOrEmpty(TxtPastaBackup.Text)) return TxtPastaBackup.Text;
        Caixa("Escolha primeiro a pasta da cópia de segurança.");
        return null;
    }

    private async void BtnDrivers_Click(object sender, RoutedEventArgs e)
    {
        if (PastaBackup() is not { } pasta) return;
        Ocupado(true);
        _log.Info("A exportar drivers…");
        var r = await BackupService.ExportarDriversAsync(pasta, _log.Info);
        _log.Info(r.Sucesso ? $"Drivers guardados em {IOPath.Combine(pasta, "Drivers")}" : $"Erro ao exportar drivers ({r.CodigoSaida}).");
        Ocupado(false);
        Caixa(r.Sucesso ? "Drivers guardados. Depois de formatar, pode instalá-los no Gestor de Dispositivos (Atualizar controlador → Procurar no computador)." : "Não foi possível exportar os drivers. Veja o registo.",
            MessageBoxButton.OK, r.Sucesso ? MessageBoxImage.Information : MessageBoxImage.Warning);
    }

    private async void BtnWifi_Click(object sender, RoutedEventArgs e)
    {
        if (PastaBackup() is not { } pasta) return;
        Ocupado(true);
        var r = await BackupService.ExportarWifiAsync(pasta, _log.Info);
        Ocupado(false);
        Caixa(r.Sucesso
                ? "Redes Wi-Fi guardadas (com as palavras-passe em texto). Para restaurar: netsh wlan add profile filename=\"ficheiro.xml\""
                : "Não foi possível exportar as redes Wi-Fi (o PC tem Wi-Fi?).",
            MessageBoxButton.OK, r.Sucesso ? MessageBoxImage.Information : MessageBoxImage.Warning);
    }

    private async void BtnBitLocker_Click(object sender, RoutedEventArgs e)
    {
        if (PastaBackup() is not { } pasta) return;
        try
        {
            var arquivo = await BackupService.SalvarChaveBitLockerAsync(pasta, _sistema!.UnidadeSistema);
            _log.Info($"Chave do BitLocker guardada em {arquivo}");
            Process.Start(new ProcessStartInfo(arquivo) { UseShellExecute = true });
        }
        catch (Exception ex)
        {
            MessageBox.Show(ex.Message, Titulo, MessageBoxButton.OK, MessageBoxImage.Warning);
        }
    }

    private void BtnAbrirPasta_Click(object sender, RoutedEventArgs e)
    {
        if (PastaBackup() is { } pasta) Process.Start(new ProcessStartInfo("explorer.exe", $"\"{pasta}\""));
    }

    // ───────────────────────── Execução ─────────────────────────

    private const string FaseRestauro = "Criar ponto de restauro";
    private const string FaseBitLocker = "Suspender o BitLocker";
    private const string FaseParticao = "Criar a partição VINOVIM_BOOT";
    private const string FaseCopiar = "Copiar o instalador do Windows";
    private const string FaseLimpeza = "Preparar a limpeza automática";
    private const string FaseArranque = "Configurar o arranque";
    private const string FaseOcultar = "Ocultar a partição";
    private const string FaseSetup = "Iniciar o instalador oficial";
    private const string FaseDism = "DISM: reparar a imagem do Windows";
    private const string FaseSfc = "SFC: verificar ficheiros do sistema";
    private const string FaseWinre = "Ativar o Ambiente de Recuperação";

    private List<FaseExecucao> CriarFases()
    {
        var bitlocker = Modo != ModoFormatacao.Reparar && _sistema?.BitLocker == BitLockerEstado.Ligado;
        var ids = new List<string> { FaseRestauro };
        if (bitlocker) ids.Add(FaseBitLocker);
        ids.AddRange(Modo switch
        {
            ModoFormatacao.ParticaoTemporaria => new[] { FaseParticao, FaseCopiar, FaseLimpeza, FaseArranque, FaseOcultar },
            ModoFormatacao.ReinstalacaoDireta => new[] { FaseSetup },
            _ => new[] { FaseDism, FaseSfc, FaseWinre },
        });
        return ids.Select(i => new FaseExecucao(i)).ToList();
    }

    private FaseExecucao FaseDe(string id) => _fases.First(f => f.Id == id);

    private void DefinirTituloExec(string pt, params object?[] args)
    {
        _tituloExec = (pt, args);
        TxtTituloExec.Text = Loc.F(pt, args);
    }

    private void DefinirStatusExec(string pt, params object?[] args)
    {
        _statusExec = (pt, args);
        TxtStatusExec.Text = pt.Length == 0 ? "" : Loc.F(pt, args);
    }

    /// <summary>Executa uma fase: marca-a em curso, depois feita (ou com erro, relançando a exceção).</summary>
    private async Task<T> Fase<T>(string id, Func<Task<T>> acao, Func<T, string>? detalhe = null)
    {
        var fase = FaseDe(id);
        _faseAtual = fase;
        fase.Estado = EstadoFase.EmCurso;
        DefinirTituloExec("{0}…", fase.Nome);
        try
        {
            var r = await acao();
            fase.Estado = EstadoFase.Feito;
            if (detalhe is not null) fase.Detalhe = detalhe(r);
            return r;
        }
        catch
        {
            fase.Estado = EstadoFase.Erro;
            throw;
        }
    }

    private Task Fase(string id, Func<Task> acao) => Fase(id, async () => { await acao(); return true; });

    private void MostrarConclusao(bool sucesso, string tituloPt, string textoPt, params object?[] args)
    {
        _conclusao = (sucesso, tituloPt, textoPt, args);
        RenderConclusao();
        Animar(PainelConcluido);
        OndaExec.Parar();
        OndaExec.Visibility = Visibility.Collapsed;
        Notificar(TipoNotificacao.Concluido, sucesso ? "Operação concluída" : "A operação parou",
            "{0}", sucesso ? "IcCheck" : "IcX", sucesso ? "#4ADE80" : "#F87171", Loc.T(tituloPt));
    }

    /// <summary>Linha final com o que foi feito e quanto tempo demorou.</summary>
    private string ResumoExecucao()
    {
        if (_fases is null || _fases.Count == 0) return "";
        var feitas = _fases.Count(f => f.Estado == EstadoFase.Feito);
        var erros = _fases.Count(f => f.Estado == EstadoFase.Erro);
        var t = _cronometroExec.Elapsed;
        var duracao = t.TotalHours >= 1 ? $"{(int)t.TotalHours} h {t.Minutes:00} min" : t.TotalMinutes >= 1 ? $"{t.Minutes} min {t.Seconds:00} s" : $"{t.Seconds} s";
        var linha = erros > 0
            ? Loc.F("Resumo: {0} passos concluídos, {1} com erro, em {2}.", feitas, erros, duracao)
            : Loc.F("Resumo: {0} passos concluídos em {1}.", feitas, duracao);
        return "\n\n" + linha;
    }

    private void RenderConclusao()
    {
        if (_conclusao is not { } c) return;
        var (sucesso, tituloPt, textoPt, args) = c;
        TxtRotuloExec.Text = Loc.T(sucesso ? "CONCLUÍDO" : "INTERROMPIDO");
        TxtConcluidoTitulo.Text = Loc.T(tituloPt);
        TxtConcluidoTexto.Text = Loc.F(textoPt, args) + ResumoExecucao();
        var conv = new BrushConverter();
        PainelConcluido.Background = (Brush)conv.ConvertFrom(sucesso ? "#144ADE80" : "#14F87171")!;
        PainelConcluido.BorderBrush = (Brush)conv.ConvertFrom(sucesso ? "#404ADE80" : "#40F87171")!;
        IcConcluido.Data = (Geometry)FindResource(sucesso ? "IcCheck" : "IcX");
        IcConcluido.Stroke = (Brush)FindResource(sucesso ? "Ok" : "Erro");
        ((Border)IcConcluido.Parent).Background = (Brush)conv.ConvertFrom(sucesso ? "#264ADE80" : "#26F87171")!;
        PainelConcluido.Visibility = Visibility.Visible;
    }

    private async Task ExecutarAsync()
    {
        var simular = ChkSimular.IsChecked == true;
        if (!simular && ApagaTudo)
        {
            var r = MessageBox.Show(Loc.F("Última confirmação: todos os dados do disco {0} vão ser apagados. Continuar?", _sistema!.UnidadeSistema),
                Titulo, MessageBoxButton.YesNo, MessageBoxImage.Warning, MessageBoxResult.No);
            if (r != MessageBoxResult.Yes) return;
        }

        _execucaoIniciada = true;
        _conclusao = null;
        _cronometroExec.Restart();
        _fases = CriarFases();
        AgenteExec.Fases = _fases;
        VistaConfirmar.Visibility = Visibility.Collapsed;
        VistaExecutar.Visibility = Visibility.Visible;
        Animar(VistaExecutar);
        Rolagem.ScrollToTop();
        Ocupado(true);
        DesenharPassos();

        if (!simular)
        {
            OndaExec.Visibility = Visibility.Visible;
            OndaExec.Iniciar(Modo switch
            {
                ModoFormatacao.ParticaoTemporaria => new[] { "A preparar o arranque", "A copiar o instalador", "A configurar o BCD", "Quase pronto" },
                ModoFormatacao.ReinstalacaoDireta => new[] { "A preparar o instalador", "A verificar a ISO", "A iniciar a instalação" },
                _ => new[] { "A reparar o sistema", "A verificar ficheiros", "A restaurar a recuperação" },
            });
        }

        var progresso = new Progress<double>(p => ProgressoExec.Value = p);
        IProgress<double> relatar = progresso;
        var particaoCriada = false;
        try
        {
            _log.Info($"=== Início: {Modo}{(Modo == ModoFormatacao.ReinstalacaoDireta ? $" ({Tipo})" : "")}{(simular ? " · MODO DE TESTE" : "")} ===");
            if (simular) { Simular(); return; }

            DefinirStatusExec("Não desligue o computador até terminar.");
            await Fase(FaseRestauro, () => SafetyService.CriarPontoRestauroAsync(_log.Info), ok => ok ? "" : Loc.T("indisponível"));
            relatar.Report(3);

            if (_fases.Any(f => f.Id == FaseBitLocker))
            {
                await Fase(FaseBitLocker, async () =>
                {
                    var b = await BackupService.SuspenderBitLockerAsync(_sistema!.UnidadeSistema);
                    _log.Info(b.Sucesso ? "BitLocker suspenso durante os próximos reinícios." : "Aviso: não foi possível suspender o BitLocker.");
                    return b.Sucesso;
                }, ok => ok ? "" : Loc.T("não suspenso"));
            }

            switch (Modo)
            {
                case ModoFormatacao.ParticaoTemporaria:
                {
                    var s = _sistema!;
                    var tamanho = PartitionBootService.CalcularTamanho(new FileInfo(_caminhoIso!).Length);
                    var letra = await Fase(FaseParticao, () => PartitionBootService.CriarParticaoAsync(tamanho, s.UnidadeSistema, _log.Info),
                        l => Loc.F("{0} GB em {1}", $"{tamanho / 1024d / 1024 / 1024:0.0}", l));
                    particaoCriada = true;
                    relatar.Report(8);

                    var copia = new Progress<double>(p =>
                    {
                        ProgressoExec.Value = 8 + p * 0.8;
                        FaseDe(FaseCopiar).Detalhe = $"{p:0}%";
                    });
                    await Fase(FaseCopiar, () => PartitionBootService.CopiarIsoAsync(_raizIso!, letra, _log.Info, copia));
                    FaseDe(FaseCopiar).Detalhe = "";
                    await Fase(FaseLimpeza, () => PartitionBootService.EscreverLimpezaAutomaticaAsync(letra, _log.Info));
                    await Fase(FaseArranque, () => PartitionBootService.ConfigurarArranqueAsync(letra, s.Uefi, _log.Info));
                    await Fase(FaseOcultar, async () =>
                    {
                        await PartitionBootService.OcultarAsync(letra, _log.Info);
                        await IsoService.DesmontarAsync(_caminhoIso!);
                    });
                    _caminhoIso = null;
                    relatar.Report(100);

                    DefinirTituloExec("Pronto para reiniciar");
                    DefinirStatusExec("");
                    MostrarConclusao(true, "Tudo preparado. Ao reiniciar, abre o instalador oficial do Windows.",
                        "1. Escolha o idioma e carregue em Seguinte e Instalar.\n" +
                        "2. Escolha a instalação personalizada para ver a lista de discos.\n" +
                        "3. Apague a partição do Windows antigo ({0}) e instale no espaço não alocado.\n" +
                        "4. Não apague a partição VINOVIM_BOOT: é de lá que vêm os ficheiros. É removida sozinha no fim.", s.UnidadeSistema);
                    BtnReiniciar.Visibility = Visibility.Visible;
                    break;
                }

                case ModoFormatacao.ReinstalacaoDireta:
                    await Fase(FaseSetup, () =>
                    {
                        _log.Info($"\"{SetupService.CaminhoSetup(_raizIso!)}\" {SetupService.MontarArgumentos(Tipo)}");
                        SetupService.Iniciar(_raizIso!, Tipo);
                        return Task.CompletedTask;
                    });
                    _setupIniciado = true;
                    relatar.Report(100);
                    DefinirTituloExec("Instalador iniciado");
                    DefinirStatusExec("");
                    MostrarConclusao(true, "O instalador oficial do Windows está a trabalhar.",
                        "Primeiro prepara os ficheiros, depois reinicia o PC várias vezes. Pode demorar de 30 a 90 minutos.\n" +
                        "Não desligue o computador e não ejete a ISO. Pode fechar esta janela.");
                    break;

                case ModoFormatacao.Reparar:
                {
                    var dism = FaseDe(FaseDism);
                    var sfc = FaseDe(FaseSfc);
                    var winre = FaseDe(FaseWinre);
                    var tres = new[] { dism, sfc, winre };
                    dism.Estado = EstadoFase.EmCurso;
                    _faseAtual = dism;
                    var reparar = new Progress<double>(p =>
                    {
                        ProgressoExec.Value = p;
                        var atual = p < 60 ? dism : p < 95 ? sfc : winre;
                        _faseAtual = atual;
                        foreach (var f in tres)
                        {
                            if (f == atual) { f.Estado = EstadoFase.EmCurso; DefinirTituloExec("{0}…", f.Nome); }
                            else if (Array.IndexOf(tres, f) < Array.IndexOf(tres, atual)) f.Estado = EstadoFase.Feito;
                        }
                        if (atual == dism) dism.Detalhe = $"{p / 60 * 100:0}%";
                        else if (atual == sfc) { dism.Detalhe = ""; sfc.Detalhe = $"{(p - 60) / 35 * 100:0}%"; }
                        else sfc.Detalhe = "";
                    });
                    var ok = await RepairService.RepararAsync(_raizIso, _log.Info, reparar);
                    foreach (var f in tres) { f.Estado = EstadoFase.Feito; f.Detalhe = ""; }
                    if (!ok) winre.Detalhe = Loc.T("com avisos");
                    DefinirTituloExec(ok ? "Reparação concluída" : "Reparação concluída com avisos");
                    DefinirStatusExec("");
                    MostrarConclusao(ok, ok ? "O sistema foi reparado." : "Alguns passos não correram bem.",
                        ok ? "Reinicie o PC. Depois, Definições, Sistema, Recuperação, Repor este PC deve voltar a funcionar."
                           : "Veja o registo detalhado. Se o Repor este PC continuar avariado, use o Modo 1 ou o Modo 2.");
                    BtnReiniciar.Visibility = Visibility.Visible;
                    break;
                }
            }
            _log.Info("=== Concluído ===");
        }
        catch (Exception ex)
        {
            DefinirTituloExec("Ocorreu um erro");
            DefinirStatusExec("");
            _log.Info("ERRO: " + ex);
            foreach (var f in _fases.Where(f => f.Estado == EstadoFase.EmCurso)) f.Estado = EstadoFase.Erro;
            var desfeito = "";
            if (particaoCriada)
            {
                _log.Info("A desfazer: remover a partição temporária…");
                desfeito = await PartitionBootService.LimparAsync(_log.Info)
                    ? "\n" + Loc.T("A partição temporária foi removida e o disco ficou como estava.")
                    : "\n" + Loc.T("Não foi possível remover a partição temporária: abra a app de novo e use \"Remover partição\" no passo 2.");
            }
            MostrarConclusao(false, "A operação parou antes de alterar o arranque.", "{0}{1}", ex.Message, desfeito);
            TxtLog.Visibility = Visibility.Visible;
            BtnMostrarLog.Content = Loc.T("Ocultar registo detalhado");
        }
        finally
        {
            Ocupado(false);
            DesenharPassos();
        }
    }

    private void Simular()
    {
        var s = _sistema!;
        _log.Info("Ponto de restauro: Checkpoint-Computer -Description 'Vinovim Windows Format'");
        switch (Modo)
        {
            case ModoFormatacao.ParticaoTemporaria:
                var tamanho = PartitionBootService.CalcularTamanho(new FileInfo(_caminhoIso!).Length);
                _log.Info($"Resize-Partition {s.UnidadeSistema} (−{tamanho / 1024d / 1024 / 1024:0.0} GB) + New-Partition NTFS '{PartitionBootService.Rotulo}'");
                _log.Info($"robocopy {_raizIso} V:\\ /E");
                _log.Info("sources\\$OEM$\\$$\\Setup\\Scripts\\SetupComplete.cmd → limpeza automática");
                _log.Info("bcdedit {ramdiskoptions} + osloader ramdisk=[V:]\\sources\\boot.wim (winpe) + /bootsequence");
                break;
            case ModoFormatacao.ReinstalacaoDireta:
                _log.Info($"\"{SetupService.CaminhoSetup(_raizIso!)}\" {SetupService.MontarArgumentos(Tipo)}");
                break;
            default:
                _log.Info("dism /Online /Cleanup-Image /RestoreHealth" + (_raizIso is null ? "" : $"  (fonte alternativa: {_raizIso}sources)"));
                _log.Info("sfc /scannow");
                _log.Info("reagentc /enable");
                break;
        }
        foreach (var f in _fases) { f.Estado = EstadoFase.Saltada; f.Detalhe = Loc.T("teste"); }
        DefinirTituloExec("Teste concluído");
        DefinirStatusExec("");
        ProgressoExec.Value = 100;
        MostrarConclusao(true, "Modo de teste: nada foi alterado.",
            "O registo detalhado mostra cada comando que seria executado. Para executar a sério, feche a app, abra-a de novo e desligue o modo de teste.");
        TxtLog.Visibility = Visibility.Visible;
        BtnMostrarLog.Content = Loc.T("Ocultar registo detalhado");
        _log.Info("=== Modo de teste: nada foi alterado ===");
    }
}
