using System.Windows;
using System.Windows.Media;

namespace VinovimFormat;

internal static class Tema
{
    static readonly Dictionary<string, string> Claro = new()
    {
        ["Fundo"] = "#F5F5F3",
        ["Superficie"] = "#FFFFFF",
        ["Superficie2"] = "#EDEEF2",
        ["Linha"] = "#180F1522",
        ["LinhaForte"] = "#350F1522",
        ["Texto"] = "#171920",
        ["TextoFraco"] = "#484E5D",
        ["TextoMudo"] = "#606574",
        ["Destaque"] = "#1E62EB",
        ["DestaqueHover"] = "#164FC6",
        ["SobreDestaque"] = "#FFFFFF",
        ["DestaqueTexto"] = "#154FCB",
        ["DestaqueFundo"] = "#161E62EB",
        ["Ok"] = "#087741",
        ["Aviso"] = "#965100",
        ["Erro"] = "#BD2341",
        ["Tone59FFFFFF"] = "#59142041",
        ["Tone0FFFFFFF"] = "#0F142041",
        ["Tone1AFFFFFF"] = "#1A142041",
        ["Tone2EFFFFFF"] = "#2E142041",
        ["Tone1FFFFFFF"] = "#1F142041",
        ["Tone0A0A0C"] = "#F5F5F3",
        ["Tone0AFFFFFF"] = "#0A142041",
        ["Tone33FFFFFF"] = "#33142041",
        ["Tone55FFFFFF"] = "#55142041",
        ["Tone77FFFFFF"] = "#77142041",
        ["ToneE6121215"] = "#FFFFFF",
        ["ToneF01C1C21"] = "#FFFFFF",
        ["ToneF2161619"] = "#FFFFFF",
        ["Tone121215"] = "#EDEDEA",
        ["Tone08FFFFFF"] = "#08142041",
        ["Tone222226"] = "#DDDDD9",
        ["Tone18FFFFFF"] = "#18142041",
        ["Tone40FFFFFF"] = "#40142041",
        ["Tone99FFFFFF"] = "#99142041",
        ["Tone44FFFFFF"] = "#44142041",
        ["Tone20FFFFFF"] = "#20142041",

    };
    static readonly Dictionary<string, object> Original = new();
    static readonly string FileName = Path.Combine(Environment.GetFolderPath(Environment.SpecialFolder.LocalApplicationData), "Vinovim", "light.theme");
    public static bool Light { get; private set; }
    public static void Apply(bool light)
    {
        var resources = Application.Current.Resources;
        foreach (var (key, hex) in Claro)
        {
            Original.TryAdd(key, resources[key]);
            resources[key] = light ? new SolidColorBrush((Color)ColorConverter.ConvertFromString(hex)) : Original[key];
        }
        Light = light;
    }
    public static void Load() => Apply(File.Exists(FileName));
    public static void Toggle()
    {
        Apply(!Light);
        try
        {
            Directory.CreateDirectory(Path.GetDirectoryName(FileName)!);
            if (Light) File.WriteAllText(FileName, "light");
            else File.Delete(FileName);
        }
        catch (Exception ex) when (ex is IOException or UnauthorizedAccessException) { }
    }
}
