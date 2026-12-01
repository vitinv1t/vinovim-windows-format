using System.Diagnostics;
using System.Windows;
using System.Windows.Controls;
using System.Windows.Media;
using Microsoft.Web.WebView2.Core;
using Microsoft.Win32;
using VinovimFormat.Models;
using VinovimFormat.Services;
using IOPath = System.IO.Path;

namespace VinovimFormat;

/// <summary>Passo 3: descarregar, largar ou escolher a ISO e verificá-la.</summary>
public partial class MainWindow
{
    private List<FaseExecucao> _fasesIso = new();
    private bool _isoMontada, _isoLida, _compatFeita, _hashFeito;
    private double _fracaoHash;
    private bool _isoPronta;

    private void PrepararPassoIso()
    {
        AtualizarIntroIso();

        if (CmbVersao.ItemsSource is null)
        {
            CmbVersao.ItemsSource = new[] { "Windows 11", "Windows 10" };
            CmbVersao.SelectedIndex = _sistema is { IsWindows11: false } && !ArmPc ? 1 : 0;
        }
        if (_iso is not null && _sistema is not null) MostrarCompatibilidade();
        if (_caminhoIso is null && !_procurouIso && _def.ProcurarIsoAutomatica) _ = ProcurarIsoLocalAsync();
    }

    private void AtualizarIntroIso()
    {
        TxtIntroIso.Text = Loc.T(Modo == ModoFormatacao.Reparar
            ? "Opcional no Modo 3: com uma ISO, o DISM consegue reparar o sistema mesmo sem ligação ao Windows Update. Pode continuar sem ISO."
            : "A ISO faz o papel do pen-drive. A app descarrega-a diretamente da Microsoft, ou pode escolher uma que já tenha.");
    }

    /// <summary>Procura ISOs do Windows já descarregadas (Transferências, Ambiente de trabalho, Documentos e discos extra).</summary>
    private static List<FileInfo> ProcurarIsosLocais()
    {
        var pastas = new List<string>();
        void Juntar(string? p) { if (!string.IsNullOrWhiteSpace(p) && Directory.Exists(p)) pastas.Add(p); }
        var perfil = Environment.GetFolderPath(Environment.SpecialFolder.UserProfile);
        Juntar(IOPath.Combine(perfil, "Downloads"));
        Juntar(Environment.GetFolderPath(Environment.SpecialFolder.DesktopDirectory));
        Juntar(Environment.GetFolderPath(Environment.SpecialFolder.MyDocuments));
        try
        {
            var sistema = IOPath.GetPathRoot(Environment.SystemDirectory);
            foreach (var d in DriveInfo.GetDrives())
                if (d.IsReady && (d.DriveType == DriveType.Fixed || d.DriveType == DriveType.Removable) && !string.Equals(d.RootDirectory.FullName, sistema, StringComparison.OrdinalIgnoreCase))
                    Juntar(d.RootDirectory.FullName);
        }
        catch { /* sem discos extra */ }

        var achadas = new List<FileInfo>();
        foreach (var pasta in pastas.Distinct(StringComparer.OrdinalIgnoreCase))
        {
            try
            {
                foreach (var f in new DirectoryInfo(pasta).EnumerateFiles("*.iso", System.IO.SearchOption.TopDirectoryOnly))
                    if (f.Length is > 3L * 1024 * 1024 * 1024 and < 16L * 1024 * 1024 * 1024) achadas.Add(f);
            }
            catch { /* pasta sem acesso */ }
        }
        return achadas
            .OrderByDescending(f => f.Name.Contains("win", StringComparison.OrdinalIgnoreCase))
            .ThenByDescending(f => f.LastWriteTime)
            .ToList();
    }

    private async Task ProcurarIsoLocalAsync()
    {
        _procurouIso = true;
        try
        {
            var achadas = await Task.Run(ProcurarIsosLocais);
            if (achadas.Count == 0 || _caminhoIso is not null) return;
            var melhor = achadas[0];
            _isoEncontrada = melhor.FullName;
            var extra = achadas.Count > 1 ? Loc.F(" (e mais {0})", achadas.Count - 1) : "";
            TxtIsoEncontrada.Text = Loc.F("{0} · {1} GB · em {2}{3}", melhor.Name, $"{melhor.Length / 1024d / 1024 / 1024:0.0}", melhor.DirectoryName, extra);
            PainelIsoEncontrada.Visibility = Visibility.Visible;
            Animar(PainelIsoEncontrada);
            _log.Info($"ISO encontrada neste PC: {melhor.FullName}");
        }
        catch (Exception ex)
        {
            _log.Info("Procura de ISO: " + ex.Message);
        }
    }

    private async void BtnUsarIsoEncontrada_Click(object sender, RoutedEventArgs e)
    {
        if (_isoEncontrada is null || !File.Exists(_isoEncontrada)) { PainelIsoEncontrada.Visibility = Visibility.Collapsed; return; }
        PainelIsoEncontrada.Visibility = Visibility.Collapsed;
        await CarregarIsoAsync(_isoEncontrada);
    }

    private bool ArmPc => _sistema?.Arquitetura == "arm64";

    private ProdutoWindows ProdutoEscolhido => CmbVersao.SelectedIndex == 1 ? ProdutoWindows.Windows10 : ProdutoWindows.Windows11;

    private void LnkPaginaOficial_Click(object sender, RoutedEventArgs e) =>
        Abrir(IsoDownloadService.PaginaOficial(ProdutoEscolhido, ArmPc));

    private void CmbVersao_SelectionChanged(object sender, SelectionChangedEventArgs e)
    {
        if (CmbVersao.SelectedIndex < 0) return;
        if (ProdutoEscolhido == ProdutoWindows.Windows10 && ArmPc)
        {
            TxtDownloadInfo.Text = Loc.T("A Microsoft não disponibiliza a ISO do Windows 10 para processadores ARM64. Escolha o Windows 11.");
            BtnDescarregarIso.IsEnabled = false;
            return;
        }
        BtnDescarregarIso.IsEnabled = _download is null;
        TxtDownloadInfo.Text = ProdutoEscolhido == ProdutoWindows.Windows10
            ? Loc.T("Abre a página oficial do Windows 10 dentro da app. Nota: o Windows 10 já não recebe atualizações de segurança gratuitas.")
            : Loc.F(ArmPc
                ? "Abre a página oficial do Windows 11 para ARM64 dentro da app. Escolha a edição e o idioma, carregue em Download e a app guarda a ISO, mostra o progresso e carrega-a sozinha no fim."
                : "Abre a página oficial do Windows 11 dentro da app. Escolha a edição e o idioma, carregue em Download e a app guarda a ISO, mostra o progresso e carrega-a sozinha no fim.");
    }

    private void BtnDescarregarIso_Click(object sender, RoutedEventArgs e)
    {
        if (_download is not null) return;

        var pasta = PastaIsosValida();
        if (pasta is null)
        {
            var transferencias = IOPath.Combine(Environment.GetFolderPath(Environment.SpecialFolder.UserProfile), "Downloads");
            var dlg = new OpenFolderDialog { Title = Loc.T("Onde guardar a ISO do Windows") };
            if (Directory.Exists(transferencias)) dlg.InitialDirectory = transferencias;
            if (dlg.ShowDialog(this) != true) return;
            pasta = dlg.FolderName;
        }

        long livre;
        try { livre = new DriveInfo(IOPath.GetPathRoot(pasta)!).AvailableFreeSpace; }
        catch { livre = long.MaxValue; /* pasta de rede: deixa o download decidir */ }
        if (livre < 8L * 1024 * 1024 * 1024)
        {
            Caixa("Só há {0} GB livres nesse disco. A ISO precisa de cerca de 8 GB.", MessageBoxButton.OK, MessageBoxImage.Warning, $"{livre / 1024d / 1024 / 1024:0.0}");
            return;
        }

        _janelaDownload?.Close();
        _janelaDownload = new DownloadIsoWindow(ProdutoEscolhido, ArmPc, pasta) { Owner = this };
        _janelaDownload.DownloadIniciado += AoIniciarDownload;
        _janelaDownload.Closed += (_, _) => { if (_download is null) _janelaDownload = null; };
        _log.Info($"Página oficial aberta: {IsoDownloadService.PaginaOficial(ProdutoEscolhido, ArmPc)} (destino: {pasta})");
        _janelaDownload.Show();
    }

    private void AoIniciarDownload(CoreWebView2DownloadOperation operacao, string destino)
    {
        _download = operacao;
        _ultimaAmostra = DateTime.UtcNow;
        _bytesUltimaAmostra = 0;
        _velocidade = 0;
        _log.Info($"A descarregar {IOPath.GetFileName(destino)} para {IOPath.GetDirectoryName(destino)}");

        Ocupado(true);
        BtnDescarregarIso.IsEnabled = false;
        CmbVersao.IsEnabled = false;
        PainelProgressoDownload.Visibility = Visibility.Visible;
        Animar(PainelProgressoDownload);
        BarraDownload.Value = 0;
        TxtProgressoDownload.Text = Loc.F("A descarregar {0}…", IOPath.GetFileName(destino));

        // O download faz parte da mesma lista de passos que a verificação da ISO.
        IniciarPassosIso(true);
        var fase = FaseIso("A descarregar a ISO da Microsoft");
        fase.Estado = EstadoFase.EmCurso;
        Zona.Definir(EstadoZona.Processando, "A descarregar a ISO…", "{0}", IOPath.GetFileName(destino));
        Zona.DefinirProgresso(0);
        Activate();

        operacao.BytesReceivedChanged += (_, _) => AtualizarProgressoDownload(operacao);
        operacao.StateChanged += async (_, _) => await AoMudarEstadoDownload(operacao, destino);
    }

    private void AtualizarProgressoDownload(CoreWebView2DownloadOperation op)
    {
        var agora = DateTime.UtcNow;
        var dt = (agora - _ultimaAmostra).TotalSeconds;
        if (dt < 0.5) return;
        var instantanea = (op.BytesReceived - _bytesUltimaAmostra) / dt;
        _velocidade = _velocidade == 0 ? instantanea : _velocidade * 0.7 + instantanea * 0.3;
        _ultimaAmostra = agora;
        _bytesUltimaAmostra = op.BytesReceived;

        var total = (long)(op.TotalBytesToReceive ?? 0);
        var pct = total > 0 ? op.BytesReceived * 100d / total : 0;
        BarraDownload.Value = pct;
        TxtProgressoDownload.Text = FormatarProgresso(new ProgressoDownload(op.BytesReceived, total, _velocidade));
        Zona.DefinirProgresso(pct);
        if (_fasesIso.Count > 0)
        {
            var f = FaseIso("A descarregar a ISO da Microsoft");
            f.Detalhe = $"{pct:0}%";
            f.Linha = $"{op.BytesReceived / 1024d / 1024 / 1024:0.00} GB · {_velocidade / 1024 / 1024:0.0} MB/s";
        }
    }

    private async Task AoMudarEstadoDownload(CoreWebView2DownloadOperation op, string destino)
    {
        if (op.State == CoreWebView2DownloadState.InProgress) return;

        _download = null;
        Ocupado(false);
        BtnDescarregarIso.IsEnabled = true;
        CmbVersao.IsEnabled = true;
        _janelaDownload?.Close();
        _janelaDownload = null;

        if (op.State == CoreWebView2DownloadState.Completed)
        {
            BarraDownload.Value = 100;
            TxtProgressoDownload.Text = Loc.T("Download concluído. A verificar a ISO…");
            _log.Info("ISO descarregada: " + destino);
            try
            {
                if (_sistema is not null)
                    _sistema.EspacoLivre = new DriveInfo(IOPath.GetPathRoot(Environment.SystemDirectory)!).AvailableFreeSpace;
            }
            catch { /* mantém o valor do diagnóstico */ }
            var f = FaseIso("A descarregar a ISO da Microsoft");
            f.Estado = EstadoFase.Feito;
            f.Detalhe = "";
            await CarregarIsoAsync(destino, true);
        }
        else
        {
            var cancelado = op.InterruptReason == CoreWebView2DownloadInterruptReason.UserCanceled;
            TxtProgressoDownload.Text = cancelado
                ? Loc.T("Download cancelado.")
                : Loc.F("O download foi interrompido ({0}). Carregue em \"Descarregar a ISO oficial\" para tentar de novo.", op.InterruptReason);
            _log.Info(TxtProgressoDownload.Text);
            if (_fasesIso.Count > 0) FaseIso("A descarregar a ISO da Microsoft").Estado = EstadoFase.Erro;
            Zona.Definir(EstadoZona.Erro, cancelado ? "Download cancelado" : "O download falhou", "Pode tentar de novo ou largar aqui uma ISO que já tenha.");
        }
    }

    private void BtnCancelarDownload_Click(object sender, RoutedEventArgs e)
    {
        try { _download?.Cancel(); } catch { /* já terminou */ }
    }

    private static string FormatarProgresso(ProgressoDownload p)
    {
        static string Gb(long b) => $"{b / 1024d / 1024 / 1024:0.00} GB";
        var texto = p.Total > 0 ? Loc.F("{0} de {1}", Gb(p.Recebidos), Gb(p.Total)) : Gb(p.Recebidos);
        if (p.BytesPorSegundo > 0)
        {
            texto += $"  ·  {p.BytesPorSegundo / 1024 / 1024:0.0} MB/s";
            if (p.Total > p.Recebidos)
            {
                var falta = TimeSpan.FromSeconds((p.Total - p.Recebidos) / p.BytesPorSegundo);
                texto += falta.TotalMinutes >= 1
                    ? "  ·  " + Loc.F("faltam {0} min", Math.Ceiling(falta.TotalMinutes).ToString("0"))
                    : "  ·  " + Loc.T("falta menos de 1 min");
            }
        }
        return texto;
    }

    // ───────────────────────── Escolher, largar e verificar ─────────────────────────

    private async void BtnEscolherIso_Click(object sender, RoutedEventArgs e) => await EscolherIsoAsync();

    private async Task EscolherIsoAsync()
    {
        if (_ocupado) return;
        var dlg = new OpenFileDialog { Filter = Loc.T("Imagem ISO do Windows") + " (*.iso)|*.iso", Title = Loc.T("Escolher a ISO do Windows") };
        if (dlg.ShowDialog(this) != true) return;
        await CarregarIsoAsync(dlg.FileName);
    }

    private FaseExecucao FaseIso(string id) => _fasesIso.First(f => f.Id == id);

    private void IniciarPassosIso(bool comDownload)
    {
        var ids = new List<string>();
        if (comDownload) ids.Add("A descarregar a ISO da Microsoft");
        ids.AddRange(new[]
        {
            "A verificar o ficheiro",
            "A montar a ISO",
            "A ler as edições do Windows",
            "A calcular o SHA-256",
            "A verificar a compatibilidade com este PC",
        });
        _fasesIso = ids.Select(i => new FaseExecucao(i)).ToList();
        AgenteIso.Fases = _fasesIso;
        PainelAgenteIso.Visibility = Visibility.Visible;
        Animar(PainelAgenteIso);
        _isoMontada = _isoLida = _compatFeita = _hashFeito = false;
        _fracaoHash = 0;
        _isoPronta = false;
    }

    /// <summary>O anel da zona soma os passos: montar, ler, calcular o hash e verificar.</summary>
    private void AtualizarAnelIso()
    {
        var pct = (_isoMontada ? 15 : 0) + (_isoLida ? 15 : 0) + _fracaoHash * 60 + (_compatFeita ? 10 : 0);
        Zona.DefinirProgresso(pct);
        TerminarIsoSePronta();
    }

    private void TerminarIsoSePronta()
    {
        if (_isoPronta || !_isoMontada || !_isoLida || !_compatFeita || !_hashFeito || _caminhoIso is null) return;
        _isoPronta = true;
        var nome = IOPath.GetFileName(_caminhoIso);
        var gb = $"{new FileInfo(_caminhoIso).Length / 1024d / 1024 / 1024:0.0}";
        if (_isoOk && !_hashDivergente)
        {
            Zona.Definir(EstadoZona.Pronto, "ISO pronta", "{0} · {1} GB", nome, gb);
            Notificar(TipoNotificacao.Iso, "ISO pronta", "{0} foi verificada e é compatível com este PC.", "IcCheck", "#4ADE80", nome);
        }
        else
        {
            Zona.Definir(EstadoZona.Erro, "Esta ISO precisa de atenção", "{0} · veja os avisos abaixo ou escolha outra ISO.", nome);
            Notificar(TipoNotificacao.Iso, "A ISO tem problemas", "{0} não passou em todas as verificações. Veja os detalhes no passo 3.", "IcAlert", "#FBBF24", nome);
        }
    }

    private async Task CarregarIsoAsync(string caminho, bool veioDeDownload = false)
    {
        if (_ocupado && !veioDeDownload) return;
        Ocupado(true);
        _isoOk = false;
        _iso = null;
        _hashDivergente = false;
        PainelCompat.Visibility = Visibility.Collapsed;
        ListaIso.ItemsSource = null;
        BtnApagarIso.Reiniciar();
        PainelIsoEncontrada.Visibility = Visibility.Collapsed;

        var nome = IOPath.GetFileName(caminho);
        TxtNomeIso.Text = nome;
        TxtCaminhoIso.Text = caminho;
        PainelIsoCarregada.Visibility = Visibility.Visible;
        Animar(PainelIsoCarregada);

        if (!veioDeDownload) IniciarPassosIso(false);
        else { _isoMontada = _isoLida = _compatFeita = _hashFeito = false; _fracaoHash = 0; _isoPronta = false; }
        Zona.Definir(EstadoZona.Processando, "A preparar a ISO…", "{0}", nome);
        Zona.DefinirProgresso(0);

        try
        {
            var verificar = FaseIso("A verificar o ficheiro");
            verificar.Estado = EstadoFase.EmCurso;
            if (_caminhoIso is not null && !string.Equals(_caminhoIso, caminho, StringComparison.OrdinalIgnoreCase))
                await IsoService.DesmontarAsync(_caminhoIso);
            var tamanho = new FileInfo(caminho).Length;
            verificar.Estado = EstadoFase.Feito;
            verificar.Detalhe = $"{tamanho / 1024d / 1024 / 1024:0.00} GB";

            _caminhoIso = caminho;
            _log.Info($"ISO escolhida: {caminho} ({tamanho / 1024d / 1024 / 1024:0.00} GB)");
            _ = CalcularHashAsync(caminho);

            var montar = FaseIso("A montar a ISO");
            montar.Estado = EstadoFase.EmCurso;
            TxtStatusIso.Text = Loc.T("A montar a ISO…");
            _raizIso = await IsoService.MontarAsync(caminho);
            _log.Info($"ISO montada em {_raizIso}");
            montar.Estado = EstadoFase.Feito;
            montar.Detalhe = _raizIso;
            _isoMontada = true;
            AtualizarAnelIso();

            var ler = FaseIso("A ler as edições do Windows");
            ler.Estado = EstadoFase.EmCurso;
            TxtStatusIso.Text = Loc.T("A ler as edições do Windows na ISO…");
            var imagem = IsoService.ValidarArquivos(_raizIso);
            _iso = await IsoService.LerInfoAsync(imagem);
            ler.Estado = EstadoFase.Feito;
            ler.Detalhe = _iso.NomeWindows;
            _isoLida = true;
            AtualizarTextoIso();
            AtualizarAnelIso();

            var compat = FaseIso("A verificar a compatibilidade com este PC");
            compat.Estado = EstadoFase.EmCurso;
            MostrarCompatibilidade();
            compat.Estado = _isoOk ? EstadoFase.Feito : EstadoFase.Erro;
            _compatFeita = true;
            AtualizarAnelIso();
        }
        catch (Exception ex)
        {
            TxtStatusIso.Text = ex.Message;
            _log.Info("Erro na ISO: " + ex.Message);
            foreach (var f in _fasesIso.Where(f => f.Estado == EstadoFase.EmCurso)) f.Estado = EstadoFase.Erro;
            Zona.Definir(EstadoZona.Erro, "Não foi possível usar esta ISO", "{0}", ex.Message);
            Notificar(TipoNotificacao.Iso, "Não foi possível usar a ISO", "{0}", "IcX", "#F87171", ex.Message);
        }
        finally { Ocupado(false); }
    }

    private void AtualizarTextoIso()
    {
        if (_iso is null || _raizIso is null) return;
        TxtStatusIso.Text = Loc.F("{0} · versão {1} · {2} · {3} · montada em {4}",
            _iso.NomeWindows, _iso.Versao, _iso.ArquiteturaNome, string.Join(", ", _iso.Idiomas), _raizIso);
    }

    private void MostrarCompatibilidade()
    {
        if (_iso is null || _sistema is null) return;
        var lista = IsoService.Compatibilidade(_sistema, _iso);

        if (Modo == ModoFormatacao.ParticaoTemporaria && _caminhoIso is not null)
        {
            var tamanho = PartitionBootService.CalcularTamanho(new FileInfo(_caminhoIso).Length);
            var necessario = tamanho + 2L * 1024 * 1024 * 1024;
            var gbTamanho = $"{tamanho / 1024d / 1024 / 1024:0.0}";
            var gbNecessario = $"{necessario / 1024d / 1024 / 1024:0.0}";
            lista.Add(_sistema.EspacoLivre >= necessario
                ? new(Loc.T("Partição temporária"), CheckStatus.Ok, Loc.F("Vai ocupar {0} GB do {1} até ao fim da instalação.", gbTamanho, _sistema.UnidadeSistema))
                : new(Loc.T("Partição temporária"), CheckStatus.Erro, Loc.F("São precisos {0} GB livres em {1} para a partição temporária.", gbNecessario, _sistema.UnidadeSistema)));
        }

        ListaIso.ItemsSource = lista;
        PainelCompat.Visibility = Visibility.Visible;
        _isoOk = lista.All(v => v.Status != CheckStatus.Erro);
        foreach (var v in lista) _log.Info($"[ISO {v.Status}] {v.Titulo}: {v.Detalhe}");
        AtualizarBotoes();
    }

    private async Task CalcularHashAsync(string caminho)
    {
        _ctsHash?.Cancel();
        var cts = _ctsHash = new CancellationTokenSource();
        PainelHash.Visibility = Visibility.Visible;
        ProgressoHash.Visibility = Visibility.Visible;
        ProgressoHash.Value = 0;
        TxtHash.Text = Loc.T("A calcular SHA-256…");
        TxtHashResultado.Text = "";
        var fase = FaseIso("A calcular o SHA-256");
        fase.Estado = EstadoFase.EmCurso;
        try
        {
            var progresso = new Progress<double>(p =>
            {
                ProgressoHash.Value = p;
                _fracaoHash = p / 100d;
                fase.Detalhe = $"{p:0}%";
                AtualizarAnelIso();
            });
            var hash = await Task.Run(() => SafetyService.Sha256Async(caminho, progresso, cts.Token), cts.Token);
            if (cts.IsCancellationRequested) return;
            TxtHash.Text = hash;
            _log.Info($"SHA-256 da ISO: {hash}");
            fase.Estado = EstadoFase.Feito;
            fase.Detalhe = "";
            fase.Linha = hash[..16] + "…";
            _hashFeito = true;
            _fracaoHash = 1;
            CompararHash();
            AtualizarAnelIso();
        }
        catch (OperationCanceledException) { fase.Estado = EstadoFase.Pendente; }
        catch (Exception ex)
        {
            TxtHash.Text = Loc.F("Não foi possível calcular: {0}", ex.Message);
            fase.Estado = EstadoFase.Erro;
            _hashFeito = true;
            AtualizarAnelIso();
        }
        finally { if (!cts.IsCancellationRequested) ProgressoHash.Visibility = Visibility.Collapsed; }
    }

    private void TxtHashEsperado_TextChanged(object sender, TextChangedEventArgs e) { if (IsLoaded) CompararHash(); }

    private void CompararHash()
    {
        var esperado = new string(TxtHashEsperado.Text.Where(Uri.IsHexDigit).ToArray());
        var calculado = TxtHash.Text;
        _hashDivergente = false;
        if (esperado.Length == 0 || calculado.Length != 64)
            TxtHashResultado.Text = "";
        else if (string.Equals(esperado, calculado, StringComparison.OrdinalIgnoreCase))
        {
            TxtHashResultado.Text = Loc.T("O hash coincide: a ISO é original e não está corrompida.");
            TxtHashResultado.Foreground = (Brush)FindResource("Ok");
        }
        else
        {
            _hashDivergente = true;
            TxtHashResultado.Text = Loc.T("O hash NÃO coincide. Descarregue a ISO outra vez do site da Microsoft.");
            TxtHashResultado.Foreground = (Brush)FindResource("Erro");
        }
        AtualizarBotoes();
    }

    // ───────────────────────── Segurar para apagar ─────────────────────────

    /// <summary>Apaga a ISO escolhida do disco depois de o botão ser mantido premido.</summary>
    private async Task ApagarIsoAsync()
    {
        var caminho = _caminhoIso;
        if (caminho is null) { BtnApagarIso.Reiniciar(); return; }
        Ocupado(true);
        try
        {
            _ctsHash?.Cancel();
            await IsoService.DesmontarAsync(caminho);
            // O cálculo do hash ainda pode ter o ficheiro aberto durante uns instantes.
            for (var tentativa = 0; ; tentativa++)
            {
                try { File.Delete(caminho); break; }
                catch (IOException) when (tentativa < 6) { await Task.Delay(400); }
            }
            _log.Info("ISO apagada: " + caminho);
            var nome = IOPath.GetFileName(caminho);
            ReporEstadoIso();
            Notificar(TipoNotificacao.Iso, "ISO apagada", "{0} foi apagada do disco.", "IcLixo", "#A1A1AA", nome);
        }
        catch (Exception ex)
        {
            _log.Info("Não foi possível apagar a ISO: " + ex.Message);
            BtnApagarIso.Reiniciar();
            Caixa("Não foi possível apagar a ISO: {0}", MessageBoxButton.OK, MessageBoxImage.Warning, ex.Message);
        }
        finally { Ocupado(false); }
    }

    /// <summary>Volta ao estado "sem ISO" do passo 3.</summary>
    private void ReporEstadoIso()
    {
        _caminhoIso = null;
        _raizIso = null;
        _iso = null;
        _isoOk = false;
        _hashDivergente = false;
        _isoPronta = false;
        _fasesIso = new();
        AgenteIso.Fases = _fasesIso;
        PainelAgenteIso.Visibility = Visibility.Collapsed;
        PainelIsoCarregada.Visibility = Visibility.Collapsed;
        PainelCompat.Visibility = Visibility.Collapsed;
        PainelHash.Visibility = Visibility.Collapsed;
        TxtHash.Text = "";
        TxtHashEsperado.Text = "";
        TxtHashResultado.Text = "";
        ListaIso.ItemsSource = null;
        BtnApagarIso.Reiniciar();
        Zona.Definir(EstadoZona.Vazio, "Largue aqui a ISO do Windows", "clique para escolher o ficheiro .iso ou copie-o no Explorador e carregue em Ctrl+V");
        AtualizarBotoes();
    }
}
