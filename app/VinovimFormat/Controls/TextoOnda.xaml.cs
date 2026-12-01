using System.Windows;
using System.Windows.Controls;
using System.Windows.Media;
using VinovimFormat.Services;

namespace VinovimFormat.Controls;

/// <summary>
/// Texto de "a pensar": as palavras trocam-se de tempos a tempos e cada letra sobe e desce numa onda de brilho.
/// </summary>
public partial class TextoOnda : UserControl
{
    private readonly List<TextBlock> _blocos = new();
    private readonly List<TranslateTransform> _desloc = new();
    private string[] _palavras = Array.Empty<string>();
    private int _indice;
    private double _relogio;
    private double _tempoPalavra;
    private bool _ativo;

    public TextoOnda()
    {
        InitializeComponent();
        Unloaded += (_, _) => Parar();
    }

    public double TamanhoLetra { get; set; } = 22;

    /// <summary>Palavras em português de Portugal; traduzem-se ao mostrar.</summary>
    public void Iniciar(params string[] palavras)
    {
        _palavras = palavras.Length == 0 ? new[] { "A trabalhar" } : palavras;
        _indice = 0;
        _tempoPalavra = 0;
        Construir();
        if (_ativo) return;
        _ativo = true;
        Quadros.Adicionar(Passo);
    }

    public void Parar()
    {
        _ativo = false;
        Quadros.Remover(Passo);
        Letras.Children.Clear();
        _blocos.Clear();
        _desloc.Clear();
    }

    private void Construir()
    {
        Letras.Children.Clear();
        _blocos.Clear();
        _desloc.Clear();
        var texto = Loc.T(_palavras[_indice % _palavras.Length]);
        var cor = (Brush)Application.Current.FindResource("Texto");
        foreach (var c in texto)
        {
            var d = new TranslateTransform();
            var tb = new TextBlock
            {
                Text = c == ' ' ? " " : c.ToString(),
                FontSize = TamanhoLetra,
                FontWeight = FontWeights.SemiBold,
                Foreground = cor,
                RenderTransform = d,
                Opacity = 0,
            };
            Letras.Children.Add(tb);
            _blocos.Add(tb);
            _desloc.Add(d);
        }
    }

    private bool Passo(double dt)
    {
        if (!_ativo) return false;
        _relogio += dt;
        _tempoPalavra += dt;

        if (_tempoPalavra > 2.2 && _palavras.Length > 1)
        {
            _tempoPalavra = 0;
            _indice = (_indice + 1) % _palavras.Length;
            Construir();
        }

        for (var i = 0; i < _blocos.Count; i++)
        {
            // Entrada em cascata nas primeiras letras e depois onda contínua.
            var entrada = Math.Clamp((_tempoPalavra - i * 0.025) * 7, 0, 1);
            var onda = 0.5 + 0.5 * Math.Sin(_relogio * 4.2 - i * 0.55);
            _blocos[i].Opacity = entrada * (0.38 + 0.62 * onda);
            _desloc[i].Y = (1 - entrada) * 8 - onda * 2.5;
        }
        return true;
    }
}
