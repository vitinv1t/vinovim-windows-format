using System.Text;
using VinovimFormat.Models;

namespace VinovimFormat.Services;

/// <summary>Junta o diagnóstico e o fim do registo num texto para colar num pedido de ajuda.</summary>
public static class RelatorioService
{
    public static string Gerar(SystemInfo? sistema, IEnumerable<CheckResult> verificacoes, IsoInfo? iso, string? modo, string? ficheiroLog)
    {
        var sb = new StringBuilder();
        sb.AppendLine("Vinovim Windows Format · relatório");
        sb.AppendLine($"Versão da app: {UpdateService.VersaoAtual}");
        sb.AppendLine($"Idioma da app: {Loc.Codigo(Loc.Atual)}");
        sb.AppendLine($"Gerado em: {DateTime.Now:yyyy-MM-dd HH:mm}");
        sb.AppendLine();
        sb.AppendLine("== Computador ==");
        sb.AppendLine(sistema is null ? "Diagnóstico ainda não executado." : sistema.Resumo);
        if (sistema is not null)
        {
            sb.AppendLine($"Edição: {sistema.EdicaoAmigavel}");
            sb.AppendLine($"Firmware: {(sistema.Uefi ? "UEFI" : "BIOS Legacy")} · Secure Boot: {sistema.SecureBoot?.ToString() ?? "?"} · TPM: {sistema.Tpm ?? "?"}");
            sb.AppendLine($"BitLocker: {sistema.BitLocker} · Disco: {sistema.SaudeDisco ?? "?"}");
        }
        sb.AppendLine();
        sb.AppendLine("== Verificações ==");
        foreach (var v in verificacoes) sb.AppendLine($"[{v.Status}] {v.Titulo}: {v.Detalhe}");
        sb.AppendLine();
        sb.AppendLine("== Operação ==");
        sb.AppendLine($"Modo: {modo ?? "-"}");
        sb.AppendLine(iso is null ? "ISO: nenhuma" : $"ISO: {iso.NomeWindows} {iso.Versao} ({iso.ArquiteturaNome}) · idiomas {string.Join(", ", iso.Idiomas)}");
        sb.AppendLine();
        sb.AppendLine("== Registo (últimas linhas) ==");
        try
        {
            if (!string.IsNullOrEmpty(ficheiroLog) && File.Exists(ficheiroLog))
            {
                using var fs = new FileStream(ficheiroLog, FileMode.Open, FileAccess.Read, FileShare.ReadWrite);
                using var leitor = new StreamReader(fs);
                var linhas = new Queue<string>();
                string? l;
                while ((l = leitor.ReadLine()) != null)
                {
                    linhas.Enqueue(l);
                    if (linhas.Count > 120) linhas.Dequeue();
                }
                foreach (var x in linhas) sb.AppendLine(x);
            }
        }
        catch (Exception ex)
        {
            sb.AppendLine($"(não foi possível ler o registo: {ex.Message})");
        }
        return sb.ToString();
    }
}
