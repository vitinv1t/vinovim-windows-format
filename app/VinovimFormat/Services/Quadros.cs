using System.Diagnostics;
using System.Windows.Media;

namespace VinovimFormat.Services;

/// <summary>
/// Ciclo de animação partilhado: chama cada função uma vez por imagem com o tempo decorrido (em segundos).
/// A função devolve true enquanto precisar de continuar. Quando não há nada a animar, o ciclo desliga-se sozinho.
/// </summary>
public static class Quadros
{
    private static readonly List<Func<double, bool>> Ativos = new();
    private static readonly Stopwatch Relogio = new();
    private static double _ultimo;
    private static bool _ligado;

    public static void Adicionar(Func<double, bool> passo)
    {
        if (!Ativos.Contains(passo)) Ativos.Add(passo);
        if (_ligado) return;
        _ligado = true;
        Relogio.Restart();
        _ultimo = 0;
        CompositionTarget.Rendering += AoDesenhar;
    }

    public static void Remover(Func<double, bool> passo) => Ativos.Remove(passo);

    private static void AoDesenhar(object? remetente, EventArgs e)
    {
        var agora = Relogio.Elapsed.TotalSeconds;
        var dt = Math.Min(agora - _ultimo, 0.05);
        _ultimo = agora;
        if (dt <= 0) return;

        foreach (var passo in Ativos.ToArray())
        {
            bool continuar;
            try { continuar = passo(dt); }
            catch { continuar = false; }
            if (!continuar) Ativos.Remove(passo);
        }

        if (Ativos.Count == 0)
        {
            CompositionTarget.Rendering -= AoDesenhar;
            _ligado = false;
        }
    }
}

/// <summary>Mola amortecida: o valor persegue o alvo com física, o que dá o movimento elástico.</summary>
public sealed class Mola
{
    public double Valor;
    public double Alvo;
    public double Velocidade;
    public double Rigidez;
    public double Amortecimento;

    public Mola(double valor, double rigidez = 260, double amortecimento = 22)
    {
        Valor = Alvo = valor;
        Rigidez = rigidez;
        Amortecimento = amortecimento;
    }

    public bool Assentou => Math.Abs(Alvo - Valor) < 0.08 && Math.Abs(Velocidade) < 0.08;

    public void Passo(double dt)
    {
        // Passos pequenos mantêm a integração estável mesmo com quedas de imagens por segundo.
        var n = Math.Max(1, (int)Math.Ceiling(dt / 0.008));
        var h = dt / n;
        for (var i = 0; i < n; i++)
        {
            var aceleracao = Rigidez * (Alvo - Valor) - Amortecimento * Velocidade;
            Velocidade += aceleracao * h;
            Valor += Velocidade * h;
        }
        if (Assentou) { Valor = Alvo; Velocidade = 0; }
    }
}
