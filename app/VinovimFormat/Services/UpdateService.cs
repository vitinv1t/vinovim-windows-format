using System.Net.Http;
using System.Reflection;
using System.Runtime.InteropServices;
using Microsoft.Win32;
using System.Text.Json;

namespace VinovimFormat.Services;

public sealed record Atualizacao(Version Versao, string Etiqueta, string Pagina, string? InstaladorUrl = null, long Tamanho = 0);

/// <summary>Ao abrir, pergunta ao GitHub se existe uma versão mais recente da app.</summary>
public static class UpdateService
{
    public const string Repositorio = "vitinv1t/vinovim-windows-format";
    public const string Site = "https://vinovimwindows.vercel.app/#download";

    public static Version VersaoAtual =>
        Assembly.GetExecutingAssembly().GetName().Version ?? new Version(0, 0, 0);

    /// <summary>Devolve a versão nova, ou null se esta já é a mais recente (ou sem internet).</summary>
    public static async Task<Atualizacao?> VerificarAsync()
    {
        try
        {
            using var http = new HttpClient { Timeout = TimeSpan.FromSeconds(8) };
            http.DefaultRequestHeaders.UserAgent.ParseAdd($"VinovimWindowsFormat/{VersaoAtual}");
            http.DefaultRequestHeaders.Accept.ParseAdd("application/vnd.github+json");
            var json = await http.GetStringAsync($"https://api.github.com/repos/{Repositorio}/releases/latest").ConfigureAwait(false);
            using var doc = JsonDocument.Parse(json);
            var etiqueta = doc.RootElement.GetProperty("tag_name").GetString() ?? "";
            if (!Version.TryParse(etiqueta.TrimStart('v', 'V'), out var remota)) return null;

            var atual = VersaoAtual;
            var atual3 = new Version(atual.Major, atual.Minor, Math.Max(0, atual.Build));
            var remota3 = new Version(remota.Major, remota.Minor, Math.Max(0, remota.Build));
            if (remota3 <= atual3) return null;

            // O instalador certo para este processador (x64 ou ARM64), se a release o tiver.
            var arquitetura = RuntimeInformation.ProcessArchitecture == Architecture.Arm64 ? "arm64" : "x64";
            string? url = null;
            long tamanho = 0;
            if (doc.RootElement.TryGetProperty("assets", out var assets))
            {
                foreach (var a in assets.EnumerateArray())
                {
                    var nome = a.GetProperty("name").GetString() ?? "";
                    var n = nome.ToLowerInvariant();
                    if (n.EndsWith(".exe") && n.Contains("setup") && n.Contains(arquitetura))
                    {
                        url = a.GetProperty("browser_download_url").GetString();
                        tamanho = a.TryGetProperty("size", out var t) ? t.GetInt64() : 0;
                        break;
                    }
                }
            }
            return new Atualizacao(remota3, etiqueta, Site, url, tamanho);
        }
        catch
        {
            return null;
        }
    }

    /// <summary>Descarrega o instalador para a pasta temporária e devolve o caminho.</summary>
    public static async Task<string> BaixarInstaladorAsync(Atualizacao nova, IProgress<double> progresso, CancellationToken ct = default)
    {
        if (nova.InstaladorUrl is null) throw new InvalidOperationException("Esta versão não tem instalador.");
        var destino = Path.Combine(Path.GetTempPath(), $"VinovimWindowsFormat-Setup-{nova.Etiqueta.TrimStart('v', 'V')}.exe");
        using var http = new HttpClient { Timeout = TimeSpan.FromMinutes(10) };
        http.DefaultRequestHeaders.UserAgent.ParseAdd($"VinovimWindowsFormat/{VersaoAtual}");
        using var resposta = await http.GetAsync(nova.InstaladorUrl, HttpCompletionOption.ResponseHeadersRead, ct).ConfigureAwait(false);
        resposta.EnsureSuccessStatusCode();
        var total = resposta.Content.Headers.ContentLength ?? nova.Tamanho;
        await using (var origem = await resposta.Content.ReadAsStreamAsync(ct).ConfigureAwait(false))
        await using (var saida = new FileStream(destino, FileMode.Create, FileAccess.Write, FileShare.None, 81920, true))
        {
            var buffer = new byte[81920];
            long lidos = 0;
            int n;
            while ((n = await origem.ReadAsync(buffer, ct).ConfigureAwait(false)) > 0)
            {
                await saida.WriteAsync(buffer.AsMemory(0, n), ct).ConfigureAwait(false);
                lidos += n;
                if (total > 0) progresso.Report(lidos * 100d / total);
            }
        }
        return destino;
    }

    /// <summary>Caminho do desinstalador se a app foi instalada pelo instalador; senão null (versão portátil).</summary>
    public static string? CaminhoDesinstalador()
    {
        try
        {
            using var k = Registry.CurrentUser.OpenSubKey(@"Software\Microsoft\Windows\CurrentVersion\Uninstall\VinovimWindowsFormat");
            var pasta = k?.GetValue("InstallLocation") as string;
            if (string.IsNullOrWhiteSpace(pasta)) return null;
            var exe = Path.Combine(pasta, "Desinstalar.exe");
            return File.Exists(exe) ? exe : null;
        }
        catch { return null; }
    }
}
