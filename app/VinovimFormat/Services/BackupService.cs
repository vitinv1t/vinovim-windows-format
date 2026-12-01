using static VinovimFormat.Services.ProcessRunner;

namespace VinovimFormat.Services;

/// <summary>Guarda o que é necessário para o PC funcionar bem depois de formatar.</summary>
public static class BackupService
{
    /// <summary>Devolve true se a pasta está no disco do Windows (que será apagado).</summary>
    public static bool EstaNoDiscoDoSistema(string pasta)
    {
        var raizSistema = Path.GetPathRoot(Environment.SystemDirectory);
        var raizPasta = Path.GetPathRoot(Path.GetFullPath(pasta));
        return string.Equals(raizSistema, raizPasta, StringComparison.OrdinalIgnoreCase);
    }

    /// <summary>
    /// Soma o tamanho das pastas pessoais que estão no disco do Windows (Documentos, Imagens, Ambiente de trabalho, Transferências, Música, Vídeos).
    /// Ignora ficheiros só na nuvem (OneDrive) e atalhos de pasta.
    /// </summary>
    public static Task<(long Bytes, string[] Pastas)> TamanhoPastasPessoaisAsync() => Task.Run(() =>
    {
        var candidatas = new[]
        {
            Environment.GetFolderPath(Environment.SpecialFolder.MyDocuments),
            Environment.GetFolderPath(Environment.SpecialFolder.MyPictures),
            Environment.GetFolderPath(Environment.SpecialFolder.DesktopDirectory),
            Environment.GetFolderPath(Environment.SpecialFolder.MyMusic),
            Environment.GetFolderPath(Environment.SpecialFolder.MyVideos),
            Path.Combine(Environment.GetFolderPath(Environment.SpecialFolder.UserProfile), "Downloads"),
        };
        long total = 0;
        var usadas = new List<string>();
        foreach (var pasta in candidatas.Where(p => !string.IsNullOrEmpty(p) && Directory.Exists(p)).Distinct(StringComparer.OrdinalIgnoreCase))
        {
            if (!EstaNoDiscoDoSistema(pasta)) continue;
            var t = TamanhoPasta(pasta);
            if (t <= 0) continue;
            total += t;
            usadas.Add(Path.GetFileName(pasta.TrimEnd('\\')));
        }
        return (total, usadas.ToArray());
    });

    private static long TamanhoPasta(string pasta)
    {
        long soma = 0;
        var pendentes = new Stack<string>();
        pendentes.Push(pasta);
        while (pendentes.Count > 0)
        {
            var atual = pendentes.Pop();
            try
            {
                var dir = new DirectoryInfo(atual);
                foreach (var f in dir.EnumerateFiles())
                {
                    // Ficheiros que só existem na nuvem não ocupam espaço neste disco.
                    if ((f.Attributes & (FileAttributes.Offline | FileAttributes.ReparsePoint)) != 0) continue;
                    soma += f.Length;
                }
                foreach (var d in dir.EnumerateDirectories())
                    if ((d.Attributes & FileAttributes.ReparsePoint) == 0) pendentes.Push(d.FullName);
            }
            catch { /* sem permissão ou pasta a mudar: ignora */ }
        }
        return soma;
    }

    /// <summary>Exporta todos os drivers instalados (Wi-Fi, vídeo, áudio...) com o DISM.</summary>
    public static Task<ResultadoProcesso> ExportarDriversAsync(string pastaBackup, Action<string> linha)
    {
        var destino = Path.Combine(pastaBackup, "Drivers");
        Directory.CreateDirectory(destino);
        return ExecutarAsync(
            Path.Combine(Environment.SystemDirectory, "dism.exe"),
            $"/online /export-driver /destination:\"{destino}\"",
            linha);
    }

    /// <summary>Exporta as redes Wi-Fi salvas (com as palavras-passe em texto, para voltar a ligar depois).</summary>
    public static Task<ResultadoProcesso> ExportarWifiAsync(string pastaBackup, Action<string> linha)
    {
        var destino = Path.Combine(pastaBackup, "WiFi");
        Directory.CreateDirectory(destino);
        return ExecutarAsync(
            Path.Combine(Environment.SystemDirectory, "netsh.exe"),
            $"wlan export profile key=clear folder=\"{destino}\"",
            linha);
    }

    /// <summary>Guarda a chave de recuperação do BitLocker num ficheiro .txt.</summary>
    public static async Task<string> SalvarChaveBitLockerAsync(string pastaBackup, string unidade)
    {
        var r = await ExecutarAsync(
            Path.Combine(Environment.SystemDirectory, "manage-bde.exe"),
            $"-protectors -get {unidade}").ConfigureAwait(false);
        if (!r.Sucesso)
            throw new InvalidOperationException(Loc.F("Não foi possível ler a chave do BitLocker: {0}", (r.Erro + r.Saida).Trim()));

        var arquivo = Path.Combine(pastaBackup, "ChaveRecuperacao-BitLocker.txt");
        await File.WriteAllTextAsync(arquivo, r.Saida).ConfigureAwait(false);
        return arquivo;
    }

    /// <summary>Suspende o BitLocker durante as próximas reinícios da instalação.</summary>
    public static Task<ResultadoProcesso> SuspenderBitLockerAsync(string unidade) =>
        ExecutarAsync(
            Path.Combine(Environment.SystemDirectory, "manage-bde.exe"),
            $"-protectors -disable {unidade} -RebootCount 3");
}
