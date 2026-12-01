using System.Windows;
using System.Windows.Controls;
using System.Windows.Input;
using System.Windows.Media;
using VinovimFormat.Services;

namespace VinovimFormat.Controls;

public enum EstadoZona { Vazio, Processando, Pronto, Erro }

/// <summary>
/// Zona para largar (ou escolher) a ISO. Mostra um anel de progresso enquanto a imagem é verificada
/// e uma marca verde quando está pronta.
/// </summary>
public partial class ZonaIso : UserControl
{
    private const double Unidades = 64.0; // perímetro do anel a dividir pela espessura
    private readonly Mola _anel = new(0, 140, 20);
    private readonly Mola _icone = new(1, 320, 14);
    private EstadoZona _estado = EstadoZona.Vazio;
    private double _alvoPct;
    private bool _arrastar;
    private string _tituloPt = "";
    private string _subtituloPt = "";
    private object?[] _args = Array.Empty<object?>();

    public ZonaIso()
    {
        InitializeComponent();
        DragEnter += AoArrastar;
        DragOver += AoArrastar;
        DragLeave += (_, _) => { _arrastar = false; Pintar(); };
        Drop += AoLargar;
        MouseLeftButtonUp += (_, _) => { if (_estado != EstadoZona.Processando) Clique?.Invoke(); };
        MouseEnter += (_, _) => Pintar();
        MouseLeave += (_, _) => Pintar();
        Definir(EstadoZona.Vazio, "Largue aqui a ISO do Windows", "ou clique para escolher o ficheiro .iso");
    }

    public event Action<string>? Largado;
    public event Action? Clique;

    public EstadoZona Estado => _estado;

    /// <summary>Progresso de 0 a 100 (só conta no estado "Processando").</summary>
    public void DefinirProgresso(double pct)
    {
        _alvoPct = Math.Clamp(pct, 0, 100);
        _anel.Alvo = _alvoPct / 100.0;
        Quadros.Adicionar(Passo);
    }

    public void Definir(EstadoZona estado, string tituloPt, string subtituloPt, params object?[] args)
    {
        _estado = estado;
        _tituloPt = tituloPt;
        _subtituloPt = subtituloPt;
        _args = args;
        if (estado == EstadoZona.Processando) { _anel.Valor = 0; _anel.Alvo = 0; _anel.Velocidade = 0; }
        if (estado == EstadoZona.Pronto) { _anel.Alvo = 1; _icone.Valor = 0.6; _icone.Velocidade = 0; _icone.Alvo = 1; }
        Pintar();
        Quadros.Adicionar(Passo);
    }

    public void RefrescarIdioma() => Pintar();

    private void AoArrastar(object sender, DragEventArgs e)
    {
        var valido = _estado != EstadoZona.Processando && TemIso(e.Data);
        e.Effects = valido ? DragDropEffects.Copy : DragDropEffects.None;
        _arrastar = valido;
        Pintar();
        e.Handled = true;
    }

    private void AoLargar(object sender, DragEventArgs e)
    {
        _arrastar = false;
        Pintar();
        if (_estado == EstadoZona.Processando) return;
        if (!TemIso(e.Data)) return;
        var ficheiros = (string[])e.Data.GetData(DataFormats.FileDrop)!;
        Largado?.Invoke(ficheiros.First(f => f.EndsWith(".iso", StringComparison.OrdinalIgnoreCase)));
        e.Handled = true;
    }

    private static bool TemIso(IDataObject dados) =>
        dados.GetDataPresent(DataFormats.FileDrop) &&
        dados.GetData(DataFormats.FileDrop) is string[] f &&
        f.Any(x => x.EndsWith(".iso", StringComparison.OrdinalIgnoreCase));

    private bool Passo(double dt)
    {
        _anel.Passo(dt);
        _icone.Passo(dt);
        Desenhar();
        return !_anel.Assentou || !_icone.Assentou;
    }

    private void Desenhar()
    {
        var p = Math.Clamp(_anel.Valor, 0, 1);
        Anel.StrokeDashArray = new DoubleCollection { p * Unidades, 200 };
        EscalaIcone.ScaleX = EscalaIcone.ScaleY = _icone.Valor;
        Percentagem.Text = $"{Math.Round(p * 100):0}%";
    }

    private void Pintar()
    {
        var accent = (Brush)Application.Current.FindResource("Destaque");
        var accentTxt = (Brush)Application.Current.FindResource("DestaqueTexto");
        var ok = (Brush)Application.Current.FindResource("Ok");
        var erro = (Brush)Application.Current.FindResource("Erro");
        var linha = (Brush)Application.Current.FindResource("LinhaForte");

        Titulo.Text = Loc.F(_tituloPt, _args);
        Subtitulo.Text = Loc.F(_subtituloPt, _args);
        Subtitulo.Visibility = string.IsNullOrEmpty(_subtituloPt) ? Visibility.Collapsed : Visibility.Visible;

        var realce = _arrastar || (IsMouseOver && _estado is EstadoZona.Vazio or EstadoZona.Erro);
        Contorno.Stroke = _arrastar ? accent : realce ? accentTxt : linha;
        Contorno.StrokeDashArray = _estado is EstadoZona.Pronto or EstadoZona.Processando ? new DoubleCollection { 1, 0 } : new DoubleCollection { 5, 4 };
        Fundo.Background = _arrastar ? (Brush)Application.Current.FindResource("DestaqueFundo") : new SolidColorBrush(Color.FromArgb(0x0A, 0xFF, 0xFF, 0xFF));
        if (_arrastar) Titulo.Text = Loc.T("Largue para carregar a ISO");

        Percentagem.Visibility = _estado == EstadoZona.Processando ? Visibility.Visible : Visibility.Collapsed;
        Anel.Opacity = _estado is EstadoZona.Processando or EstadoZona.Pronto ? 1 : 0;
        Anel.Stroke = _estado == EstadoZona.Pronto ? ok : accent;
        Ic.Visibility = _estado == EstadoZona.Processando ? Visibility.Collapsed : Visibility.Visible;

        switch (_estado)
        {
            case EstadoZona.Pronto:
                Ic.Data = (Geometry)Application.Current.FindResource("IcCheck");
                Ic.Stroke = ok;
                Ic.StrokeThickness = 2.2;
                break;
            case EstadoZona.Erro:
                Ic.Data = (Geometry)Application.Current.FindResource("IcX");
                Ic.Stroke = erro;
                Ic.StrokeThickness = 2;
                break;
            default:
                Ic.Data = (Geometry)Application.Current.FindResource("IcUpload");
                Ic.Stroke = accentTxt;
                Ic.StrokeThickness = 1.6;
                break;
        }
        Cursor = _estado == EstadoZona.Processando ? Cursors.Arrow : Cursors.Hand;
        Desenhar();
    }
}
