using System.IO;
using System.Text.Json;

namespace VinovimFormat.Services;

/// <summary>Definições do utilizador, guardadas em %AppData%\Vinovim Windows Format\definicoes.json.</summary>
public sealed class Definicoes
{
    public bool EcraInteiro { get; set; } = true;
    public bool VerificarAtualizacoes { get; set; } = true;
    public bool ProcurarIsoAutomatica { get; set; } = true;
    public double Escala { get; set; } = 1.0;
    public string? PastaIsos { get; set; }

    private static string Ficheiro => Path.Combine(
        Environment.GetFolderPath(Environment.SpecialFolder.ApplicationData), "Vinovim Windows Format", "definicoes.json");

    public static Definicoes Carregar()
    {
        try
        {
            if (!File.Exists(Ficheiro)) return new Definicoes();
            var d = JsonSerializer.Deserialize<Definicoes>(File.ReadAllText(Ficheiro)) ?? new Definicoes();
            if (d.Escala < 0.8 || d.Escala > 1.5) d.Escala = 1.0;
            return d;
        }
        catch { return new Definicoes(); }
    }

    public void Guardar()
    {
        try
        {
            Directory.CreateDirectory(Path.GetDirectoryName(Ficheiro)!);
            File.WriteAllText(Ficheiro, JsonSerializer.Serialize(this, new JsonSerializerOptions { WriteIndented = true }));
        }
        catch { /* sem permissões: as definições valem só nesta sessão */ }
    }
}
