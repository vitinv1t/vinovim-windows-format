using System.Windows;
using System.Windows.Controls;
using System.Windows.Input;
using System.Windows.Media;

namespace VinovimFormat.Controls;

/// <summary>Uma linha da barra lateral: ícone fixo à esquerda e nome que desaparece quando a barra recolhe.</summary>
public partial class ItemBarra : UserControl
{
    private bool _ativo;
    private bool _perigo;
    private bool _sobre;
    private bool _feito;

    public ItemBarra()
    {
        InitializeComponent();
        MouseEnter += (_, _) => { _sobre = true; Pintar(); Entrou?.Invoke(this); };
        MouseLeave += (_, _) => { _sobre = false; Pintar(); Saiu?.Invoke(this); };
        MouseLeftButtonUp += (_, _) => Premido?.Invoke(this);
        Pintar();
    }

    public event Action<ItemBarra>? Premido;
    public event Action<ItemBarra>? Entrou;
    public event Action<ItemBarra>? Saiu;

    public string Texto
    {
        get => Rotulo.Text;
        set => Rotulo.Text = value;
    }

    /// <summary>Atalho de teclado mostrado na dica, por exemplo "Ctrl+1".</summary>
    public string Atalho { get; set; } = "";

    public Geometry? Icone
    {
        get => Ic.Data;
        set => Ic.Data = value;
    }

    public bool Ativo
    {
        get => _ativo;
        set { _ativo = value; Pintar(); }
    }

    public bool Perigo
    {
        get => _perigo;
        set { _perigo = value; Pintar(); }
    }

    /// <summary>Passo já concluído: mostra o ícone a verde.</summary>
    public bool Feito
    {
        get => _feito;
        set { _feito = value; Pintar(); }
    }

    public bool MostrarPonto
    {
        get => Ponto.Visibility == Visibility.Visible;
        set => Ponto.Visibility = value ? Visibility.Visible : Visibility.Collapsed;
    }

    /// <summary>0 = recolhida (só ícone), 1 = expandida (ícone e nome).</summary>
    public void DefinirExpansao(double t)
    {
        var o = Math.Clamp((t - 0.35) / 0.65, 0, 1);
        Rotulo.Opacity = o;
    }

    internal void Pintar()
    {
        Brush cor;
        if (_perigo) cor = new SolidColorBrush(Color.FromRgb(0xFB, 0x71, 0x85));
        else if (_ativo) cor = (Brush)Application.Current.FindResource("DestaqueTexto");
        else if (_feito) cor = (Brush)Application.Current.FindResource("Ok");
        else if (_sobre) cor = (Brush)Application.Current.FindResource("Texto");
        else cor = (Brush)Application.Current.FindResource("TextoFraco");

        Ic.Stroke = cor;
        Rotulo.Foreground = _perigo ? cor : _ativo ? (Brush)Application.Current.FindResource("Texto")
            : _sobre ? (Brush)Application.Current.FindResource("Texto") : (Brush)Application.Current.FindResource("TextoFraco");
        Rotulo.FontWeight = _ativo ? FontWeights.SemiBold : FontWeights.Normal;
    }
}
