using System.Globalization;
using System.Windows;
using System.Windows.Controls;
using System.Windows.Documents;
using VinovimFormat.Idiomas;

namespace VinovimFormat.Services;

public enum Idioma { PtPT, En, Es, PtBR }

/// <summary>
/// Traduções. O texto original (português de Portugal) é a própria chave: o que não tiver tradução
/// aparece em português de Portugal, por isso nunca falta texto no ecrã.
/// </summary>
public static class Loc
{
    public static Idioma Atual { get; private set; } = Idioma.PtPT;

    public static event Action? Mudou;

    public static string Codigo(Idioma i) => i switch
    {
        Idioma.En => "en",
        Idioma.Es => "es",
        Idioma.PtBR => "pt-BR",
        _ => "pt-PT",
    };

    public static string Nome(Idioma i) => i switch
    {
        Idioma.En => "English",
        Idioma.Es => "Español",
        Idioma.PtBR => "Português (Brasil)",
        _ => "Português (Portugal)",
    };

    public static Idioma DeCodigo(string? codigo) => (codigo ?? "").ToLowerInvariant() switch
    {
        "en" => Idioma.En,
        "es" => Idioma.Es,
        "pt-br" => Idioma.PtBR,
        _ => Idioma.PtPT,
    };

    public static CultureInfo Cultura { get; private set; } = new("pt-PT");

    public static void Definir(Idioma idioma, bool avisar = true)
    {
        Atual = idioma;
        try { Cultura = new CultureInfo(Codigo(idioma)); }
        catch { Cultura = CultureInfo.InvariantCulture; }
        CultureInfo.CurrentCulture = Cultura;
        CultureInfo.CurrentUICulture = Cultura;
        CultureInfo.DefaultThreadCurrentCulture = Cultura;
        CultureInfo.DefaultThreadCurrentUICulture = Cultura;
        if (avisar) Mudou?.Invoke();
    }

    public static string T(string pt)
    {
        if (string.IsNullOrEmpty(pt)) return pt;
        var mapa = Atual switch
        {
            Idioma.En => LocEn.Mapa,
            Idioma.Es => LocEs.Mapa,
            Idioma.PtBR => LocPtBr.Mapa,
            _ => null,
        };
        return mapa is not null && mapa.TryGetValue(pt, out var t) ? t : pt;
    }

    /// <summary>Traduz e preenche os marcadores {0}, {1}… (a chave também tem os marcadores).</summary>
    public static string F(string pt, params object?[] args)
    {
        try { return string.Format(Cultura, T(pt), args); }
        catch (FormatException) { return string.Format(Cultura, pt, args); }
    }

    // ───────── Tradução automática dos textos escritos no XAML ─────────

    public static readonly DependencyProperty ChaveProperty =
        DependencyProperty.RegisterAttached("Chave", typeof(string), typeof(Loc));
    public static readonly DependencyProperty AplicadoProperty =
        DependencyProperty.RegisterAttached("Aplicado", typeof(string), typeof(Loc));
    public static readonly DependencyProperty ChaveDicaProperty =
        DependencyProperty.RegisterAttached("ChaveDica", typeof(string), typeof(Loc));
    public static readonly DependencyProperty AplicadoDicaProperty =
        DependencyProperty.RegisterAttached("AplicadoDica", typeof(string), typeof(Loc));

    /// <summary>Percorre a árvore e traduz TextBlocks, botões, caixas, itens e dicas de ferramenta.</summary>
    public static void Aplicar(DependencyObject raiz) => Visitar(raiz);

    private static string Traduzir(DependencyObject o, string atual, DependencyProperty chave, DependencyProperty aplicado)
    {
        var k = (string?)o.GetValue(chave);
        var a = (string?)o.GetValue(aplicado);
        // Se o texto mudou desde a última tradução, foi o código que o alterou: passa a ser a nova chave.
        if (k is null || (a is not null && a != atual)) { k = atual; o.SetValue(chave, k); }
        var t = T(k);
        o.SetValue(aplicado, t);
        return t;
    }

    private static void Visitar(object? o)
    {
        switch (o)
        {
            case TextBlock tb:
                VisitarInlines(tb.Inlines);
                DicaDe(tb);
                return;
            case ContentControl cc:
                if (cc.Content is string s)
                {
                    var t = Traduzir(cc, s, ChaveProperty, AplicadoProperty);
                    if (t != s) cc.Content = t;
                }
                else if (cc.Content is DependencyObject filho) Visitar(filho);
                DicaDe(cc);
                return;
        }

        if (o is FrameworkElement fe) DicaDe(fe);
        if (o is DependencyObject d)
            foreach (var filho in LogicalTreeHelper.GetChildren(d))
                Visitar(filho);
    }

    private static void VisitarInlines(InlineCollection inlines)
    {
        foreach (var inl in inlines.ToArray())
        {
            switch (inl)
            {
                case Run r when !string.IsNullOrEmpty(r.Text):
                    var t = Traduzir(r, r.Text, ChaveProperty, AplicadoProperty);
                    if (t != r.Text) r.Text = t;
                    break;
                case Span sp:
                    VisitarInlines(sp.Inlines);
                    break;
            }
        }
    }

    private static void DicaDe(FrameworkElement fe)
    {
        if (fe.ToolTip is not string s || s.Length == 0) return;
        var t = Traduzir(fe, s, ChaveDicaProperty, AplicadoDicaProperty);
        if (t != s) fe.ToolTip = t;
    }
}
